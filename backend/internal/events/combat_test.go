package events

import (
	"context"
	"encoding/json"
	"errors"
	"strconv"
	"sync"
	"sync/atomic"
	"testing"

	"long/internal/core"
)

type directoryReader struct {
	roomBroadcastReader
	directories int
	failure     error
}

func (r *directoryReader) GetBroadcastRoomLists(_ context.Context, names []string) (map[string]core.BroadcastRoomList, error) {
	r.directories++
	if r.failure != nil {
		return nil, r.failure
	}
	directory := &core.RoomList{CurrentRoomID: "2", ServerTime: 12, Rooms: []core.RoomInfo{{ID: "2", Current: true}}}
	result := make(map[string]core.BroadcastRoomList, len(names))
	for _, name := range names {
		result[name] = core.BroadcastRoomList{Directory: directory, Session: &core.RoomSession{RoomID: "2", SessionID: "私有" + name}}
	}
	return result, nil
}

func TestDispatcherDirectoryFailurePreservesCombat(t *testing.T) {
	reader := &directoryReader{failure: errors.New("房间目录异常")}
	reader.snapshotByNickname = map[string]core.Snapshot{"甲": combatFixture()}
	hub := NewHub()
	changes, closeClient := hub.SubscribeWebSocket("甲")
	defer closeClient()
	d := NewDispatcher(NewCache(reader), hub)
	if err := d.BroadcastLeaderboard(t.Context()); !errors.Is(err, reader.failure) {
		t.Fatalf("应报告目录故障，实际 %v", err)
	}
	event := readEventByName(t, changes, PublicStateEventName)
	if event.Combat == nil || event.Combat.RoomID != "2" || reader.batches != 1 {
		t.Fatal("目录故障时应独立读取战斗路由")
	}
	readEventByName(t, changes, PublicMetaEventName)
	assertNoEvent(t, changes, "故障目录")
}

func TestDispatcherMembershipUpdatesOnlyOwnerAndSharesDirectory(t *testing.T) {
	reader := &directoryReader{}
	reader.snapshotByNickname = map[string]core.Snapshot{"甲": combatFixture()}
	hub := NewHub()
	d := NewDispatcher(NewCache(reader), hub, 1)
	clients := make(map[string]<-chan ServerEvent)
	for i := range 64 {
		name := strconv.Itoa(i)
		subscribe := hub.SubscribeWebSocket
		if i < 2 {
			subscribe = hub.Subscribe
		}
		ch, closeClient := subscribe(name)
		defer closeClient()
		clients[name] = ch
	}
	for _, ch := range clients {
		drainEvents(ch)
	}
	// 让当事人的私有消息先于异步目录批次进入队列。
	d.broadcastMu.Lock()
	err := d.HandleChange(t.Context(), core.StateChange{Type: core.StateChangeRoomMembership, Nickname: "0", RoomID: "2"})
	d.broadcastMu.Unlock()
	if err != nil || reader.realtimeCalls != 1 || reader.fullCalls != 0 {
		t.Fatalf("进房后应只读取一人的实时状态，实际 %d，错误 %v", reader.realtimeCalls, err)
	}
	check := func() {
		t.Helper()
		var first ServerEvent
		for name, ch := range clients {
			public := readEventByName(t, ch, PublicStateEventName)
			if public.Combat == nil || public.Combat.RoomID != "2" {
				t.Fatal("没有按批量目录中的当前房间路由")
			}
			readEventByName(t, ch, PublicMetaEventName)
			event := readEventByName(t, ch, RoomStateEventName)
			if event.Rooms == nil || event.Rooms.Session != nil || event.Rooms.CurrentRoomID != "2" {
				t.Fatal("公开目录不应含个人会话")
			}
			if name == "0" || name == "1" {
				var payload core.RoomSessionView
				if err := json.Unmarshal(event.browserJSON(), &payload); err != nil || payload.Session == nil || payload.Session.SessionID != "私有"+name {
					t.Fatalf("场间会话不能跨玩家复用 %s: %s，错误 %v", name, event.Payload, err)
				}
				continue
			}
			if first.frames == nil {
				first = event
			}
			if event.Payload != nil || event.frames == nil || event.frames != first.frames || event.Rooms != first.Rooms {
				t.Fatal("同目录 WS 应共享只读帧并跳过 JSON")
			}
		}
	}
	select {
	case event := <-clients["0"]:
		if event.Name != UserStateEventName {
			t.Fatalf("入房玩家未收到个人状态 %+v", event)
		}
	default:
		t.Fatal("入房未发出个人状态")
	}
	check()
	if err := d.BroadcastLeaderboard(t.Context()); err != nil {
		t.Fatal(err)
	}
	check()
	if reader.batches != 0 || reader.directories != 2 || reader.calls != 2 {
		t.Fatalf("入房和周期榜应各读一批目录和战况，目录 %d，重复路由 %d，战况 %d", reader.directories, reader.batches, reader.calls)
	}
}

type roomBroadcastReader struct {
	dispatcherTestReader
	epoch   uint64
	calls   int
	batches int
}

func (r *roomBroadcastReader) ResolvePlayerRooms(_ context.Context, names []string) (map[string]string, error) {
	r.batches++
	ids := make(map[string]string, len(names))
	for _, name := range names {
		ids[name] = "2"
	}
	return ids, nil
}
func (r *roomBroadcastReader) GetBroadcastRoomSnapshots(_ context.Context, _ []string, _ core.Snapshot, _ bool) (map[string]core.Snapshot, error) {
	r.calls++
	return map[string]core.Snapshot{"2": r.snapshotByNickname["甲"]}, nil
}
func (r *roomBroadcastReader) RoomEpoch(_ context.Context, _ string) uint64 { return r.epoch }

func combatFixture() core.Snapshot {
	return core.Snapshot{RoomID: "2", TotalVotes: 5, Boss: &core.Boss{ID: "boss-2", RoomID: "2", Status: "active", CurrentHP: 200, MaxHP: 200, Parts: []core.BossPart{
		{X: 0, Y: 0, Alive: true, CurrentHP: 100, MaxHP: 100},
		{X: 1, Y: 4, Alive: true, CurrentHP: 100, MaxHP: 100},
	}}}
}

func TestBroadcastSharesRoomFramesAndKeepsSSE(t *testing.T) {
	ctx := t.Context()
	hub := NewHub()
	snapshot := combatFixture()
	reader := &roomBroadcastReader{dispatcherTestReader: dispatcherTestReader{snapshotByNickname: map[string]core.Snapshot{"甲": snapshot}}, epoch: 12}
	d := NewDispatcher(NewCache(reader), hub)
	a, closeA := hub.SubscribeWebSocket("甲")
	defer closeA()
	b, closeB := hub.SubscribeWebSocket("乙")
	defer closeB()
	drainEvents(a)
	drainEvents(b)
	flush := func() ServerEvent {
		t.Helper()
		if err := d.broadcastPublic(ctx, false, false, false); err != nil {
			t.Fatal(err)
		}
		first := readEventByName(t, a, PublicStateEventName)
		second := readEventByName(t, b, PublicStateEventName)
		if first.Combat == nil || first.Combat != second.Combat {
			t.Fatal("同房成员应共享不可变增量")
		}
		return first
	}
	event := flush()
	if event.Payload != nil || reader.calls != 1 || reader.batches != 1 {
		t.Fatal("纯 WS 不应逐玩家查询或编码 JSON")
	}
	one := event.Combat
	if !one.Full || one.BossVersion != 1 || one.Epoch != 12 || hub.CurrentRoomEpoch("2") != 12 {
		t.Fatalf("首帧无效 %+v", one)
	}
	var calls atomic.Int32
	var group sync.WaitGroup
	for i := range 40 {
		group.Go(func() {
			data, err := event.Binary(i%2 == 0, func() ([]byte, error) { calls.Add(1); return []byte{1}, nil })
			if err != nil || len(data) != 1 {
				t.Error("共享帧编码失败")
			}
		})
	}
	group.Wait()
	if calls.Load() != 2 {
		t.Fatalf("V1/V2 应各编码一次，实际 %d", calls.Load())
	}
	sse, closeSSE := hub.Subscribe("甲")
	defer closeSSE()
	snapshot.Boss.Parts[1].CurrentHP = 99
	snapshot.Boss.CurrentHP = 199
	two := flush().Combat
	if two.Full || two.Changed != 1<<21 || two.BaseVersion != 1 || two.BossVersion != 2 {
		t.Fatalf("增量错误 %+v", two)
	}
	if one.Runtime.Parts[1].CurrentHP != 100 {
		t.Fatal("后续更新修改了已发布帧")
	}
	if len(readEventByName(t, sse, PublicStateEventName).Payload) == 0 {
		t.Fatal("SSE 必须保留 JSON")
	}
	if flush().Combat.BossVersion != 2 {
		t.Fatal("相同状态不应推进版本")
	}
	reader.epoch++
	three := flush().Combat
	if !three.Full || three.BaseVersion != 0 || three.Epoch != 13 || three.BossVersion != 3 {
		t.Fatalf("换代需完整基准 %+v", three)
	}
	snapshot.Boss.ID = "boss-3"
	if !flush().Combat.Full || hub.CurrentBossVersion("boss-2") != 0 {
		t.Fatal("切换 Boss 应丢弃旧基准并推送全量")
	}
}

func TestWebSocketOverflowRequestsSnapshot(t *testing.T) {
	hub := NewHub()
	updates, closeWS := hub.SubscribeWebSocket("甲")
	defer closeWS()
	drainEvents(updates)
	for range 2*cap(updates) + 1 {
		if err := hub.BroadcastUser("甲", core.UserState{}, false); err != nil {
			t.Fatal(err)
		}
	}
	if event := <-updates; !event.Resync {
		t.Fatalf("积压后应发起补快照 %+v", event)
	}
}

func TestCombatJoinBurstKeepsBattleFrames(t *testing.T) {
	hub := NewHub()
	updates, closeWS := hub.SubscribeWebSocket("甲")
	defer closeWS()
	for i := range 30 {
		_, closeClient := hub.SubscribeWebSocket(strconv.Itoa(i))
		defer closeClient()
	}
	for i := range 3 {
		hub.sendTo("甲", ServerEvent{Name: PublicStateEventName, Combat: &CombatFrame{BossVersion: int64(i + 1)}})
	}
	for i := range 3 {
		update := readEventByName(t, updates, PublicStateEventName)
		if update.Combat.BossVersion != int64(i+1) {
			t.Fatal("进房时在线人数事件不能打断战斗增量")
		}
	}
}

type partialReader struct{ roomBroadcastReader }

func (r *partialReader) ResolvePlayerRooms(context.Context, []string) (map[string]string, error) {
	return map[string]string{"甲": "2", "乙": "1", "丙": "1"}, errors.New("成员读取错误")
}

func (r *partialReader) GetBroadcastRoomSnapshots(_ context.Context, ids []string, _ core.Snapshot, _ bool) (map[string]core.Snapshot, error) {
	r.calls++
	if len(ids) != 2 {
		return nil, errors.New("应按房去重")
	}
	return map[string]core.Snapshot{"2": combatFixture()}, errors.New("一号房异常")
}

func TestCombatPartialFailureDoesNotLeakAcrossRooms(t *testing.T) {
	reader := &partialReader{}
	reader.snapshot = core.Snapshot{RoomID: "hall"}
	hub := NewHub()
	clients := make(map[string]<-chan ServerEvent)
	for _, name := range []string{"甲", "乙", "丙", "丁", ""} {
		ch, cancel := hub.SubscribeWebSocket(name)
		defer cancel()
		clients[name] = ch
	}
	for _, ch := range clients {
		drainEvents(ch)
	}
	d := NewDispatcher(NewCache(reader), hub)
	if err := d.broadcastPublic(t.Context(), false, false, false); err == nil || reader.calls != 1 {
		t.Fatalf("应返回部分错误，共用一次房间查询，实际 %d 次，错误 %v", reader.calls, err)
	}
	for name, room := range map[string]string{"甲": "2", "": "hall"} {
		update := readEventByName(t, clients[name], PublicStateEventName)
		if update.Combat.RoomID != room {
			t.Fatal("房间与订阅者不匹配")
		}
	}
	for _, name := range []string{"乙", "丙", "丁"} {
		if len(clients[name]) != 0 {
			t.Fatal("读取异常成员不能收到其他房间战况")
		}
	}
}

// 不含 Redis、网络和二进制编码，覆盖昵称分组、共享战况、排队和每个订阅的消费。
func BenchmarkCombatFanout(b *testing.B) {
	for _, count := range []int{1, 64, 256} {
		b.Run(strconv.Itoa(count), func(b *testing.B) {
			snapshot := combatFixture()
			reader := &roomBroadcastReader{dispatcherTestReader: dispatcherTestReader{snapshot: core.Snapshot{RoomID: "hall"}, snapshotByNickname: map[string]core.Snapshot{"甲": snapshot}}}
			hub := NewHub()
			d := NewDispatcher(NewCache(reader), hub)
			var clients []<-chan ServerEvent
			for i := range count {
				ch, cancel := hub.SubscribeWebSocket(strconv.Itoa(i))
				b.Cleanup(cancel)
				clients = append(clients, ch)
			}
			for _, ch := range clients {
				drainEvents(ch)
			}
			ctx := b.Context()
			b.ReportAllocs()
			for b.Loop() {
				snapshot.Boss.CurrentHP--
				snapshot.Boss.Parts[0].CurrentHP--
				if snapshot.Boss.Parts[0].CurrentHP == 0 {
					snapshot.Boss.Parts[0].CurrentHP = 100
					snapshot.Boss.CurrentHP = 200
				}
				if err := d.broadcastPublic(ctx, false, false, false); err != nil {
					b.Fatal(err)
				}
				for _, ch := range clients {
					if event := <-ch; event.Combat == nil {
						b.Fatal("未收到战况")
					}
				}
			}
		})
	}
}

func TestSnapshotBaselineDoesNotMarkOldHealthAsCurrent(t *testing.T) {
	h := NewHub()
	read := combatFixture()
	latest := combatFixture()
	latest.Boss.CurrentHP = 150
	latest.Boss.Parts[0].CurrentHP = 50
	h.combatFrame(latest, 7)
	got, v, epoch := h.SnapshotBaseline(read)
	if v != 1 || epoch != 7 || got.Boss.CurrentHP != 150 || got.Boss.Parts[0].CurrentHP != 50 || read.Boss.Parts[0].CurrentHP != 100 {
		t.Fatalf("没有按已发布版本隔离快照 %+v", got)
	}
	read.Boss.CurrentHP = 100
	read.Boss.Parts[0].CurrentHP = 0
	got, _, _ = h.SnapshotBaseline(read)
	if got.Boss.CurrentHP != 100 {
		t.Fatal("较新快照不应被过去的广播覆盖")
	}
}
