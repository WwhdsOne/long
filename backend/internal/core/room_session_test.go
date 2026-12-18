package core

import (
	"context"
	"errors"
	"fmt"
	"slices"
	"sync"
	"testing"
	"time"
)

type roomTestRunner struct {
	mu                  sync.Mutex
	rooms               map[string]bool
	failOpen, failClose bool
	opens, closes       int
}

func (r *roomTestRunner) Ready(_ context.Context, room string) bool {
	r.mu.Lock()
	defer r.mu.Unlock()
	return r.rooms[room]
}
func (r *roomTestRunner) OpenRoom(_ context.Context, room string) error {
	r.mu.Lock()
	defer r.mu.Unlock()
	r.opens++
	if r.failOpen {
		return errors.New("测试启动失败")
	}
	r.rooms[room] = true
	return nil
}
func (r *roomTestRunner) CloseRoom(_ context.Context, room string) error {
	r.mu.Lock()
	defer r.mu.Unlock()
	r.closes++
	if r.failClose {
		return errors.New("测试停止失败")
	}
	delete(r.rooms, room)
	return nil
}

func requireRoomOK(t *testing.T, err error) {
	t.Helper()
	if err != nil {
		t.Fatal(err)
	}
}

func setupSessionStore(t *testing.T) (*Store, *roomTestRunner, *time.Time) {
	t.Helper()
	ctx := t.Context()
	s, cleanup := newTestStoreWithRoomConfig(t, RoomConfig{Enabled: true, Count: 2, DefaultRoom: "1"})
	t.Cleanup(cleanup)
	now := time.UnixMilli(1788888888123)
	s.now = func() time.Time { return now }
	for _, id := range []string{"fire", "ice"} {
		requireRoomOK(t, s.SaveBossTemplate(ctx, BossTemplateUpsert{ID: id, Name: id, MaxHP: 100, Layout: []BossPart{{X: 0, Y: 0, MaxHP: 100, CurrentHP: 100, Type: PartTypeSoft, Alive: true}}}))
	}
	_, err := s.SetBossCycleQueueForRoom(ctx, "1", []string{"fire", "ice"})
	requireRoomOK(t, err)
	_, err = s.SetBossCycleEnabledForRoom(ctx, "1", true)
	requireRoomOK(t, err)
	runner := &roomTestRunner{rooms: map[string]bool{}}
	s.SetRoomLifecycle(runner)
	rooms, err := s.OpenRoomIDs(ctx)
	requireRoomOK(t, err)
	if !slices.Equal(rooms, []string{"1"}) {
		t.Fatalf("首次导入错误 %v", rooms)
	}
	requireRoomOK(t, runner.OpenRoom(ctx, "1"))
	return s, runner, &now
}
func joinSession(t *testing.T, s *Store, nickname string) *RoomSession {
	t.Helper()
	result, err := s.SwitchPlayerRoom(t.Context(), nickname, "1")
	requireRoomOK(t, err)
	if result.Session == nil || result.Session.SessionID == "" || result.Session.MembershipVersion == "" {
		t.Fatalf("缺少会话 %+v", result)
	}
	return result.Session
}
func settleSession(t *testing.T, s *Store) *Boss {
	t.Helper()
	ctx := t.Context()
	boss, err := s.currentBossForRoom(ctx, "1")
	requireRoomOK(t, err)
	boss.Status = bossStatusDefeated
	boss.CurrentHP = 0
	boss.DefeatedAt = s.now().Unix()
	pipe := s.client.TxPipeline()
	pipe.HSet(ctx, s.bossCurrentKeyForRoom("1"), "status", boss.Status, "current_hp", 0, "defeated_at", boss.DefeatedAt)
	s.MarkRoomSettled(ctx, pipe, boss)
	_, err = pipe.Exec(ctx)
	requireRoomOK(t, err)
	return boss
}
func roomChoiceFor(t *testing.T, s *Store, nickname, name, id string) RoomChoice {
	t.Helper()
	view, err := s.GetRoomSession(t.Context(), nickname)
	requireRoomOK(t, err)
	session := view.Session
	if session == nil || session.WindowID == "" || session.Phase != phaseIntermission {
		t.Fatalf("没有场间窗口 %+v", session)
	}
	return RoomChoice{SessionID: session.SessionID, MembershipVersion: session.MembershipVersion, WindowID: session.WindowID, Choice: name, CommandID: id}
}

func TestRoomSessionDirectoryGenerationAndRestart(t *testing.T) {
	ctx := t.Context()
	s, r, _ := setupSessionStore(t)
	id, err := s.CreateRoom(ctx, "新房", "create")
	requireRoomOK(t, err)
	if id != "3" {
		t.Fatal(id)
	}
	duplicate, err := s.CreateRoom(ctx, "新房", "create")
	requireRoomOK(t, err)
	if duplicate != id || s.roomCount() != 3 {
		t.Fatal("重复创建")
	}
	if _, err = s.CreateRoom(ctx, "其他", "create"); !errors.Is(err, ErrRoomCommandConflict) {
		t.Fatalf("不同请求复用了 ID %v", err)
	}
	_, err = s.ActivateBossInRoom(ctx, id, BossUpsert{ID: "b3", Parts: []BossPart{{X: 0, Y: 0, Type: PartTypeSoft, MaxHP: 50, CurrentHP: 50, Alive: true}}})
	requireRoomOK(t, err)
	if _, err = s.SwitchPlayerRoom(ctx, "阿明", id); !errors.Is(err, ErrRoomNotJoinable) {
		t.Fatalf("无视关闭意图 %v", err)
	}
	r.failOpen = true
	if err = s.SetRoomDesiredState(ctx, id, true, "1", "open"); !errors.Is(err, ErrRoomStartFailed) {
		t.Fatal(err)
	}
	list, err := s.ListRooms(ctx, "")
	requireRoomOK(t, err)
	status := list.Rooms[2]
	if status.Generation != "2" || status.State != "failed" || status.LastError == "" {
		t.Fatalf("启动失败状态不对 %+v", status)
	}
	r.failOpen = false
	requireRoomOK(t, s.SetRoomDesiredState(ctx, id, true, "2", "retry-open"))
	requireRoomOK(t, s.SetRoomDesiredState(ctx, id, true, "2", "retry-open"))
	if r.opens != 3 {
		t.Fatalf("重复启动 %d", r.opens)
	}
	if err = s.SetRoomDesiredState(ctx, id, false, "1", "stale-close"); !errors.Is(err, ErrRoomGenerationConflict) {
		t.Fatalf("旧代次关闭 %v", err)
	}
	if err = s.SetRoomDesiredState(ctx, id, false, "2", "retry-open"); !errors.Is(err, ErrRoomCommandConflict) {
		t.Fatalf("命令复用 %v", err)
	}
	result, err := s.SwitchPlayerRoom(ctx, "阿明", id)
	requireRoomOK(t, err)
	if result.CurrentRoomID != id {
		t.Fatal(result)
	}
	r.failClose = true
	if err = s.SetRoomDesiredState(ctx, id, false, "2", "close"); err == nil {
		t.Fatal("关闭失败虚报成功")
	}
	if _, err = s.ValidateRoomAttack(ctx, "阿明", id, "b3"); err == nil {
		t.Fatal("排空中允许攻击")
	}
	if err = s.ResetTalents(ctx, "阿明"); !errors.Is(err, ErrBattleLocked) {
		t.Fatalf("清退前被解除战斗锁 %v", err)
	}
	r.failClose = false
	after := NewStore(s.client, s.namespace, StoreOptions{Room: RoomConfig{Count: 1}}, s.validator)
	after.SetRoomLifecycle(r)
	active, err := after.OpenRoomIDs(ctx)
	requireRoomOK(t, err)
	if after.roomCount() != 3 || !slices.Equal(active, []string{"1"}) {
		t.Fatalf("导入覆盖目录 %v", active)
	}
	if r.closes != 1 {
		t.Fatal("读取目录时意外执行关房")
	}
	requireRoomOK(t, after.TickRoomSessions(ctx))
	waitClose(t, after, id)
	name, err := after.GetRoomDisplayName(ctx, id)
	requireRoomOK(t, err)
	if name != "新房" {
		t.Fatal(name)
	}
	view, err := after.GetRoomSession(ctx, "阿明")
	requireRoomOK(t, err)
	if view.Session != nil || view.CurrentRoomID != hallRoomID {
		t.Fatal("清退后会话仍有效")
	}
	requireRoomOK(t, after.ResetTalents(ctx, "阿明"))
}

func waitClose(t *testing.T, s *Store, room string) {
	t.Helper()
	deadline := time.Now().Add(3 * time.Second)
	for {
		if _, working := s.roomRegistry.closing.Load(room); !working {
			return
		}
		if time.Now().After(deadline) {
			t.Fatal("等待关闭超时")
		}
		requireRoomOK(t, s.TickRoomSessions(t.Context()))
		time.Sleep(time.Millisecond)
	}
}

func TestRoomSessionExitCooldown(t *testing.T) {
	s, _, now := setupSessionStore(t)
	s.roomConfig.SwitchCooldown = 30 * time.Second
	ctx := t.Context()
	// 上一版在入房时写入的五分钟冷却不能阻止新版本入房。
	requireRoomOK(t, s.client.Set(ctx, s.namespace+"player:room:cd:手动", now.Unix()+300, 5*time.Minute).Err())
	joinSession(t, s, "手动")
	joinSession(t, s, "到期")
	joinSession(t, s, "继续")
	check := func(name string, want int64) {
		t.Helper()
		list, err := s.ListRooms(ctx, name)
		requireRoomOK(t, err)
		broadcast, err := s.GetBroadcastRoomLists(ctx, []string{name})
		requireRoomOK(t, err)
		if list.SwitchCooldownRemainingSeconds != want || broadcast[name].Directory.SwitchCooldownRemainingSeconds != want {
			t.Fatalf("%s 的目录和广播冷却应为 %d 秒，实际为 %d 和 %d", name, want,
				list.SwitchCooldownRemainingSeconds, broadcast[name].Directory.SwitchCooldownRemainingSeconds)
		}
	}
	check("到期", 0)
	*now = now.Add(10 * time.Minute)
	settleSession(t, s)
	_, err := s.ChooseRoom(ctx, "继续", roomChoiceFor(t, s, "继续", "continue", "next"))
	requireRoomOK(t, err)
	*now = now.Add(10 * time.Second)
	exit := roomChoiceFor(t, s, "手动", "exit", "leave")
	_, err = s.ChooseRoom(ctx, "手动", exit)
	requireRoomOK(t, err)
	check("手动", 30)
	if _, err = s.SwitchPlayerRoom(ctx, "手动", "1"); !errors.Is(err, ErrRoomSwitchCooldown) {
		t.Fatalf("主动退出后应拒绝立即重进，得到 %v", err)
	}
	*now = now.Add(20 * time.Second)
	requireRoomOK(t, s.TickRoomSessions(ctx))
	check("到期", 0)
	check("继续", 0)
	joinSession(t, s, "到期")
	_, err = s.ChooseRoom(ctx, "手动", exit)
	requireRoomOK(t, err)
	check("手动", 10)
	*now = now.Add(10*time.Second - time.Millisecond)
	check("手动", 1)
	if _, err = s.SwitchPlayerRoom(ctx, "手动", "1"); !errors.Is(err, ErrRoomSwitchCooldown) {
		t.Fatalf("冷却结束前 1 毫秒应拒绝入房，得到 %v", err)
	}
	*now = now.Add(time.Millisecond)
	check("手动", 0)
	joinSession(t, s, "手动")
}

func TestRoomSessionChoiceDuringBlockedSettlement(t *testing.T) {
	s, _, _ := setupSessionStore(t)
	ctx := t.Context()
	pendingBoss(t, s)
	next := roomChoiceFor(t, s, "继续", "continue", "next")
	exit := roomChoiceFor(t, s, "已退出", "exit", "exit")
	// 模拟发奖持有房间锁等待任务存储恢复。两种选择都必须能在当前窗口内落盘。
	defer s.lockRoom("1")()
	done := make(chan error, 1)
	go func() {
		if _, err := s.ChooseRoom(ctx, "继续", next); err != nil {
			done <- err
			return
		}
		_, err := s.ChooseRoom(ctx, "已退出", exit)
		done <- err
	}()
	select {
	case err := <-done:
		requireRoomOK(t, err)
	case <-time.After(2 * time.Second):
		t.Fatal("结算阻塞了场间选择")
	}
	kept, err := s.GetRoomSession(ctx, "继续")
	requireRoomOK(t, err)
	left, err := s.GetRoomSession(ctx, "已退出")
	requireRoomOK(t, err)
	if kept.Session == nil || !kept.Session.SettlementPending || kept.Session.Choice != "continue" || left.Session != nil {
		t.Fatal("发奖完成前的场间选择未持久化")
	}
}

func TestRoomSessionChoiceDelayedUntilAfterDeadline(t *testing.T) {
	s, _, now := setupSessionStore(t)
	ctx := t.Context()
	*now = time.Now().Add(-31 * time.Second)
	joinSession(t, s, "迟到")
	settleSession(t, s)
	requireRoomOK(t, s.client.HSet(ctx, s.roomControlKey("1"), "epoch", 1).Err())
	choice := roomChoiceFor(t, s, "迟到", "continue", "delayed")
	if _, err := s.ChooseRoom(ctx, "迟到", choice); !errors.Is(err, ErrRoomWindowClosed) {
		t.Fatalf("提交已过期但请求时间更早的选择获得受理 %v", err)
	}
}

func TestRoomSessionChoiceExpiryAndFrozenRecovery(t *testing.T) {
	s, r, now := setupSessionStore(t)
	ctx := t.Context()
	requireRoomOK(t, s.client.Set(ctx, s.playerRoomKey("旧玩家"), "1", 0).Err())
	room, err := s.ResolvePlayerRoom(ctx, "旧玩家")
	requireRoomOK(t, err)
	if room != hallRoomID {
		t.Fatal("旧客户端绕过入房")
	}
	if _, err = s.ValidateRoomAttack(ctx, "旧玩家", "1", "fire-1"); err == nil {
		t.Fatal("大厅攻击通过")
	}
	first := joinSession(t, s, "阿明")
	joinSession(t, s, "离线")
	joinSession(t, s, "撤回")
	*now = now.Add(96 * time.Hour)
	requireRoomOK(t, s.TickRoomSessions(ctx))
	if again := joinSession(t, s, "离线"); again.Phase != phaseFighting {
		t.Fatalf("战斗中被清退 %+v", again)
	}
	for _, room := range []string{"hall", "2"} {
		if _, err := s.SwitchPlayerRoom(ctx, "阿明", room); !errors.Is(err, ErrBattleLocked) {
			t.Fatalf("战斗中离开 %s %v", room, err)
		}
	}
	sid, err := s.ValidateRoomAttack(ctx, "阿明", "1", first.BossID)
	requireRoomOK(t, err)
	if first.SessionID != sid {
		t.Fatal("攻击会话不一致")
	}
	if _, err = s.ValidateRoomAttack(ctx, "阿明", "1", "其他"); err == nil {
		t.Fatal("跨 Boss 攻击")
	}
	if err = s.DeactivateBossInRoom(ctx, "1"); !errors.Is(err, ErrBattleLocked) {
		t.Fatalf("管理员替换战斗场次 %v", err)
	}
	before, _, err := s.FrozenStats(ctx, "阿明", sid)
	requireRoomOK(t, err)
	boss := settleSession(t, s)
	command := roomChoiceFor(t, s, "阿明", "continue", "c1")
	if _, err = s.ValidateRoomAttack(ctx, "阿明", "1", first.BossID); err == nil {
		t.Fatal("场间仍可攻击")
	}
	if _, err = s.ChooseRoom(ctx, "撤回", command); !errors.Is(err, ErrRoomWindowClosed) {
		t.Fatalf("他人能冒领会话 %v", err)
	}
	accepted, err := s.ChooseRoom(ctx, "阿明", command)
	requireRoomOK(t, err)
	if accepted.Session.Choice != "continue" || accepted.Session.DeadlineAt-accepted.ServerTime != 30000 {
		t.Fatalf("选择或期限错误 %+v", accepted.Session)
	}
	_, err = s.ChooseRoom(ctx, "阿明", command)
	requireRoomOK(t, err)
	changed := command
	changed.Choice = "exit"
	if _, err = s.ChooseRoom(ctx, "阿明", changed); !errors.Is(err, ErrRoomCommandConflict) {
		t.Fatalf("重复命令篡改 %v", err)
	}
	_, err = s.ChooseRoom(ctx, "撤回", roomChoiceFor(t, s, "撤回", "continue", "c2"))
	requireRoomOK(t, err)
	exit := roomChoiceFor(t, s, "撤回", "exit", "e2")
	for range 2 {
		view, err := s.ChooseRoom(ctx, "撤回", exit)
		requireRoomOK(t, err)
		if view.Session != nil || view.CurrentRoomID != hallRoomID {
			t.Fatalf("退出失败 %+v", view)
		}
	}
	*now = now.Add(25 * time.Second)
	restarted := NewStore(s.client, s.namespace, StoreOptions{Room: s.roomConfig}, s.validator)
	restarted.now = s.now
	restarted.SetRoomLifecycle(r)
	_, err = restarted.OpenRoomIDs(ctx)
	requireRoomOK(t, err)
	requireRoomOK(t, restarted.BeginRoomIntermission(ctx, boss))
	after, _, err := restarted.FrozenStats(ctx, "阿明", sid)
	requireRoomOK(t, err)
	if after != before {
		t.Fatal("重启后属性变化")
	}
	late := joinSession(t, restarted, "中途加入")
	if late.WindowID != command.WindowID || late.Choice != "" || late.DeadlineAt-now.UnixMilli() != 5000 {
		t.Fatalf("重连后延长窗口 %+v", late)
	}
	expired := roomChoiceFor(t, restarted, "离线", "continue", "late")
	*now = now.Add(5 * time.Second)
	if _, err = restarted.ChooseRoom(ctx, "离线", expired); !errors.Is(err, ErrRoomWindowClosed) {
		t.Fatalf("截止后续期 %v", err)
	}
	var changedRooms []StateChange
	requireRoomOK(t, restarted.TickRoomSessions(ctx, func(change StateChange) { changedRooms = append(changedRooms, change) }))
	if len(changedRooms) < 1 {
		t.Fatal("未发布变更")
	}
	for _, name := range []string{"离线", "中途加入", "撤回"} {
		view, err := restarted.GetRoomSession(ctx, name)
		requireRoomOK(t, err)
		if view.CurrentRoomID != hallRoomID || view.Session != nil {
			t.Fatalf("未按时清退 %+v", view)
		}
	}
	survivor := joinSession(t, restarted, "阿明")
	if survivor.SessionID != sid || survivor.BossID == first.BossID || survivor.Choice != "" || survivor.Phase != phaseFighting {
		t.Fatalf("续场错误 %+v", survivor)
	}
	requireRoomOK(t, restarted.TickRoomSessions(ctx))
	again := joinSession(t, restarted, "阿明")
	if again.BossID != survivor.BossID {
		t.Fatal("重复推进下一场")
	}
	settleSession(t, restarted)
	changed.CommandID = "stale-window"
	if _, err = restarted.ChooseRoom(ctx, "阿明", changed); !errors.Is(err, ErrRoomWindowClosed) {
		t.Fatalf("旧窗口复活 %v", err)
	}
	*now = now.Add(31 * time.Second)
	requireRoomOK(t, restarted.TickRoomSessions(ctx))
	list, err := restarted.ListRooms(ctx, "")
	requireRoomOK(t, err)
	status := list.Rooms[0]
	if status.Phase != phaseIdle || status.MemberCount != 0 || !r.Ready(ctx, "1") {
		t.Fatalf("未进入空闲 %+v", status)
	}
	sleeping, err := restarted.currentBossForRoom(ctx, "1")
	requireRoomOK(t, err)
	if sleeping.ID != survivor.BossID {
		t.Fatal("房间无人仍推进 Boss")
	}
	if fresh := joinSession(t, restarted, "新人"); fresh.BossID == sleeping.ID {
		t.Fatal("空闲后未开启新场")
	}
}

func TestRoomSessionBattleConfigAndClaimBarrier(t *testing.T) {
	s, _, _ := setupSessionStore(t)
	ctx := t.Context()
	const name = "小白"
	seedEquipmentDefinition(t, s, ctx, "blade", "weapon", 35)
	weapon := seedOwnedInstance(t, s, ctx, name, "blade")
	extra := seedOwnedInstance(t, s, ctx, name, "blade")
	requireRoomOK(t, s.client.HSet(ctx, s.resourceKey(name), "gold", 1000000, "stones", 1000000, "inscription_stones", 5, "talent_points", 9999).Err())
	_, err := s.EquipItem(ctx, name, weapon)
	requireRoomOK(t, err)
	s.taskDefinitionStore = &stubTaskDefinitionStore{items: []TaskDefinition{{TaskID: "weekly", Title: "点击", Status: TaskStatusActive, EventKind: TaskEventClick, WindowKind: TaskWindowLifetime, TargetValue: 1, Rewards: TaskRewards{Gold: 50}}}}
	session := joinSession(t, s, name)
	requireRoomOK(t, s.recordTaskEvent(ctx, name, TaskEventClick, 1))
	_, err = s.ClaimTaskReward(ctx, name, "weekly")
	if !errors.Is(err, ErrBattleLocked) {
		t.Fatalf("战斗中领奖 %v", err)
	}
	if err = s.ResetTalents(ctx, name); !errors.Is(err, ErrBattleLocked) {
		t.Fatalf("战斗中重置天赋 %v", err)
	}
	if err = s.UpgradeTalent(ctx, name, TalentOverflowSinkID, 1); !errors.Is(err, ErrBattleLocked) {
		t.Fatalf("战斗中升级天赋 %v", err)
	}
	for _, action := range []func(context.Context, string, string) (State, error){s.EquipItem, s.UnequipItem, s.EnhanceItem, s.InscribeItem} {
		if _, err = action(ctx, name, weapon); !errors.Is(err, ErrBattleLocked) {
			t.Fatalf("战斗中修改配置 %v", err)
		}
	}
	if _, err = s.SalvageItem(ctx, name, weapon); !errors.Is(err, ErrBattleLocked) {
		t.Fatalf("战斗中分解已装备物品 %v", err)
	}
	_, err = s.SalvageItem(ctx, name, extra)
	requireRoomOK(t, err)
	frozen, _, err := s.FrozenStats(ctx, name, session.SessionID)
	requireRoomOK(t, err)
	if frozen.AttackPower <= 5 {
		t.Fatalf("未冻结装备 %+v", frozen)
	}
	if _, _, err = s.FrozenStats(ctx, "他人", session.SessionID); !errors.Is(err, ErrBattleLocked) {
		t.Fatal("跨玩家读取")
	}
	requireRoomOK(t, s.SetRoomDesiredState(ctx, "1", false, "1", "stop"))
	if _, _, err = s.FrozenStats(ctx, name, session.SessionID); !errors.Is(err, ErrBattleLocked) {
		t.Fatal("已关闭的会话继续有效")
	}
	_, err = s.UnequipItem(ctx, name, weapon)
	requireRoomOK(t, err)
	_, err = s.ClaimTaskReward(ctx, name, "weekly")
	requireRoomOK(t, err)
}

func TestRoomSessionJoinWriterRace(t *testing.T) {
	s, _, _ := setupSessionStore(t)
	ctx := t.Context()
	seedEquipmentDefinition(t, s, ctx, "sword", "weapon", 10)
	for i := 0; i < 12; i++ {
		name := fmt.Sprintf("玩家%d", i)
		id := seedOwnedInstance(t, s, ctx, name, "sword")
		start := make(chan struct{})
		result := make(chan error, 1)
		go func() { <-start; _, err := s.EquipItem(ctx, name, id); result <- err }()
		close(start)
		join, joinErr := s.SwitchPlayerRoom(ctx, name, "1")
		equipErr := <-result
		if equipErr != nil && !errors.Is(equipErr, ErrBattleLocked) {
			t.Fatal(equipErr)
		}
		requireRoomOK(t, joinErr)
		stats, _, err := s.FrozenStats(ctx, name, join.Session.SessionID)
		requireRoomOK(t, err)
		if (equipErr == nil) != (stats.AttackPower > 5) {
			t.Fatalf("入房快照与换装结果不一致 %v %+v", equipErr, stats)
		}
	}
}

type renewingRunner struct {
	*roomTestRunner
	epoch uint64
}

func (r renewingRunner) RoomEpoch(context.Context, string) uint64 { return r.epoch }

func TestRoomSessionRenewDoesNotConflictWithJoinOrClose(t *testing.T) {
	s, r, _ := setupSessionStore(t)
	ctx := t.Context()
	s.SetRoomLifecycle(renewingRunner{roomTestRunner: r, epoch: 3})
	control := s.roomControlKey("1")
	requireRoomOK(t, s.client.HSet(ctx, control, "epoch", 3, "instance", "new", "lease_until", time.Now().Add(time.Minute).UnixMilli()).Err())
	stop, cancel := context.WithCancel(ctx)
	done := make(chan struct{})
	go func() {
		defer close(done)
		for stop.Err() == nil {
			if err := s.client.HSet(stop, control, "lease_until", time.Now().Add(time.Minute).UnixMilli()).Err(); err != nil {
				return
			}
		}
	}()
	defer func() { cancel(); <-done }()
	for i := range 24 {
		name := fmt.Sprintf("续租%d", i)
		first := joinSession(t, s, name)
		if again := joinSession(t, s, name); again.SessionID != first.SessionID {
			t.Fatal("续租造成重复入房")
		}
	}
	requireRoomOK(t, s.SetRoomDesiredState(ctx, "1", false, "1", "close-during-renew"))
	if s.client.HLen(ctx, s.roomMembersKey("1")).Val() != 0 {
		t.Fatal("续租时关房未清退")
	}
}

func TestRoomSessionStaleOwnerAndExpiredLeaseRejectJoin(t *testing.T) {
	s, r, _ := setupSessionStore(t)
	ctx := t.Context()
	control := s.roomControlKey("1")
	s.SetRoomLifecycle(renewingRunner{roomTestRunner: r, epoch: 3})
	for _, caseData := range []struct {
		epoch int
		until int64
	}{{4, time.Now().Add(time.Minute).UnixMilli()}, {3, 1}} {
		requireRoomOK(t, s.client.HSet(ctx, control, "epoch", caseData.epoch, "instance", "owner", "lease_until", caseData.until).Err())
		if _, err := s.SwitchPlayerRoom(ctx, "拒绝", "1"); !errors.Is(err, ErrRoomNotJoinable) {
			t.Fatalf("过期租约仍然入房 %v", err)
		}
		if s.client.Exists(ctx, s.roomSessionKey("拒绝")).Val() != 0 {
			t.Fatal("准入失败仍持锁")
		}
	}
}
