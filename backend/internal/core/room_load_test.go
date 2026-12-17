package core

import (
	"context"
	"crypto/rand"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"runtime"
	"slices"
	"strconv"
	"strings"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"github.com/google/uuid"
	"github.com/redis/go-redis/v9"
	"long/internal/nickname"
	"long/internal/roomcontrol"
	"long/internal/roompb"
)

// TestRoomLoad 只连接显式提供的测试 Redis Unix 套接字。INFO 是实例全局计数，须独占实例。
// LONG_ROOM_BENCH_REDIS=/tmp/专用目录/redis.sock LONG_ROOM_TEST_BINARY="$PWD/room-worker/target/release/long-room" go -C backend test ./internal/core -run '^TestRoomLoad$' -count=1 -v
// 使用隔离的 Docker 执行器时，以 LONG_ROOM_BENCH_RUNNER 指定专用主目录，不能与正式房间共用。
// go 使用同版本已移除体力和挂机的本地计算路径。每房单写者，每人首次预热后再攻击 20 次，
// rust 和 go 共用 ClickButton，v2 用已知房间与首领的 ClickRoomButton；均不包含 WS 推送。
func TestRoomLoad(t *testing.T) {
	db, trips := roomLoadDB(t)
	for _, mode := range []string{"go", "rust", "v2"} {
		for _, rooms := range []int{1, 2} {
			t.Run(fmt.Sprintf("%s-%d", mode, rooms), func(t *testing.T) {
				testRoomLoad(t, db, trips, mode, rooms)
			})
		}
	}
}

func roomLoadDB(t *testing.T) (*redis.Client, *loadRedisTrips) {
	t.Helper()
	socket := os.Getenv("LONG_ROOM_BENCH_REDIS")
	if socket == "" {
		t.Skip("指定 LONG_ROOM_BENCH_REDIS 后运行隔离压测")
	}
	st, err := os.Lstat(socket)
	if err != nil || !filepath.IsAbs(socket) || st.Mode()&os.ModeSocket == 0 {
		t.Fatalf("需要测试 Redis 的本机 Unix 套接字绝对路径，当前 %q，错误 %v", socket, err)
	}
	db := redis.NewClient(&redis.Options{Network: "unix", Addr: socket})
	var trips loadRedisTrips
	db.AddHook(&trips)
	t.Cleanup(func() { _ = db.Close() })
	if err := db.Ping(t.Context()).Err(); err != nil {
		t.Fatal(err)
	}
	return db, &trips
}

// 按客户端请求批次数与 INFO 的 Redis 命令数分开计量。一次流水线或一段 Lua 可能含多条命令。
type loadRedisTrips struct{ n atomic.Int64 }

func (*loadRedisTrips) DialHook(next redis.DialHook) redis.DialHook { return next }

func (h *loadRedisTrips) ProcessHook(next redis.ProcessHook) redis.ProcessHook {
	return func(ctx context.Context, cmd redis.Cmder) error {
		h.n.Add(1)
		return next(ctx, cmd)
	}
}

func (h *loadRedisTrips) ProcessPipelineHook(next redis.ProcessPipelineHook) redis.ProcessPipelineHook {
	return func(ctx context.Context, cmds []redis.Cmder) error {
		h.n.Add(1)
		return next(ctx, cmds)
	}
}

const (
	loadPlayers = 160
	loadRounds  = 20
	loadHits    = loadRounds * loadPlayers
	loadHP      = 1_000_000
	loadDamage  = 5
)

type loadManager struct {
	*roomcontrol.Manager
	calls     atomic.Int64
	dropNext  atomic.Bool
	recovered atomic.Bool
}

func (m *loadManager) Execute(ctx context.Context, room string, cmd *roompb.Command) (*roompb.Result, error) {
	reply, err := m.Manager.Execute(ctx, room, cmd)
	if err == nil {
		m.calls.Add(1)
		if room == "1" && m.dropNext.Swap(false) {
			return nil, context.DeadlineExceeded
		}
		if room == "1" && cmd.Restore {
			m.recovered.Store(true)
		}
	}
	return reply, err
}

func prepareRoomLoad(t *testing.T, db *redis.Client, count int) (*Store, []string) {
	t.Helper()
	ctx := t.Context()
	prefix := "long:load:" + rand.Text() + ":"
	t.Cleanup(func() { removeRoomLoadData(t, db, prefix) })
	store := NewStore(db, prefix, StoreOptions{Room: RoomConfig{Enabled: true, Count: count, DefaultRoom: "1"}}, nickname.NewValidator(nil))
	ids := store.configuredRoomIDs()
	bossIDs := make([]string, count)
	layout := make([]BossPart, 5)
	for i := range layout {
		layout[i] = BossPart{X: i, Type: PartTypeSoft, MaxHP: loadHP, CurrentHP: loadHP, Alive: true}
	}
	const template = "target"
	if err := store.SaveBossTemplate(ctx, BossTemplateUpsert{ID: template, Name: "压测首领", Layout: layout, MaxHP: loadHP * 5}); err != nil {
		t.Fatal(err)
	}
	for i, id := range ids {
		if _, err := store.SetBossCycleQueueForRoom(ctx, id, []string{template}); err != nil {
			t.Fatal(err)
		}
		boss, err := store.SetBossCycleEnabledForRoom(ctx, id, true)
		if err != nil || boss == nil || boss.CurrentHP != 5*loadHP {
			t.Fatalf("房间 %s 初始化失败，首领 %+v，错误 %v", id, boss, err)
		}
		bossIDs[i] = boss.ID
	}
	return store, bossIDs
}

type loadPlayer struct {
	name, sessionID string
}

func testRoomLoad(t *testing.T, db *redis.Client, trips *loadRedisTrips, mode string, count int) {
	ctx := t.Context()
	store, bossIDs := prepareRoomLoad(t, db, count)
	ids := store.configuredRoomIDs()
	players := make([][]loadPlayer, count)
	for i, id := range ids {
		players[i] = make([]loadPlayer, loadPlayers)
		for j := range players[i] {
			players[i][j].name = fmt.Sprintf("房%s员%03d", id, j)
		}
	}
	var manager *loadManager
	if mode != "go" {
		manager = startRoomLoadManager(t, store)
	}
	for i, id := range ids {
		for j, player := range players[i] {
			joined, err := store.SwitchPlayerRoom(ctx, player.name, id)
			if err != nil || joined.CurrentRoomID != id || (manager != nil && joined.Session == nil) {
				t.Fatalf("玩家 %s 进房失败，房间 %s，错误 %v", player.name, joined.CurrentRoomID, err)
			}
			if joined.Session != nil {
				players[i][j].sessionID = joined.Session.SessionID
			}
		}
		if err := runRoomLoad(ctx, store, mode, id, bossIDs[i], players[i], make([]time.Duration, loadPlayers)); err != nil {
			t.Fatal(err)
		}
	}
	if manager != nil && manager.calls.Swap(0) != int64(count*loadPlayers) {
		t.Fatal("预热请求没有全部经由真实房间进程")
	}
	latency := make([]time.Duration, count*loadHits)
	failures := make([]error, count)
	var wg sync.WaitGroup
	start := make(chan struct{})
	before := roomLoadInfo(t, db)
	for i, id := range ids {
		wg.Go(func() {
			<-start
			failures[i] = runRoomLoad(ctx, store, mode, id, bossIDs[i], players[i], latency[i*loadHits:(i+1)*loadHits])
		})
	}
	trips.n.Store(0)
	began := time.Now()
	close(start)
	wg.Wait()
	elapsed := time.Since(began)
	batches := trips.n.Load()
	after := roomLoadInfo(t, db)
	for _, err := range failures {
		if err != nil {
			t.Fatal(err)
		}
	}
	if manager != nil && manager.calls.Load() != int64(len(latency)) {
		t.Fatalf("实际成功 gRPC 调用 %d，期望 %d", manager.calls.Load(), len(latency))
	}
	for i, id := range ids {
		boss, err := store.currentBossForRoom(ctx, id)
		remaining := int64(loadHP - (loadHits+loadPlayers)*loadDamage)
		if err != nil || boss == nil || boss.ID != bossIDs[i] || len(boss.Parts) != 5 || boss.CurrentHP != remaining+4*loadHP || boss.Parts[0].CurrentHP != remaining {
			t.Fatalf("房间 %s 伤害漂移，首领 %+v，错误 %v", id, boss, err)
		}
		for _, member := range players[i] {
			player := member.name
			stats, err := store.GetUserStats(ctx, player)
			if err != nil || stats.ClickCount != loadRounds+1 {
				t.Fatalf("玩家 %s 点击数 %d，错误 %v", player, stats.ClickCount, err)
			}
			damage, err := db.ZScore(ctx, store.bossDamageKey(boss.ID), player).Result()
			if err != nil || damage != (loadRounds+1)*loadDamage {
				t.Fatalf("玩家 %s 伤害贡献 %v，错误 %v", player, damage, err)
			}
		}
	}
	if total, err := db.Get(ctx, store.totalVotesKey).Int64(); err != nil || total != int64(count*(loadHits+loadPlayers)) {
		t.Fatalf("全局点击数 %d，错误 %v", total, err)
	}

	slices.Sort(latency)
	p := func(q int) float64 { return float64(latency[(len(latency)*q-1)/100]) / 1000 }
	diff := func(key string) float64 { return after[key] - before[key] }
	n := float64(len(latency))
	t.Logf("mode=%s rooms=%d gomaxprocs=%d players_per_room=%d warmup_per_room=%d hits=%d wall_ms=%.2f hits_s=%.2f p50_us=%.2f p95_us=%.2f p99_us=%.2f redis_batches_hit=%.3f redis_cmds=%.0f redis_cmds_hit=%.3f redis_in_B_hit=%.1f redis_out_B_hit=%.1f redis_mem_delta_B=%.0f redis_cpu_ms=%.2f",
		mode, count, runtime.GOMAXPROCS(0), loadPlayers, loadPlayers, len(latency), float64(elapsed)/1e6, n/elapsed.Seconds(),
		p(50), p(95), p(99), float64(batches)/n, diff("total_commands_processed"), diff("total_commands_processed")/n,
		diff("total_net_input_bytes")/n, diff("total_net_output_bytes")/n, diff("used_memory"), 1000*(diff("used_cpu_sys")+diff("used_cpu_user")))
}

func loadCommand(id, bossID, sessionID string) RoomClick {
	return RoomClick{RoomID: id, BossID: bossID, SessionID: sessionID, CommandID: strconv.FormatInt(time.Now().UnixMilli(), 10) + "." + uuid.NewString()}
}

func runRoomLoad(ctx context.Context, s *Store, mode, id, bossID string, players []loadPlayer, latency []time.Duration) error {
	for i := range latency {
		member := players[i%len(players)]
		player := member.name
		var got ClickResult
		var err error
		var cmd RoomClick
		if mode == "v2" {
			cmd = loadCommand(id, bossID, member.sessionID)
		}
		began := time.Now()
		if mode == "v2" {
			got, err = s.ClickRoomButton(ctx, "boss-part:0-0", player, cmd)
		} else {
			got, err = s.ClickButton(ctx, "boss-part:0-0", player, 1)
		}
		latency[i] = time.Since(began)
		if err != nil || got.Delta != 1 || got.BossDamage != loadDamage || got.RoomID != id {
			return fmt.Errorf("房间 %s 第 %d 次攻击失败，玩家 %s，房间回执 %s，点击 %d，伤害 %d，错误 %v", id, i+1, player, got.RoomID, got.Delta, got.BossDamage, err)
		}
	}
	return nil
}

func startRoomLoadManager(t *testing.T, s *Store) *loadManager {
	t.Helper()
	root := os.Getenv("LONG_ROOM_BENCH_RUNNER")
	var bin string
	if root == "" {
		bin = os.Getenv("LONG_ROOM_TEST_BINARY")
		if bin == "" {
			t.Skip("指定 LONG_ROOM_TEST_BINARY 或独立的 LONG_ROOM_BENCH_RUNNER 后运行真实房间压测")
		}
	} else if !filepath.IsAbs(root) || filepath.Clean(root) == "/run/long-rooms" {
		t.Fatal("压测必须使用独立执行器目录")
	}
	manager, err := roomcontrol.New(s.client, s.namespace, root, bin)
	if err != nil {
		t.Fatal(err)
	}
	m := &loadManager{Manager: manager}
	s.SetRoomLifecycle(m)
	var started []string
	ctx := t.Context()
	t.Cleanup(func() {
		stop, done := context.WithTimeout(context.Background(), 30*time.Second)
		defer done()
		for _, id := range started {
			if err := s.client.HSet(stop, s.roomControlKey(id), "desired", "0").Err(); err != nil {
				t.Error(err)
				continue
			}
			if err := m.CloseRoom(stop, id); err != nil {
				t.Error(err)
			}
		}
		if err := m.Close(); err != nil {
			t.Error(err)
		}
	})
	rooms, err := s.OpenRoomIDs(ctx)
	if err != nil || !slices.Equal(rooms, s.configuredRoomIDs()) {
		t.Fatalf("房间导入异常 %v %v", rooms, err)
	}
	for _, id := range rooms {
		began := time.Now()
		err := m.OpenRoom(ctx, id)
		// 执行器可能已启动容器但未通过就绪检查。认领过代次的房间都需要回收。
		if m.RoomEpoch(ctx, id) > 0 {
			started = append(started, id)
		}
		if err != nil {
			t.Fatalf("房间 %s 启动失败 %v", id, err)
		}
		t.Logf("room=%s open_ms=%.2f", id, float64(time.Since(began))/1e6)
	}
	// 开房后立即开始续租，验证与玩家进房、攻击并发时不会导致误拒绝。
	leaseCtx, cancel := context.WithCancel(t.Context())
	var checks sync.WaitGroup
	checks.Go(func() { m.Run(leaseCtx, s.OpenRoomIDs) })
	t.Cleanup(func() { cancel(); checks.Wait() })
	return m
}

// TestRoomCommitRecovery 不参与压测统计。模拟 Rust 已算完、Redis 尚未提交时丢失回执，
// 随后让同一命令并发重发，并由另一个房间持续发起独立攻击。
func TestRoomCommitRecovery(t *testing.T) {
	db, _ := roomLoadDB(t)
	store, bossIDs := prepareRoomLoad(t, db, 2)
	m := startRoomLoadManager(t, store)
	ctx := t.Context()
	var sessions [2]string
	for i, id := range []string{"1", "2"} {
		joined, err := store.SwitchPlayerRoom(ctx, "玩家"+id, id)
		if err != nil || joined.Session == nil {
			t.Fatalf("房间 %s 入场失败 %v", id, err)
		}
		sessions[i] = joined.Session.SessionID
	}
	m.dropNext.Store(true)
	cmd := loadCommand("1", bossIDs[0], sessions[0])
	const target = "boss-part:0-0"
	if _, err := store.ClickRoomButton(ctx, target, "玩家1", cmd); !errors.Is(err, context.DeadlineExceeded) {
		t.Fatalf("未正确注入回执丢失 %v", err)
	}
	if boss, err := store.currentBossForRoom(ctx, "1"); err != nil || boss == nil || boss.CurrentHP != loadHP*5 {
		t.Fatalf("未提交的伤害写入了存档 %+v，错误 %v", boss, err)
	}
	if user, err := store.GetUserStats(ctx, "玩家1"); err != nil || user.ClickCount != 0 {
		t.Fatalf("未提交的攻击改变了点击数 %+v，错误 %v", user, err)
	}
	const retries = 16
	var fresh atomic.Int64
	var wg sync.WaitGroup
	start := make(chan struct{})
	for range retries {
		wg.Go(func() {
			<-start
			reply, err := store.ClickRoomButton(ctx, target, "玩家1", cmd)
			if err != nil || reply.BossDamage != loadDamage || reply.UserStats.ClickCount != 1 || reply.MyBossDamage != loadDamage {
				t.Errorf("重发回执异常 %+v，错误 %v", reply, err)
			}
			if !reply.Replayed {
				fresh.Add(1)
			}
		})
		wg.Go(func() {
			<-start
			reply, err := store.ClickRoomButton(ctx, target, "玩家2", loadCommand("2", bossIDs[1], sessions[1]))
			if err != nil || reply.BossDamage != loadDamage || reply.Replayed {
				t.Errorf("第二房间攻击异常 %+v，错误 %v", reply, err)
			}
		})
	}
	close(start)
	wg.Wait()
	if !m.recovered.Load() || fresh.Load() != 1 || m.calls.Load() != retries+2 {
		t.Fatalf("恢复=%v，实际提交=%d，房间调用=%d", m.recovered.Load(), fresh.Load(), m.calls.Load())
	}
	if _, err := store.ClickRoomButton(ctx, "boss-part:1-0", "玩家1", cmd); !errors.Is(err, ErrRoomCommandConflict) {
		t.Fatalf("同一命令号变更目标未拒绝 %v", err)
	}
	for i, want := range []int64{1, retries} {
		id := strconv.Itoa(i + 1)
		boss, err := store.currentBossForRoom(ctx, id)
		if err != nil || boss == nil || boss.CurrentHP != loadHP*5-want*loadDamage {
			t.Fatalf("房间 %s 伤害漂移 %+v，错误 %v", id, boss, err)
		}
		if stats, err := store.GetUserStats(ctx, "玩家"+id); err != nil || stats.ClickCount != want {
			t.Fatalf("房间 %s 点击数异常 %+v，错误 %v", id, stats, err)
		}
		if score, err := db.ZScore(ctx, store.bossDamageKey(bossIDs[i]), "玩家"+id).Result(); err != nil || score != float64(want*loadDamage) {
			t.Fatalf("房间 %s 贡献异常 %v，错误 %v", id, score, err)
		}
	}
}

func roomLoadInfo(t *testing.T, db *redis.Client) map[string]float64 {
	t.Helper()
	raw, err := db.Info(t.Context()).Result()
	if err != nil {
		t.Fatal(err)
	}
	out := map[string]float64{}
	for line := range strings.SplitSeq(raw, "\n") {
		key, value, ok := strings.Cut(strings.TrimSpace(line), ":")
		if !ok {
			continue
		}
		switch key {
		case "total_commands_processed", "total_net_input_bytes", "total_net_output_bytes", "used_memory", "used_cpu_sys", "used_cpu_user":
			v, err := strconv.ParseFloat(value, 64)
			if err != nil {
				t.Fatal(err)
			}
			out[key] = v
		}
	}
	if len(out) != 6 {
		t.Fatalf("Redis INFO 缺少必要指标 %v", out)
	}
	return out
}

// 只处理本子测试独占的随机命名空间，绝不清空共享数据库。
func removeRoomLoadData(t *testing.T, db *redis.Client, prefix string) {
	t.Helper()
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	var cursor uint64
	for {
		keys, next, err := db.Scan(ctx, cursor, prefix+"*", 256).Result()
		if err != nil {
			t.Error(err)
			return
		}
		if len(keys) > 0 {
			if err := db.Unlink(ctx, keys...).Err(); err != nil {
				t.Error(err)
				return
			}
		}
		if next == 0 {
			return
		}
		cursor = next
	}
}
