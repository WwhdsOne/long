package httpapi

import (
	"context"
	"fmt"
	"math"
	"slices"
	"testing"

	"google.golang.org/protobuf/proto"

	"long/internal/core"
	"long/internal/events"
	"long/internal/realtimepb"
)

type combatWireFixture struct {
	store      *mockStore
	dispatcher *events.Dispatcher
	updates    <-chan events.ServerEvent
}

func TestCombatRoomDirectoryMatchesLegacyFrame(t *testing.T) {
	directory := &core.RoomList{
		CurrentRoomID: "2", SwitchCooldownRemainingSeconds: 3,
		Rooms: []core.RoomInfo{{ID: "2", DisplayName: "二线", Current: true, Joinable: true, OnlineCount: 18, CycleEnabled: true, QueueID: "q", CooldownRemainingS: 3,
			CurrentBossID: "b", CurrentBossStatus: "active", CurrentBossName: "木桩", CurrentBossHP: 9007199254740993, CurrentBossMaxHP: math.MaxInt64, CurrentBossAvgHP: 1024}},
	}
	raw, err := events.MarshalBrowserJSON(directory)
	if err != nil {
		t.Fatal(err)
	}
	expected, err := encodeRealtimeBinaryRoomStateFromJSON(raw)
	if err != nil {
		t.Fatal(err)
	}
	for _, v2 := range []bool{false, true} {
		frame, ok, err := realtimeMessageForClient(events.ServerEvent{Name: events.RoomStateEventName, Rooms: directory}, v2)
		if err != nil || !ok || !slices.Equal(frame.payload, expected) {
			t.Fatalf("共享目录和旧协议的 Protobuf 字节不一致，V2=%v，错误 %v", v2, err)
		}
	}
}

func newCombatWireFixture(t testing.TB, wsOnly bool) *combatWireFixture {
	t.Helper()
	boss := &core.Boss{ID: "boss-1234567890123456789", RoomID: "2", Status: "active", MaxHP: 160000000000, CurrentHP: 160000000000}
	for i := range 16 {
		boss.Parts = append(boss.Parts, core.BossPart{X: i % 5, Y: i / 5, CurrentHP: 10000000000, MaxHP: 10000000000, Alive: true})
	}
	store := &mockStore{snapshot: core.Snapshot{RoomID: boss.RoomID, Boss: boss, TotalVotes: 9007199254740993}}
	hub := events.NewHub()
	subscribe := hub.Subscribe
	if wsOnly {
		subscribe = hub.SubscribeWebSocket
	}
	updates, closeStream := subscribe("")
	t.Cleanup(closeStream)
	<-updates
	return &combatWireFixture{store, events.NewDispatcher(events.NewCache(store), hub), updates}
}

func (f *combatWireFixture) next(ctx context.Context, t testing.TB) events.ServerEvent {
	if err := f.dispatcher.BroadcastLeaderboard(ctx); err != nil {
		t.Fatal(err)
	}
	event := <-f.updates
	if event.Name != events.PublicStateEventName {
		t.Fatalf("意外收到 %s", event.Name)
	}
	<-f.updates
	return event
}

func readCombatV2(t *testing.T, event events.ServerEvent) *realtimepb.BossDeltaV2 {
	t.Helper()
	result, ok, err := realtimeMessageForClient(event, true)
	if err != nil || !ok {
		t.Fatalf("编码 V2 失败 %v", err)
	}
	message := new(realtimepb.BossDeltaV2)
	if err := unpackRealtimeBinaryMessage(result.payload, realtimeBinaryTypeBossDeltaV2, message); err != nil {
		t.Fatal(err)
	}
	return message
}

func TestCombatWireV1V2(t *testing.T) {
	f := newCombatWireFixture(t, false)
	ctx := t.Context()
	first := f.next(ctx, t)
	message := readCombatV2(t, first)
	if !message.Full || len(message.Runtime.Life) != 16 || message.BossVersion != 1 || message.TotalVotes != 9007199254740993 {
		t.Fatalf("首帧错误 %v", message)
	}
	v1, ok, err := realtimeMessageForClient(first, false)
	if err != nil || !ok {
		t.Fatalf("编码 V1 失败 %v", err)
	}
	old, ok, err := realtimeMessageForClient(events.ServerEvent{Name: first.Name, Payload: first.Payload}, true)
	if err != nil || !ok {
		t.Fatalf("旧事件转换失败 %v", err)
	}
	if !proto.Equal(decodeRealtimeBinaryBossDeltaForTest(t, v1.payload), decodeRealtimeBinaryBossDeltaForTest(t, old.payload)) {
		t.Fatal("共享 V1 应保留旧协议完整数据")
	}
	again, _, _ := realtimeMessageForClient(first, false)
	if &v1.payload[0] != &again.payload[0] {
		t.Fatal("同房 V1 未复用相同字节")
	}
	boss := f.store.snapshot.Boss
	boss.Parts[7].CurrentHP = 0
	boss.Parts[7].Alive = false
	boss.CurrentHP -= 10000000000
	second := f.next(ctx, t)
	patch := readCombatV2(t, second)
	if patch.Full || patch.BaseVersion != message.BossVersion || patch.BossVersion != 2 ||
		!slices.Equal(patch.Runtime.Slots, []byte{7}) || !slices.Equal(patch.Runtime.Life, []int64{0}) {
		t.Fatalf("死亡格增量错误 %v", patch)
	}
	boss.Parts[9].CurrentHP--
	boss.CurrentHP--
	third := readCombatV2(t, f.next(ctx, t))
	if third.BaseVersion == message.BossVersion || third.BaseVersion != patch.BossVersion || !slices.Equal(third.Runtime.Slots, []byte{41}) {
		t.Fatalf("跳帧后应可识别基准缺失 %v", third)
	}
	boss.Status = "defeated"
	boss.CurrentHP = 0
	for i := range boss.Parts {
		boss.Parts[i].CurrentHP = 0
		boss.Parts[i].Alive = false
	}
	last := readCombatV2(t, f.next(ctx, t))
	if !last.Full || last.Runtime.CurrentHp != 0 || len(last.Runtime.Slots) != 16 {
		t.Fatalf("击杀未产生完整基准 %v", last)
	}
}

func TestCombatWireFallbackAndBoundaries(t *testing.T) {
	f := newCombatWireFixture(t, false)
	boss := f.store.snapshot.Boss
	boss.CurrentHP = math.MaxInt64
	boss.Parts[2].CurrentHP = math.MaxInt64
	first := readCombatV2(t, f.next(t.Context(), t))
	if first.Runtime.CurrentHp != math.MaxInt64 || first.Runtime.Life[2] != math.MaxInt64 {
		t.Fatal("大整数被截断")
	}
	boss.Parts[2].X = 5
	result, ok, err := realtimeMessageForClient(f.next(t.Context(), t), true)
	if err != nil || !ok || result.payload[0] != realtimeBinaryTypeBossDelta {
		t.Fatal("非法格应回退至 V1")
	}
	if _, ok, err := realtimeMessageForClient(events.ServerEvent{Resync: true}, true); ok || err != nil {
		t.Fatal("补包标记不可编码成增量")
	}
	if _, ok, err := realtimeMessageForClient(events.ServerEvent{Name: events.PublicStateEventName, Payload: []byte("{")}, true); ok || err == nil {
		t.Fatal("损坏的 JSON 不可当成有效战斗帧")
	}
}

// 比较 16 个部位中一格掉血时同一条广播被 N 个 WS 连接转换的成本。
// 包含取内存快照与分发，legacy 和 mixed 模式还生成一份共享 SSE JSON。
// 不含真实 Redis、网络、队列等待和浏览器开销。尺寸取序号 2 的固定样本。
func BenchmarkCombatWire(b *testing.B) {
	for _, clients := range []int{1, 64} {
		for _, mode := range []struct {
			name       string
			pureWS, v2 bool
		}{
			{"legacy", false, false}, {"mixed_v1", false, false}, {"mixed_v2", false, true},
			{"ws_v1", true, false}, {"ws_v2", true, true},
		} {
			b.Run(fmt.Sprintf("%d/%s", clients, mode.name), func(b *testing.B) {
				f := newCombatWireFixture(b, mode.pureWS)
				ctx := b.Context()
				f.next(ctx, b)
				boss := f.store.snapshot.Boss
				var size int
				b.ReportAllocs()
				for b.Loop() {
					boss.Parts[7].CurrentHP--
					boss.CurrentHP--
					event := f.next(ctx, b)
					for range clients {
						var frame realtimeOutboundFrame
						var err error
						if mode.name == "legacy" {
							frame, _, err = realtimeMessageFromEvent(event)
						} else {
							frame, _, err = realtimeMessageForClient(event, mode.v2)
						}
						if err != nil {
							b.Fatal(err)
						}
						if size == 0 {
							size = len(frame.payload)
						}
					}
				}
				b.ReportMetric(float64(size), "B/frame")
			})
		}
	}
}
