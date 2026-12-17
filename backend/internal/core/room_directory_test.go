package core

import (
	"context"
	"errors"
	"fmt"
	"math"
	"slices"
	"strconv"
	"sync/atomic"
	"testing"
	"time"

	"github.com/alicebob/miniredis/v2"
	"github.com/redis/go-redis/v9"
)

// 模拟 9 个房间共享相同的 4 个模板，其中两套循环队列都不是空队列。
func newDirectoryFixture(t testing.TB, count int) (*Store, *miniredis.Miniredis) {
	t.Helper()
	ctx := t.Context()
	db := miniredis.RunT(t)
	client := redis.NewClient(&redis.Options{Addr: db.Addr()})
	t.Cleanup(func() { _ = client.Close() })
	s := NewStore(client, "directory:", StoreOptions{Room: RoomConfig{Count: count, DefaultRoom: "1"}}, nil)
	ids := []string{"a", "b", "c", "d"}
	for i, id := range ids {
		hp := int64(i+1) * 100
		if err := s.SaveBossTemplate(ctx, BossTemplateUpsert{ID: id, Name: "模板" + id, Layout: []BossPart{{MaxHP: hp, CurrentHP: hp, Alive: true, Type: PartTypeSoft}}}); err != nil {
			t.Fatal(err)
		}
	}
	runner := &roomTestRunner{rooms: map[string]bool{}}
	for i := 1; i <= count; i++ {
		room := strconv.Itoa(i)
		if _, err := s.SetBossCycleQueueForRoom(ctx, room, ids[i%2:]); err != nil {
			t.Fatal(err)
		}
		if _, err := s.SetBossCycleEnabledForRoom(ctx, room, true); err != nil {
			t.Fatal(err)
		}
		runner.rooms[room] = true
	}
	s.SetRoomLifecycle(runner)
	if _, err := s.OpenRoomIDs(ctx); err != nil {
		t.Fatal(err)
	}
	return s, db
}

func BenchmarkRoomDirectory(b *testing.B) {
	for _, n := range []int{1, 9} {
		b.Run(fmt.Sprintf("rooms_%d", n), func(b *testing.B) {
			s, db := newDirectoryFixture(b, n)
			ctx := b.Context()
			initial := db.CommandCount()
			b.ReportAllocs()
			b.ResetTimer()
			for range b.N {
				if _, err := s.ListRooms(ctx, ""); err != nil {
					b.Fatal(err)
				}
			}
			b.StopTimer()
			b.ReportMetric(float64(db.CommandCount()-initial)/float64(b.N), "cmd/op")
		})
	}
}

type blockingRoomRunner struct {
	*roomTestRunner
	began, release chan struct{}
	calls          atomic.Int64
}

func (r *blockingRoomRunner) CloseRoom(ctx context.Context, id string) error {
	if r.calls.Add(1) == 1 {
		close(r.began)
	}
	select {
	case <-r.release:
		return r.roomTestRunner.CloseRoom(ctx, id)
	case <-ctx.Done():
		return ctx.Err()
	}
}

type waitingRoomRunner struct {
	*roomTestRunner
	store *Store
}

func (r waitingRoomRunner) OpenRoom(ctx context.Context, id string) error {
	if err := r.store.client.HSet(ctx, r.store.roomControlKey(id), "state", "waiting", "error", "主机容量不足").Err(); err != nil {
		return err
	}
	return errors.New("主机容量不足")
}

func TestRoomDirectoryCapacityWait(t *testing.T) {
	ctx := t.Context()
	s, runner, _ := setupSessionStore(t)
	s.SetRoomLifecycle(waitingRoomRunner{runner, s})
	requireRoomOK(t, s.SetRoomDesiredState(ctx, "2", true, "1", "open-queued"))
	all, err := s.ListRooms(ctx, "")
	requireRoomOK(t, err)
	if room := all.Rooms[1]; !room.Open || room.State != "waiting" || room.Joinable || room.LastError == "" || !s.RoomsReady(ctx) {
		t.Fatalf("新房排队不应中断其他房间 %+v", room)
	}
	ids, err := s.OpenRoomIDs(ctx)
	requireRoomOK(t, err)
	if !slices.Equal(ids, []string{"1", "2"}) {
		t.Fatal("排队没有自动重试", ids)
	}
	requireRoomOK(t, runner.CloseRoom(ctx, "1"))
	ids, err = s.OpenRoomIDs(ctx)
	requireRoomOK(t, err)
	if s.RoomsReady(ctx) || !slices.Equal(ids, []string{"1"}) {
		t.Fatal("已有房间未优先恢复", ids)
	}
	requireRoomOK(t, runner.OpenRoom(ctx, "1"))
	requireRoomOK(t, s.client.HSet(ctx, s.roomMembersKey("2"), "甲", "test").Err())
	if s.RoomsReady(ctx) {
		t.Fatal("有成员的排队房间不能跳过就绪检查")
	}
	requireRoomOK(t, s.client.HDel(ctx, s.roomMembersKey("2"), "甲").Err())
	requireRoomOK(t, s.SetRoomDesiredState(ctx, "2", false, "2", "cancel-queued"))
	ids, err = s.OpenRoomIDs(ctx)
	requireRoomOK(t, err)
	if !slices.Equal(ids, []string{"1"}) || !s.RoomsReady(ctx) {
		t.Fatal("排队未取消", ids)
	}
}

func TestRoomDirectoryPollIsolatesBlockedClose(t *testing.T) {
	ctx, cancel := context.WithCancel(t.Context())
	defer cancel()
	s, r, now := setupSessionStore(t)
	runner := &blockingRoomRunner{roomTestRunner: r, began: make(chan struct{}), release: make(chan struct{})}
	s.SetRoomLifecycle(runner)
	requireRoomOK(t, s.client.HSet(ctx, s.roomControlKey("2"), "desired", "0", "state", "failed").Err())
	poll := func() {
		t.Helper()
		ids, err := s.OpenRoomIDs(ctx)
		requireRoomOK(t, err)
		if !slices.Equal(ids, []string{"1"}) {
			t.Fatalf("续租名单错误 %v", ids)
		}
	}
	poll()
	if runner.calls.Load() != 0 {
		t.Fatal("轮询目录触发了关房")
	}
	requireRoomOK(t, s.TickRoomSessions(ctx))
	select {
	case <-runner.began:
	case <-time.After(2 * time.Second):
		t.Fatal("后台未启动关房重试")
	}
	joinSession(t, s, "甲")
	settleSession(t, s)
	*now = now.Add(roomChoicePeriod)
	for range 3 {
		poll()
		requireRoomOK(t, s.TickRoomSessions(ctx))
	}
	view, err := s.GetRoomSession(ctx, "甲")
	requireRoomOK(t, err)
	if view.Session != nil || runner.calls.Load() != 1 {
		t.Fatal("阻塞关房重复调度或影响了其他房间的到期清退")
	}
	close(runner.release)
	waitClose(t, s, "2")
	if s.client.HGet(ctx, s.roomControlKey("2"), "state").Val() != "closed" {
		t.Fatal("关闭恢复未完成")
	}
}

func TestRoomDirectoryPollIsolatesCorruptRoom(t *testing.T) {
	s, db := newDirectoryFixture(t, 3)
	ctx := t.Context()
	now := time.Now()
	s.now = func() time.Time { return now }
	joinSession(t, s, "保留")
	settleSession(t, s)
	now = now.Add(roomChoicePeriod)
	requireRoomOK(t, s.client.Set(ctx, s.roomControlKey("2"), "broken", 0).Err())
	before := db.CommandCount()
	ids, err := s.OpenRoomIDs(ctx)
	if err == nil || !slices.Equal(ids, []string{"1", "3"}) || db.CommandCount()-before != 3 {
		t.Fatalf("单房故障影响了其他房间的续租 %v %v", ids, err)
	}
	if err = s.TickRoomSessions(ctx); err == nil {
		t.Fatal("窗口查询错误被忽略")
	}
	view, err := s.GetRoomSession(ctx, "保留")
	requireRoomOK(t, err)
	if view.Session != nil {
		t.Fatal("单房故障影响了其他房间的清退")
	}
	joined, err := s.SwitchPlayerRoom(ctx, "新玩家", "3")
	requireRoomOK(t, err)
	if joined.Session == nil || joined.Session.RoomID != "3" || joined.Rooms[1].Joinable ||
		joined.Rooms[1].State != "failed" || joined.Rooms[1].LastError == "" || !joined.Rooms[2].Joinable {
		t.Fatalf("错误房间影响大厅或其他房间入房 %+v", joined)
	}
}

func TestRoomDirectoryIsolatesCorruptTemplate(t *testing.T) {
	s, _ := newDirectoryFixture(t, 2)
	ctx := t.Context()
	// 仅二号房间的循环队列含模板 a。
	requireRoomOK(t, s.client.Set(ctx, s.bossTemplateKey("a"), "broken", 0).Err())
	list, err := s.ListRooms(ctx, "")
	requireRoomOK(t, err)
	if !list.Rooms[0].Joinable || list.Rooms[1].Joinable || list.Rooms[1].State != "failed" {
		t.Fatalf("模板异常影响了无关房间 %+v", list.Rooms)
	}
}

func TestRoomDirectorySharedTemplateSummary(t *testing.T) {
	s, db := newDirectoryFixture(t, 9)
	ctx := t.Context()
	requireRoomOK(t, s.SetRoomDisplayName(ctx, "2", "新名字"))
	_, err := s.ListRooms(ctx, "")
	requireRoomOK(t, err)
	before := db.CommandCount()
	rooms, err := s.ListRooms(ctx, "")
	requireRoomOK(t, err)
	if commands := db.CommandCount() - before; commands > 41 {
		t.Fatalf("查询重复加载模板，读取 %d 次", commands)
	}
	if len(rooms.Rooms) != 9 || rooms.Rooms[0].CurrentBossAvgHP != 300 || rooms.Rooms[1].CurrentBossAvgHP != 250 || rooms.Rooms[1].DisplayName != "新名字" {
		t.Fatal("不同队列的显示信息串房")
	}
	for _, name := range []string{"a", "b", "c", "d"} {
		requireRoomOK(t, s.client.HSet(ctx, s.bossTemplateKey(name), "max_hp", int64(math.MaxInt64)).Err())
	}
	rooms, err = s.ListRooms(ctx, "")
	requireRoomOK(t, err)
	if rooms.Rooms[1].CurrentBossAvgHP != math.MaxInt64 {
		t.Fatal("超大 Boss 平均血量溢出")
	}
}

func TestRoomDirectoryRejectsTemplateRemovalBeforeChangingAnyQueue(t *testing.T) {
	s, _ := newDirectoryFixture(t, 2)
	ctx := t.Context()
	_, err := s.SetBossCycleQueueForRoom(ctx, "1", []string{"b"})
	requireRoomOK(t, err)
	_, err = s.SwitchPlayerRoom(ctx, "战斗", "2")
	requireRoomOK(t, err)
	if err = s.DeleteBossTemplate(ctx, "b"); !errors.Is(err, ErrBattleLocked) {
		t.Fatal("误删使用中的模板")
	}
	queue, err := s.GetBossCycleQueueForRoom(ctx, "1")
	requireRoomOK(t, err)
	if len(queue) != 1 || queue[0] != "b" || s.client.Exists(ctx, s.bossTemplateKey("b")).Val() != 1 {
		t.Fatal("删除失败时部分队列或模板被改写")
	}
	requireRoomOK(t, s.SetRoomDesiredState(ctx, "2", false, "1", "close-two"))
	requireRoomOK(t, s.DeleteBossTemplate(ctx, "b"))
	enabled, err := s.bossCycleEnabledForRoom(ctx, "1")
	requireRoomOK(t, err)
	if enabled || s.client.Exists(ctx, s.bossTemplateKey("b")).Val() != 0 {
		t.Fatal("清空队列后未停循环")
	}
}

func TestRoomDirectoryQuarantinesLegacySharedBoss(t *testing.T) {
	ctx := t.Context()
	s, cleanup := newTestStoreWithRoomConfig(t, RoomConfig{Count: 3, DefaultRoom: "1"})
	t.Cleanup(cleanup)
	boss := BossUpsert{ID: "shared", Parts: []BossPart{{MaxHP: 10, CurrentHP: 10, Type: PartTypeSoft, Alive: true}}}
	for _, id := range []string{"1", "2"} {
		_, err := s.ActivateBossInRoom(ctx, id, boss)
		requireRoomOK(t, err)
	}
	requireRoomOK(t, s.client.ZAdd(ctx, s.bossDamageKey("shared"), redis.Z{Member: "旧玩家", Score: 3}).Err())
	_, err := s.ActivateBossInRoom(ctx, "3", BossUpsert{ID: "other", Parts: boss.Parts})
	requireRoomOK(t, err)
	r := &roomTestRunner{rooms: map[string]bool{"1": true, "2": true, "3": true}}
	s.SetRoomLifecycle(r)
	ids, err := s.OpenRoomIDs(ctx)
	requireRoomOK(t, err)
	if len(ids) != 1 || ids[0] != "3" {
		t.Fatalf("异常场次未隔离 %+v", ids)
	}
	rooms, err := s.ListRooms(ctx, "")
	requireRoomOK(t, err)
	if rooms.Rooms[0].LastError == "" || rooms.Rooms[0].Joinable || rooms.Rooms[1].Joinable || !rooms.Rooms[2].Joinable {
		t.Fatal("故障未正确展示或影响其他房间")
	}
	if _, err := s.SwitchPlayerRoom(ctx, "新人", "2"); !errors.Is(err, ErrRoomNotJoinable) {
		t.Fatal("参与了历史重号场次")
	}
	if score, err := s.client.ZScore(ctx, s.bossDamageKey("shared"), "旧玩家").Result(); err != nil || score != 3 {
		t.Fatal("移除了旧场次账目")
	}
	replacement, err := s.ActivateBossInRoom(ctx, "2", boss)
	requireRoomOK(t, err)
	if replacement.ID == "shared" {
		t.Fatal("手工设置重复编号")
	}
	_, err = s.SwitchPlayerRoom(ctx, "新人", "2")
	requireRoomOK(t, err)
}

func TestRoomAdvanceRejectsExpiredOwnerAndPreservesLoot(t *testing.T) {
	ctx := t.Context()
	s, r, now := setupSessionStore(t)
	seedEquipmentDefinition(t, s, ctx, "next", "weapon", 22)
	requireRoomOK(t, s.SetBossTemplateLoot(ctx, "ice", []BossLootEntry{{ItemID: "next", DropRatePercent: 100}}))
	joinSession(t, s, "留下")
	old := settleSession(t, s)
	_, err := s.ChooseRoom(ctx, "留下", roomChoiceFor(t, s, "留下", "continue", "confirmed"))
	requireRoomOK(t, err)
	control := s.roomControlKey("1")
	requireRoomOK(t, s.client.HSet(ctx, control, "epoch", 3, "instance", "expired", "lease_until", 1).Err())
	s.SetRoomLifecycle(renewingRunner{roomTestRunner: r, epoch: 3})
	*now = now.Add(roomChoicePeriod)
	if err = s.TickRoomSessions(ctx); !errors.Is(err, ErrRoomGenerationConflict) {
		t.Fatalf("过期 owner 切换场次 %v", err)
	}
	still, err := s.currentBossForRoom(ctx, "1")
	requireRoomOK(t, err)
	if still.ID != old.ID || still.Status != bossStatusDefeated {
		t.Fatal("过期实例覆盖了旧场次")
	}
	requireRoomOK(t, s.client.HSet(ctx, control, "epoch", 4, "instance", "valid", "lease_until", time.Now().Add(time.Minute).UnixMilli()).Err())
	s.SetRoomLifecycle(renewingRunner{roomTestRunner: r, epoch: 4})
	requireRoomOK(t, s.TickRoomSessions(ctx))
	next, err := s.currentBossForRoom(ctx, "1")
	requireRoomOK(t, err)
	loot, err := s.loadBossLoot(ctx, next.ID)
	requireRoomOK(t, err)
	if next.ID == old.ID || next.TemplateID != "ice" || next.Status != bossStatusActive || len(loot) != 1 || loot[0].ItemID != "next" {
		t.Fatalf("推进不完整 %+v %+v", next, loot)
	}
	if err = s.commitRoomAdvance(ctx, "1", roomAdvance{generation: "1", window: old.ID, previous: old.ID, epoch: "3", instance: "expired"}, "old", nil, nil); !errors.Is(err, ErrRoomGenerationConflict) {
		t.Fatal("迟到的旧场次推进生效")
	}
}
