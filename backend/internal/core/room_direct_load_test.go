package core

import (
	"context"
	"encoding/binary"
	"errors"
	"fmt"
	"net"
	"os"
	"path/filepath"
	"runtime"
	"slices"
	"strconv"
	"sync"
	"testing"
	"time"

	"github.com/redis/go-redis/v9"
	"golang.org/x/net/websocket"
	"google.golang.org/protobuf/proto"

	"long/internal/realtimepb"
	"long/internal/roomcontrol"
	"long/internal/roompb"
)

func startDirectLoadManager(t *testing.T, s *Store) (*roomcontrol.Manager, string) {
	t.Helper()
	root := os.Getenv("LONG_ROOM_BENCH_RUNNER")
	var bin string
	if root == "" {
		bin = os.Getenv("LONG_ROOM_TEST_BINARY")
		if bin == "" {
			t.Skip("需要 LONG_ROOM_TEST_BINARY 或独立的 LONG_ROOM_BENCH_RUNNER")
		}
		var err error
		root, err = os.MkdirTemp("", "ld-")
		requireRoomOK(t, err)
		t.Cleanup(func() {
			if err := os.RemoveAll(root); err != nil {
				t.Error(err)
			}
		})
	} else if !filepath.IsAbs(root) || filepath.Clean(root) == "/run/long-rooms" {
		t.Fatal("压测必须使用专用执行器目录")
	}
	manager, err := roomcontrol.New(s.client, s.namespace, root, bin)
	requireRoomOK(t, err)
	manager.SetBattleRules([]*roompb.RateRule{{Limit: 100, WindowMs: 1000}}, 50)
	s.SetRoomLifecycle(manager)
	s.EnableDirectBattles(manager, marshalTestBoss, nil)
	ctx := t.Context()
	ids, err := s.OpenRoomIDs(ctx)
	requireRoomOK(t, err)
	if !slices.Equal(ids, s.configuredRoomIDs()) {
		t.Fatalf("房间初始化不完整 %v", ids)
	}
	var started []string
	t.Cleanup(func() {
		stop, cancel := context.WithTimeout(context.Background(), 30*time.Second)
		defer cancel()
		for _, id := range started {
			if err := s.client.HSet(stop, s.roomControlKey(id), "desired", "0").Err(); err != nil {
				t.Error(err)
				continue
			}
			if err := manager.CloseRoom(stop, id); err != nil {
				t.Error(err)
			}
		}
		if err := manager.Close(); err != nil {
			t.Error(err)
		}
	})
	for _, id := range ids {
		err = manager.OpenRoom(ctx, id)
		if manager.RoomEpoch(ctx, id) > 0 {
			started = append(started, id)
		}
		requireRoomOK(t, err)
	}
	lease, stop := context.WithCancel(ctx)
	var running sync.WaitGroup
	running.Go(func() { manager.Run(lease, s.OpenRoomIDs) })
	t.Cleanup(func() { stop(); running.Wait() })
	if bin == "" {
		// 独立执行器只向代理和压测客户端暴露战斗目录，控制套接字留在原目录。
		return manager, filepath.Join(root, "battle")
	}
	return manager, root
}

// LONG_DIRECT_LOAD=1 仅在指定 LONG_ROOM_BENCH_REDIS 和独立房间程序或执行器时运行。
// 先每人预热一击，之后各跑一次原有房内串行基线和真实玩家并发。每一轮均等自然确认，禁止强制提前落库。
// LONG_DIRECT_SUSTAINED=1 按每人每秒 5 击持续 15 秒。设为 90s 会跨过回执保留窗口。
func TestRoomDirectLoad(t *testing.T) {
	if os.Getenv("LONG_DIRECT_LOAD") != "1" {
		t.Skip("设置 LONG_DIRECT_LOAD=1 后运行直连战斗压测")
	}
	for _, rooms := range []int{1, 2} {
		for _, size := range []int{80, loadPlayers} {
			t.Run(fmt.Sprintf("%d-%d", rooms, size), func(t *testing.T) {
				db, trips := roomLoadDB(t)
				requireRoomOK(t, checkpointScript.Load(t.Context(), db).Err())
				s, ids := prepareRoomLoad(t, db, rooms)
				_, root := startDirectLoadManager(t, s)
				meter := new(directCommitMeter)
				db.AddHook(meter)
				clients := make([][]*directLoadSocket, rooms)
				ctx := t.Context()
				for i, bossID := range ids {
					room := strconv.Itoa(i + 1)
					for j := range size {
						name := fmt.Sprintf("房%s员%03d", room, j)
						result, err := s.SwitchPlayerRoom(ctx, name, room)
						requireRoomOK(t, err)
						if result.Session == nil || result.Session.BossID != bossID {
							t.Fatal("未加入预期场次", name)
						}
					}
					for j := range size {
						name := fmt.Sprintf("房%s员%03d", room, j)
						ticket, err := s.IssueBattleTicket(ctx, name, name)
						requireRoomOK(t, err)
						c, snapshot, err := dialDirectLoad(ctx, root, ticket)
						requireRoomOK(t, err)
						t.Cleanup(func() { _ = c.Close() })
						if snapshot.AcceptedSeq != 0 || snapshot.CommittedSeq != 0 || snapshot.GetUserStats().GetNickname() != name ||
							snapshot.GetBossRuntime().GetCurrentHp() != loadHP*5 {
							t.Fatal("初始快照与测试场次不一致", name)
						}
						clients[i] = append(clients[i], c)
					}
				}
				changes, problems := runDirectLoadSync(t, s)
				w := directLoadWorld{s: s, db: db, clients: clients, size: size, trips: trips, meter: meter, changes: changes, problems: problems}
				w.round(t, 0, 1, false, 0)
				switch os.Getenv("LONG_DIRECT_SUSTAINED") {
				case "1":
					w.round(t, 1, 75, true, 200*time.Millisecond)
					return
				case "90s":
					w.round(t, 1, 450, true, 200*time.Millisecond)
					return
				}
				w.round(t, 1, loadRounds, false, 0)
				w.round(t, 1+loadRounds, loadRounds, true, 0)
			})
		}
	}
}

type directLoadWorld struct {
	s        *Store
	db       *redis.Client
	clients  [][]*directLoadSocket
	size     int
	trips    *loadRedisTrips
	meter    *directCommitMeter
	changes  <-chan StateChange
	problems <-chan error
}

// 记录 Redis 确认检查点的时刻，不在计时窗口轮询 Redis。
type directCommitMeter struct {
	mu      sync.Mutex
	commits []directCommit
}

type directCommit struct {
	room string
	seq  int64
	at   time.Time
}

func (*directCommitMeter) DialHook(next redis.DialHook) redis.DialHook { return next }
func (*directCommitMeter) ProcessPipelineHook(next redis.ProcessPipelineHook) redis.ProcessPipelineHook {
	return next
}
func (m *directCommitMeter) ProcessHook(next redis.ProcessHook) redis.ProcessHook {
	return func(ctx context.Context, cmd redis.Cmder) error {
		err := next(ctx, cmd)
		if err == nil && cmd.Name() == "evalsha" && cmd.Args()[1] == checkpointScript.Hash() {
			now := time.Now()
			args := cmd.Args()
			keys, _ := strconv.Atoi(fmt.Sprint(args[2]))
			seq, _ := strconv.ParseInt(fmt.Sprint(args[3+keys+4]), 10, 64)
			m.mu.Lock()
			m.commits = append(m.commits, directCommit{room: fmt.Sprint(args[3+keys]), seq: seq, at: now})
			m.mu.Unlock()
		}
		return err
	}
}
func (m *directCommitMeter) take() []directCommit {
	m.mu.Lock()
	defer m.mu.Unlock()
	got := m.commits
	m.commits = nil
	return got
}

type directLoadSample struct {
	room      string
	seq       int64
	sent, ack time.Time
}

func (w *directLoadWorld) round(t *testing.T, previous, rounds int, parallel bool, interval time.Duration) {
	t.Helper()
	perRoom := w.size * rounds
	samples := make([]directLoadSample, perRoom*len(w.clients))
	problems := make(chan error, w.size*len(w.clients))
	start := make(chan struct{})
	var began time.Time
	var senders sync.WaitGroup
	for i, room := range w.clients {
		attack := func(index int) error {
			c := room[index%w.size]
			ticket := c.ticket
			id := loadCommand(ticket.RoomID, ticket.BossID, ticket.SessionID).CommandID
			began := time.Now()
			ack, err := c.click(id, 1)
			got := time.Now()
			if err != nil {
				return fmt.Errorf("房间 %s 攻击 %d 失败 %w", ticket.RoomID, index, err)
			}
			expected := int64(previous + index/w.size + 1)
			// 预热后等待检查点时可能断连击，持续阶段须保持连击。普通伤害每 25 连击加成 10%。
			combo := ack.GetComboCount()
			damage := int64(float64(loadDamage) * (1 + float64(combo/25)*0.1))
			if ack.Delta != 1 || combo < 1 || combo > expected || interval > 0 && combo < expected-1 || ack.BossDamage != damage ||
				len(ack.PartStateDeltas) != 1 || ack.PartStateDeltas[0].BeforeHp-ack.PartStateDeltas[0].AfterHp != ack.BossDamage ||
				ack.ClickCount != expected || ack.MyBossDamage != c.damage+ack.BossDamage ||
				ack.GetEpoch() != int64(ticket.Epoch) || ack.GetCommittedSeq() > ack.GetAcceptedSeq() {
				return fmt.Errorf("攻击确认数值异常，房间 %s，点击 %d，伤害 %d，序号 %d", ticket.RoomID, ack.ClickCount, ack.BossDamage, ack.GetAcceptedSeq())
			}
			c.damage += ack.BossDamage
			samples[i*perRoom+index] = directLoadSample{ticket.RoomID, ack.GetAcceptedSeq(), began, got}
			return nil
		}
		fanout := 1
		if parallel {
			fanout = w.size
		}
		for first := range fanout {
			senders.Go(func() {
				<-start
				for j := first; j < perRoom; j += fanout {
					if interval > 0 {
						// 均摊同一轮内各玩家的起始时刻，按绝对时间发起，避免将网络耗时计入间隔。
						time.Sleep(time.Until(began.Add(interval * time.Duration(j) / time.Duration(w.size))))
					}
					if err := attack(j); err != nil {
						problems <- err
						return
					}
				}
			})
		}
	}
	before := roomLoadInfo(t, w.db)
	w.trips.n.Store(0)
	began = time.Now()
	close(start)
	senders.Wait()
	ackWall := time.Since(began)
	ackTrips := w.trips.n.Load()
	select {
	case err := <-problems:
		t.Fatal(err)
	default:
	}
	want := int64(w.size * (previous + rounds))
	// 全部连接都必须收到确认序号与实际血量一致的最终广播。
	for _, room := range w.clients {
		var damage int64
		for _, c := range room {
			damage += c.damage
		}
		for _, c := range room {
			senders.Go(func() {
				if err := c.awaitCommit(want, damage); err != nil {
					problems <- err
				}
			})
		}
	}
	senders.Wait()
	fanoutWall := time.Since(began)
	trips := w.trips.n.Load()
	after := roomLoadInfo(t, w.db)
	select {
	case err := <-problems:
		t.Fatal(err)
	default:
	}
	commits := w.meter.take()
	for range commits {
		select {
		case <-w.changes:
		case err := <-w.problems:
			t.Fatal(err)
		case <-time.After(3 * time.Second):
			t.Fatal("缺少检查点上报通知")
		}
	}
	select {
	case err := <-w.problems:
		t.Fatal(err)
	default:
	}
	w.verify(t, previous+rounds)
	seen := make(map[string]map[int64]bool, len(w.clients))
	latency, full, wait := make([]time.Duration, len(samples)), make([]time.Duration, len(samples)), make([]time.Duration, len(samples))
	var last time.Time
	for i, event := range samples {
		if seen[event.room] == nil {
			seen[event.room] = make(map[int64]bool, perRoom)
		}
		if event.seq <= want-int64(perRoom) || event.seq > want || seen[event.room][event.seq] {
			t.Fatalf("序号越界或重复，房间 %s 序号 %d", event.room, event.seq)
		}
		seen[event.room][event.seq] = true
		var committed time.Time
		for _, record := range commits {
			if record.room == event.room && record.seq >= event.seq {
				committed = record.at
				break
			}
		}
		if committed.IsZero() || committed.Before(event.sent) {
			t.Fatalf("缺少房间 %s 序号 %d 的落库记录", event.room, event.seq)
		}
		if committed.After(last) {
			last = committed
		}
		latency[i], full[i], wait[i] = event.ack.Sub(event.sent), committed.Sub(event.sent), max(0, committed.Sub(event.ack))
	}
	if previous == 0 {
		return
	}
	for _, values := range [][]time.Duration{latency, full, wait} {
		slices.Sort(values)
	}
	p := func(values []time.Duration, q int) float64 { return float64(values[(len(values)*q-1)/100]) }
	committedWall := last.Sub(began)
	n := float64(len(samples))
	diff := func(k string) float64 { return after[k] - before[k] }
	t.Logf("mode=direct parallel=%t interval_ms=%d rooms=%d players_per_room=%d gomaxprocs=%d hits=%d ack_wall_ms=%.2f ack_hits_s=%.2f ack_p50_us=%.2f ack_p95_us=%.2f ack_p99_us=%.2f commit_wall_ms=%.2f committed_hits_s=%.2f end_to_end_p50_ms=%.2f end_to_end_p95_ms=%.2f end_to_end_p99_ms=%.2f wait_p50_ms=%.2f wait_p95_ms=%.2f wait_p99_ms=%.2f all_clients_ms=%.2f checkpoints=%d redis_trips_during_ack=%d redis_trips_total=%d redis_cmds=%.0f redis_in_B_hit=%.1f redis_out_B_hit=%.1f redis_mem_delta_B=%.0f redis_cpu_ms=%.2f",
		parallel, interval.Milliseconds(), len(w.clients), w.size, runtime.GOMAXPROCS(0), len(samples), float64(ackWall)/1e6, n/ackWall.Seconds(),
		p(latency, 50)/1e3, p(latency, 95)/1e3, p(latency, 99)/1e3, float64(committedWall)/1e6, n/committedWall.Seconds(),
		p(full, 50)/1e6, p(full, 95)/1e6, p(full, 99)/1e6, p(wait, 50)/1e6, p(wait, 95)/1e6, p(wait, 99)/1e6, float64(fanoutWall)/1e6,
		len(commits), ackTrips, trips, diff("total_commands_processed")-1, diff("total_net_input_bytes")/n, diff("total_net_output_bytes")/n,
		diff("used_memory"), 1000*(diff("used_cpu_sys")+diff("used_cpu_user")))
}

func (c *directLoadSocket) awaitCommit(want, damage int64) error {
	for {
		output, err := c.read()
		if err != nil {
			return err
		}
		if rejection := output.GetError(); rejection != nil {
			return fmt.Errorf("收到战斗错误 %s", rejection.Code)
		}
		if ack := output.GetAck(); ack != nil {
			return fmt.Errorf("收到重复回执 %d", ack.GetAcceptedSeq())
		}
		if delta := output.GetDelta(); delta != nil {
			if delta.GetAcceptedSeq() > want || delta.GetAcceptedSeq() == want && delta.GetRuntime().GetCurrentHp() != loadHP*5-damage {
				return fmt.Errorf("广播代次、房间、序号或血量异常 %s", c.ticket.RoomID)
			}
			if delta.GetCommittedSeq() == want {
				return nil
			}
		}
	}
}

func (w *directLoadWorld) verify(t *testing.T, rounds int) {
	t.Helper()
	ctx := t.Context()
	want := int64(rounds * w.size)
	for _, clients := range w.clients {
		ticket := clients[0].ticket
		room := ticket.RoomID
		var damage int64
		for _, c := range clients {
			damage += c.damage
		}
		boss, err := w.s.currentBossForRoom(ctx, room)
		requireRoomOK(t, err)
		if boss == nil || boss.ID != ticket.BossID || len(boss.Parts) != 5 || boss.CurrentHP != 5*loadHP-damage || boss.Parts[0].CurrentHP != loadHP-damage ||
			w.db.HGet(ctx, w.s.roomControlKey(room), "seq").Val() != strconv.FormatInt(want, 10) || w.s.RoomEpoch(ctx, room) != ticket.Epoch {
			t.Fatalf("房间 %s 的最终血量、代次或事件计数漂移", room)
		}
		for j := range clients {
			name := fmt.Sprintf("房%s员%03d", room, j)
			if w.db.HGet(ctx, w.s.userPrefix+name, "click_count").Val() != strconv.Itoa(rounds) ||
				w.db.ZScore(ctx, w.s.bossDamageKey(ticket.BossID), name).Val() != float64(clients[j].damage) {
				t.Fatal("玩家点击与贡献异常", name)
			}
		}
	}
	if total, err := w.db.Get(ctx, w.s.totalVotesKey).Int64(); err != nil || total != want*int64(len(w.clients)) {
		t.Fatal("总点击数不一致", total, err)
	}
}

func runDirectLoadSync(t *testing.T, s *Store) (<-chan StateChange, <-chan error) {
	t.Helper()
	ctx, stop := context.WithCancel(t.Context())
	changes, failures := make(chan StateChange, 64), make(chan error, 64)
	var running sync.WaitGroup
	running.Go(func() {
		ticker := time.NewTicker(time.Second)
		defer ticker.Stop()
		s.RunRoomSessions(ctx, ticker.C, func(event StateChange) {
			select {
			case changes <- event:
			case <-ctx.Done():
			}
		}, func(err error) {
			select {
			case failures <- err:
			case <-ctx.Done():
			}
		})
	})
	t.Cleanup(func() { stop(); running.Wait() })
	return changes, failures
}

// 走浏览器同款 grpc-websockets 帧，底层只接到本机测试目录的 Unix 套接字。
type directLoadSocket struct {
	*websocket.Conn
	ticket                           BattleTicket
	damage                           int64
	version, accepted, committed, hp int64
}

func dialDirectLoad(ctx context.Context, root string, ticket BattleTicket) (*directLoadSocket, *realtimepb.BattleSnapshot, error) {
	cfg, err := websocket.NewConfig("ws://localhost"+ticket.URL, "http://localhost")
	if err != nil {
		return nil, nil, err
	}
	cfg.Protocol = []string{"grpc-websockets"}
	sock, err := (&net.Dialer{Timeout: 3 * time.Second}).DialContext(ctx, "unix", filepath.Join(root, ticket.RoomID, "battle.sock"))
	if err != nil {
		return nil, nil, err
	}
	if err = sock.SetDeadline(time.Now().Add(5 * time.Second)); err != nil {
		_ = sock.Close()
		return nil, nil, err
	}
	ws, err := websocket.NewClient(cfg, sock)
	if err != nil {
		_ = sock.Close()
		return nil, nil, err
	}
	c := &directLoadSocket{Conn: ws, ticket: ticket}
	c.MaxPayloadBytes = 128 << 10
	err = websocket.Message.Send(ws, []byte("content-type: application/grpc-web+proto\r\nx-grpc-web: 1\r\n"))
	if err == nil {
		err = c.send(&realtimepb.BattleInput{Body: &realtimepb.BattleInput_Ticket{Ticket: ticket.Ticket}})
	}
	var msg *realtimepb.BattleOutput
	if err == nil {
		msg, err = c.read()
	}
	if err == nil {
		view := msg.GetSnapshot()
		if view == nil || view.SessionId != ticket.SessionID || view.GetBossStatic().GetId() != ticket.BossID || view.Epoch != int64(ticket.Epoch) {
			err = errors.New("房间握手返回无效快照")
		}
	}
	if err != nil {
		_ = c.Close()
		return nil, nil, err
	}
	return c, msg.GetSnapshot(), nil
}

func (c *directLoadSocket) send(input *realtimepb.BattleInput) error {
	frame, err := proto.MarshalOptions{}.MarshalAppend(make([]byte, 6, proto.Size(input)+6), input)
	if err != nil {
		return err
	}
	binary.BigEndian.PutUint32(frame[2:6], uint32(len(frame)-6))
	if err = c.SetWriteDeadline(time.Now().Add(5 * time.Second)); err != nil {
		return err
	}
	return websocket.Message.Send(c.Conn, frame)
}

func (c *directLoadSocket) read() (*realtimepb.BattleOutput, error) {
	if err := c.SetReadDeadline(time.Now().Add(15 * time.Second)); err != nil {
		return nil, err
	}
	for {
		var frame []byte
		if err := websocket.Message.Receive(c.Conn, &frame); err != nil {
			return nil, err
		}
		if len(frame) < 5 || int(binary.BigEndian.Uint32(frame[1:5])) != len(frame)-5 {
			return nil, errors.New("战斗 gRPC 帧长度不一致")
		}
		if frame[0] == 0x80 {
			continue
		}
		if frame[0] != 0 {
			return nil, errors.New("战斗 gRPC 帧控制位异常")
		}
		output := new(realtimepb.BattleOutput)
		if err := proto.Unmarshal(frame[5:], output); err != nil {
			return nil, err
		}
		// ACK 可能先于公共广播抵达。只在同一连接的公共帧之间核对版本和进度。
		if v := output.GetSnapshot(); v != nil {
			c.version, c.accepted, c.committed, c.hp = v.BossVersion, v.AcceptedSeq, v.CommittedSeq, v.GetBossRuntime().GetCurrentHp()
		}
		if d := output.GetDelta(); d != nil {
			if d.GetEpoch() != int64(c.ticket.Epoch) || d.RoomId != c.ticket.RoomID || d.BossId != c.ticket.BossID ||
				d.BossVersion != c.version+1 || !d.Full && d.BaseVersion != c.version || d.Full && d.BaseVersion != 0 ||
				d.GetAcceptedSeq() < c.accepted || d.GetCommittedSeq() < c.committed || d.GetCommittedSeq() > d.GetAcceptedSeq() ||
				d.Runtime == nil || d.Runtime.CurrentHp > c.hp || d.GetAcceptedSeq() == c.accepted && d.Runtime.CurrentHp != c.hp {
				return nil, fmt.Errorf("房间 %s 广播异常，版本 %d→%d，受理 %d→%d，提交 %d→%d，血量 %d→%d",
					c.ticket.RoomID, c.version, d.BossVersion, c.accepted, d.GetAcceptedSeq(), c.committed, d.GetCommittedSeq(), c.hp, d.GetRuntime().GetCurrentHp())
			}
			c.version, c.accepted, c.committed, c.hp = d.BossVersion, d.GetAcceptedSeq(), d.GetCommittedSeq(), d.Runtime.CurrentHp
		}
		return output, nil
	}
}

func (c *directLoadSocket) click(commandID string, slot uint32) (*realtimepb.ClickAck, error) {
	input := &realtimepb.BattleInput{Body: &realtimepb.BattleInput_Click{Click: &realtimepb.ClickRequest{
		RoomId: c.ticket.RoomID, BossId: c.ticket.BossID, SessionId: c.ticket.SessionID,
		CommandId: commandID, SlotPlusOne: slot,
	}}}
	if err := c.send(input); err != nil {
		return nil, err
	}
	for {
		msg, err := c.read()
		if err != nil {
			return nil, err
		}
		if failure := msg.GetError(); failure != nil {
			return nil, fmt.Errorf("战斗拒绝 %s %s", failure.Code, failure.Message)
		}
		if ack := msg.GetAck(); ack != nil {
			if ack.CommandId != commandID {
				return nil, errors.New("战斗回执串号")
			}
			return ack, nil
		}
	}
}
