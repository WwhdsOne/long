package core

import (
	"errors"
	"fmt"
	"math"
	"reflect"
	"sync"
	"testing"

	"github.com/redis/go-redis/v9"
)

func pendingBoss(t *testing.T, s *Store) *Boss {
	t.Helper()
	ctx := t.Context()
	current, err := s.currentBossForRoom(ctx, "1")
	requireRoomOK(t, err)
	seedEquipmentDefinition(t, s, ctx, "blade", "weapon", 35)
	requireRoomOK(t, s.SetBossLoot(ctx, current.ID, []BossLootEntry{{ItemID: "blade", DropRatePercent: 100}}))
	for _, name := range []string{"已入账", "已退出", "未出力", "继续"} {
		joinSession(t, s, name)
	}
	if err = s.SetBossLoot(ctx, current.ID, nil); !errors.Is(err, ErrBattleLocked) {
		t.Fatalf("开战后修改掉落 %v", err)
	}
	pipe := s.client.TxPipeline()
	pipe.HSet(ctx, s.bossCurrentKeyForRoom("1"), "status", bossStatusDefeated, "current_hp", "0", "defeated_at", s.now().Unix(), "gold_on_kill", 80, "stone_on_kill", 30, "talent_points_on_kill", 3)
	pipe.ZAdd(ctx, s.bossDamageKey(current.ID), redis.Z{Score: 50, Member: "已入账"}, redis.Z{Score: 30, Member: "已退出"}, redis.Z{Score: 20, Member: "继续"})
	pipe.HSet(ctx, s.roomControlKey("1"), "phase", phaseIntermission, "window_id", current.ID, "started_at", s.now().UnixMilli(), "deadline_at", s.now().Add(roomChoicePeriod).UnixMilli())
	_, err = pipe.Exec(ctx)
	requireRoomOK(t, err)
	boss, err := s.currentBossForRoom(ctx, "1")
	requireRoomOK(t, err)
	return boss
}

func verifySettlement(t *testing.T, s *Store, boss *Boss, plan *bossSettlement) {
	t.Helper()
	ctx := t.Context()
	if plan.BossID != boss.ID || len(plan.Players) != 3 {
		t.Fatalf("计划无效 %+v", plan)
	}
	for _, player := range plan.Players {
		name := player.Nickname
		values, err := s.client.HMGet(ctx, s.resourceKey(name), "gold", "stones", "talent_points", "boss_kills").Result()
		requireRoomOK(t, err)
		if int64Value(values, 0) != player.Gold || int64Value(values, 1) != player.Stones || int64Value(values, 2) != 3 || int64Value(values, 3) != 1 {
			t.Fatalf("%s 重复或漏发 %+v，计划 %+v", name, values, player)
		}
		items, err := s.client.SMembers(ctx, s.playerInstancesKey(name)).Result()
		requireRoomOK(t, err)
		if len(items) != 1 || s.client.HGet(ctx, s.equipmentInstanceKey(items[0]), "item_id").Val() != "blade" {
			t.Fatalf("%s 掉落不符 %v", name, items)
		}
		for _, task := range plan.Tasks {
			state, err := s.client.HMGet(ctx, s.taskProgressKey(name, task.ID, task.Cycle), "progress", "status", "completed_at").Result()
			requireRoomOK(t, err)
			if int64Value(state, 0) != 1 || stringValue(state, 1) != string(TaskPlayerStatusCompletedUnclaimed) || int64Value(state, 2) != boss.DefeatedAt {
				t.Fatalf("%s 击杀任务进度错误 %+v", name, state)
			}
		}
	}
	if s.client.HGet(ctx, s.resourceKey("未出力"), "boss_kills").Val() != "" {
		t.Fatal("无贡献玩家获奖")
	}
	if total := s.client.Get(ctx, s.totalBossKillsKey()).Val(); total != "1" {
		t.Fatalf("全服击杀数 %q", total)
	}
}

func TestRoomSettlementMaxHPQualification(t *testing.T) {
	s, _, _ := setupSessionStore(t)
	ctx := t.Context()
	boss, err := s.currentBossForRoom(ctx, "1")
	requireRoomOK(t, err)
	boss.MaxHP = math.MaxInt64
	requireRoomOK(t, s.client.ZAdd(ctx, s.bossDamageKey(boss.ID),
		redis.Z{Score: 1, Member: "低伤害"},
		redis.Z{Score: math.MaxInt64 / 10, Member: "高伤害"}).Err())
	plan, err := s.buildBossSettlement(ctx, boss)
	requireRoomOK(t, err)
	if len(plan.Players) != 1 || plan.Players[0].Nickname != "高伤害" {
		t.Fatal("最大血量下百分之一奖励门槛溢出")
	}
}

func TestRoomSettlementPartialFailureAndRetry(t *testing.T) {
	s, r, now := setupSessionStore(t)
	s.taskDefinitionStore = &stubTaskDefinitionStore{items: []TaskDefinition{{TaskID: "kill", Status: TaskStatusActive, EventKind: TaskEventBossKill, WindowKind: TaskWindowLifetime, TargetValue: 1}}}
	ctx := t.Context()
	boss := pendingBoss(t, s)
	checkStatus := func(store *Store, state, failure string, known bool, granted int64) {
		t.Helper()
		list, err := store.ListRooms(ctx, "")
		requireRoomOK(t, err)
		status := list.Rooms[0].AdminSettlement
		if status == nil || status.BossID != boss.ID || status.State != state || status.Failure != failure ||
			status.CountsKnown != known || status.Granted != granted || known && status.Qualified != 3 {
			t.Fatalf("后台结算进度异常 %+v", status)
		}
	}
	checkStatus(s, "pending", "", false, 0)
	initial, err := s.buildBossSettlement(ctx, boss)
	requireRoomOK(t, err)
	if len(initial.Tasks) != 1 {
		t.Fatal("缺少击杀任务")
	}
	command := roomChoiceFor(t, s, "继续", "continue", "next")
	view, err := s.ChooseRoom(ctx, "继续", command)
	requireRoomOK(t, err)
	if !view.Session.SettlementPending {
		t.Fatal("尚未结算却显示已完成")
	}
	_, err = s.ChooseRoom(ctx, "已退出", roomChoiceFor(t, s, "已退出", "exit", "bye"))
	requireRoomOK(t, err)
	if err = s.SetRoomDesiredState(ctx, "1", false, "1", "cancel"); !errors.Is(err, ErrBattleLocked) {
		t.Fatalf("关房绕过待结算 %v", err)
	}
	// 制造第二人的错误键类型。应在写入该玩家金币之前识别，其他玩家可正常到账。
	requireRoomOK(t, s.client.Set(ctx, s.playerInstancesKey("已退出"), "错误类型", 0).Err())
	if err = s.TickRoomSessions(ctx); err == nil {
		t.Fatal("未识别错误类型")
	}
	checkStatus(s, "retrying", "grant", true, 2)
	if s.client.HGet(ctx, s.resourceKey("已退出"), "gold").Val() != "" || s.client.HGet(ctx, s.resourceKey("已入账"), "boss_kills").Val() != "1" {
		t.Fatal("错误类型导致部分写入或全员未发")
	}
	*now = now.Add(roomChoicePeriod)
	if err = s.TickRoomSessions(ctx); err == nil {
		t.Fatal("结算失败仍推进")
	}
	for _, name := range []string{"已入账", "已退出", "未出力"} {
		v, err := s.GetRoomSession(ctx, name)
		requireRoomOK(t, err)
		if v.Session != nil {
			t.Fatalf("超时未清退 %s", name)
		}
	}
	awaiting, err := s.GetRoomSession(ctx, "继续")
	requireRoomOK(t, err)
	if awaiting.Session.Phase != phaseAwaiting || awaiting.Session.DeadlineAt != now.UnixMilli() {
		t.Fatalf("未等待确认 %+v", awaiting.Session)
	}
	// 重启后修改当前模板和任务定义，已保存的计划不能重新生成。
	restarted := NewStore(s.client, s.namespace, StoreOptions{Room: s.roomConfig}, s.validator)
	restarted.now = s.now
	restarted.SetRoomLifecycle(r)
	_, err = restarted.OpenRoomIDs(ctx)
	requireRoomOK(t, err)
	requireRoomOK(t, s.client.Del(ctx, s.playerInstancesKey("已退出"), s.bossLootKey(boss.ID)).Err())
	saved, err := restarted.planBossSettlement(ctx, boss)
	requireRoomOK(t, err)
	if !reflect.DeepEqual(initial, saved) {
		t.Fatal("重启后重新生成了计划")
	}
	requireRoomOK(t, restarted.TickRoomSessions(ctx))
	verifySettlement(t, restarted, boss, saved)
	checkStatus(restarted, "granted", "", true, 3)
	v, err := restarted.GetRoomSession(ctx, "继续")
	requireRoomOK(t, err)
	if v.Session.Phase != phaseFighting || v.Session.BossID == boss.ID || v.Session.SessionID != command.SessionID || v.Session.SettlementPending {
		t.Fatalf("未正确进入下一场 %+v", v.Session)
	}
	// 旧的异步回调在新场次后抵达也不允许修改下一场。
	_, err = restarted.finalizeBossKill(ctx, boss)
	requireRoomOK(t, err)
	_ = restarted.settlementFailure(ctx, boss, saved, "grant", errors.New("延迟到达的旧场次错误"))
	checkStatus(restarted, "granted", "", true, 3)
	verifySettlement(t, restarted, boss, saved)
}

func TestRoomSettlementConcurrentReplay(t *testing.T) {
	s, r, now := setupSessionStore(t)
	ctx := t.Context()
	boss := pendingBoss(t, s)
	restarted := NewStore(s.client, s.namespace, StoreOptions{Room: s.roomConfig}, s.validator)
	restarted.now = s.now
	restarted.SetRoomLifecycle(r)
	_, err := restarted.OpenRoomIDs(ctx)
	requireRoomOK(t, err)
	a, err := s.buildBossSettlement(ctx, boss)
	requireRoomOK(t, err)
	b, err := restarted.buildBossSettlement(ctx, boss)
	requireRoomOK(t, err)
	if !reflect.DeepEqual(a, b) {
		t.Fatal("奖励种子未持久化")
	}
	var group sync.WaitGroup
	problems := make(chan error, 10)
	for i := range 10 {
		store := []*Store{s, restarted}[i%2]
		group.Go(func() {
			_, err := store.finalizeBossKill(ctx, boss)
			problems <- err
		})
	}
	group.Wait()
	close(problems)
	for err := range problems {
		requireRoomOK(t, err)
	}
	verifySettlement(t, s, boss, a)
	state, err := s.GetRoomSession(ctx, "继续")
	requireRoomOK(t, err)
	if state.Session.DeadlineAt != now.Add(roomChoicePeriod).UnixMilli() || state.Session.SettlementPending || state.Session.Phase != phaseIntermission {
		t.Fatalf("重复执行后窗口损坏 %+v", state.Session)
	}
}

func TestRoomSettlementOldLockAndBossReuse(t *testing.T) {
	s, _, _ := setupSessionStore(t)
	ctx := t.Context()
	boss := pendingBoss(t, s)
	requireRoomOK(t, s.client.Set(ctx, s.bossRewardLockKey(boss.ID), "1", 0).Err())
	if err := s.TickRoomSessions(ctx); err == nil {
		t.Fatal("历史锁不应被自动重发")
	}
	if s.client.Get(ctx, s.totalBossKillsKey()).Val() != "" {
		t.Fatal("历史奖励重复发放")
	}
	list, err := s.ListRooms(ctx, "")
	requireRoomOK(t, err)
	if status := list.Rooms[0].AdminSettlement; status == nil || status.State != "review" || status.Failure != "legacy_lock" || status.CountsKnown {
		t.Fatalf("历史奖励没有标记待人工核查 %+v", status)
	}
	other, err := s.ActivateBossInRoom(ctx, "2", BossUpsert{ID: boss.ID, Parts: boss.Parts})
	requireRoomOK(t, err)
	if other.ID == boss.ID || !validBossInstanceID(other.ID) {
		t.Fatal("跨房间复用 Boss 实例")
	}
}

func TestRoomSettlementLargeRosterAndDelayedCleanup(t *testing.T) {
	ctx := t.Context()
	s, _, now := setupSessionStore(t)
	boss := pendingBoss(t, s)
	pipe := s.client.Pipeline()
	const extra = 130
	for i := range extra {
		name := fmt.Sprintf("多人%d", i)
		sid := fmt.Sprintf("sid-%d", i)
		pipe.HSet(ctx, s.roomMembersKey("1"), name, sid)
		pipe.HSet(ctx, s.roomSessionKey(name), "id", sid, "generation", "1", "room_id", "1")
		pipe.ZAdd(ctx, s.bossDamageKey(boss.ID), redis.Z{Member: name, Score: 1})
		s.frozenStats.Store(sid, cachedRoomStats{nickname: name})
	}
	_, err := pipe.Exec(ctx)
	requireRoomOK(t, err)
	requireRoomOK(t, s.TickRoomSessions(ctx))
	if receipts := s.client.HLen(ctx, s.settlementKey(boss)).Val(); receipts != extra+3+1 {
		t.Fatalf("批处理入账数不对 %d", receipts)
	}
	_, err = s.ChooseRoom(ctx, "继续", roomChoiceFor(t, s, "继续", "continue", "retain"))
	requireRoomOK(t, err)
	*now = now.Add(roomChoicePeriod)
	requireRoomOK(t, s.TickRoomSessions(ctx))
	if count := s.client.HLen(ctx, s.roomMembersKey("1")).Val(); count != 1 {
		t.Fatalf("保留的成员数 %d", count)
	}
	for i := range extra {
		name := fmt.Sprintf("多人%d", i)
		if s.client.Exists(ctx, s.roomSessionKey(name)).Val() != 0 || s.client.HGet(ctx, s.resourceKey(name), "boss_kills").Val() != "1" {
			t.Fatalf("玩家 %s 批量处理不完整", name)
		}
		if _, exists := s.frozenStats.Load(fmt.Sprintf("sid-%d", i)); exists {
			t.Fatalf("玩家 %s 缓存未清理", name)
		}
	}
	if _, err = s.releaseMembers(ctx, "1", "1", boss.ID, ""); !errors.Is(err, ErrRoomGenerationConflict) {
		t.Fatalf("延迟清退仍可操作下一场的成员 %v", err)
	}
	view, err := s.GetRoomSession(ctx, "继续")
	requireRoomOK(t, err)
	if view.Session == nil || view.Session.BossID == boss.ID {
		t.Fatal("续场成员被延迟清退")
	}
}
