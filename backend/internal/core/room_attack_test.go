package core

import (
	"errors"
	"fmt"
	"os"
	"reflect"
	"testing"
	"time"

	"github.com/google/uuid"
	"github.com/redis/go-redis/v9"
	"long/internal/roomcontrol"
)

func attackID(now time.Time, boss, sid string) RoomClick {
	return RoomClick{RoomID: "1", BossID: boss, SessionID: sid, CommandID: fmt.Sprintf("%d.%s", now.UnixMilli(), uuid.NewString())}
}

func startCombatStore(t *testing.T) (*Store, *time.Time, *RoomSession) {
	t.Helper()
	path := os.Getenv("LONG_ROOM_TEST_BINARY")
	if path == "" {
		t.Skip("需要真实 LONG_ROOM_TEST_BINARY 房间程序")
	}
	ctx := t.Context()
	s, _, now := setupSessionStore(t)
	*now = time.Now().Add(-10 * time.Second)
	manager, err := roomcontrol.New(s.client, s.namespace, "", path)
	requireRoomOK(t, err)
	t.Cleanup(func() { _ = manager.Close() })
	s.SetRoomLifecycle(manager)
	requireRoomOK(t, manager.OpenRoom(ctx, "1"))
	return s, now, joinSession(t, s, "甲")
}

func TestRoomAttackWindowTaskAndReplay(t *testing.T) {
	ctx := t.Context()
	s, now, session := startCombatStore(t)
	joinSession(t, s, "乙")
	key := s.roomControlKey("1")
	daily := TaskDefinition{TaskID: "one", Title: "今日点击", TaskType: TaskTypeDaily, Status: TaskStatusActive, ConditionKind: TaskConditionDailyClicks, TargetValue: 2}
	s.taskDefinitionStore = &stubTaskDefinitionStore{items: []TaskDefinition{daily}}
	taskKey := s.taskProgressKey("甲", daily.TaskID, currentTaskCycleKey(daily, *now))
	slug := "boss-part:0-0"
	var final ClickResult
	var cmd RoomClick
	for i := int64(1); i <= 101; i++ {
		cmd = attackID(*now, session.BossID, session.SessionID)
		result, err := s.ClickRoomButton(ctx, slug, "甲", cmd)
		requireRoomOK(t, err)
		if result.UserStats.ClickCount != i || result.BossDamage <= 0 || result.Boss == nil || result.Boss.CurrentHP+result.MyBossDamage != 100 || result.Replayed {
			t.Fatalf("第%d击结果错误 %+v", i, result)
		}
		again, err := s.ClickRoomButton(ctx, slug, "甲", cmd)
		requireRoomOK(t, err)
		if !again.Replayed || again.BossDamage != result.BossDamage || again.MyBossDamage != result.MyBossDamage || again.UserStats.ClickCount != i ||
			!reflect.DeepEqual(result.PartStateDeltas, again.PartStateDeltas) || !reflect.DeepEqual(result.TalentCombatState, again.TalentCombatState) {
			t.Fatal("重放回执与首次不一致", again, result)
		}
		if _, err = s.ClickRoomButton(ctx, "boss-part:1-0", "甲", cmd); !errors.Is(err, ErrRoomCommandConflict) {
			t.Fatal("接受同编号不同目标", err)
		}
		tick := s.talentCombatStateKey("甲", session.BossID)
		if got := s.client.HGet(ctx, tick, "last_combo").Val(); got != fmt.Sprint(i) {
			t.Fatalf("连击应为%d 实际%s", i, got)
		}
		if result.BroadcastUserAll {
			final = result
			break
		}
		*now = now.Add(30 * time.Millisecond)
	}
	if final.Boss == nil || final.Boss.CurrentHP != 0 || final.Boss.Status != bossStatusDefeated {
		t.Fatal("没有击杀")
	}
	if s.client.HGet(ctx, key, "seq").Val() != fmt.Sprint(final.UserStats.ClickCount) || s.client.Get(ctx, s.totalVotesKey).Val() != fmt.Sprint(final.UserStats.ClickCount) {
		t.Fatal("去重失败")
	}
	if progress := s.client.HGet(ctx, taskKey, "progress").Val(); progress != fmt.Sprint(final.UserStats.ClickCount) || s.client.HGet(ctx, taskKey, "status").Val() != "completed_unclaimed" {
		t.Fatal("任务没有和点击同时提交", progress)
	}
	if s.client.Get(ctx, s.totalBossKillsKey()).Val() != "1" || s.client.HGet(ctx, s.resourceKey("甲"), "boss_kills").Val() != "1" {
		t.Fatal("击杀奖励未到账或重复到账")
	}
	view, err := s.GetRoomSession(ctx, "甲")
	requireRoomOK(t, err)
	if view.Session.SettlementPending || view.Session.StartedAt != now.UnixMilli() || view.Session.DeadlineAt != now.Add(30*time.Second).UnixMilli() {
		t.Fatal("场间窗口时间或结算错误", view.Session)
	}
	_, err = s.ChooseRoom(ctx, "甲", roomChoiceFor(t, s, "甲", "continue", "选一"))
	requireRoomOK(t, err)
	*now = now.Add(30 * time.Second)
	requireRoomOK(t, s.TickRoomSessions(ctx))
	a, err := s.GetRoomSession(ctx, "甲")
	requireRoomOK(t, err)
	b, err := s.GetRoomSession(ctx, "乙")
	requireRoomOK(t, err)
	if b.Session != nil || a.Session == nil || a.Session.BossID == session.BossID || a.Session.Phase != phaseFighting {
		t.Fatal("未按选择分流", a, b)
	}
	again, err := s.ClickRoomButton(ctx, slug, "甲", cmd)
	requireRoomOK(t, err)
	if !again.Replayed || s.client.Get(ctx, s.totalBossKillsKey()).Val() != "1" {
		t.Fatal("跨场重试重复执行")
	}
	*now = now.Add(31 * time.Second)
	if _, err = s.ClickRoomButton(ctx, slug, "甲", cmd); !errors.Is(err, ErrRoomCommandConflict) {
		t.Fatal("接受已过期的命令", err)
	}
}

func TestRoomAttackStaleLeaseOrCorruptKeyRejectsWholeCommand(t *testing.T) {
	s, now, session := startCombatStore(t)
	ctx := t.Context()
	cmd := attackID(*now, session.BossID, session.SessionID)
	attack := func() error { _, err := s.ClickRoomButton(ctx, "boss-part:0-0", "甲", cmd); return err }
	key := s.roomControlKey("1")
	requireRoomOK(t, s.client.HSet(ctx, key, "epoch", 2).Err())
	if e := attack(); !errors.Is(e, ErrRoomGenerationConflict) {
		t.Fatal("旧实例获准提交", e)
	}
	requireRoomOK(t, s.client.HSet(ctx, key, "epoch", 1).Err())
	requireRoomOK(t, s.client.Set(ctx, s.leaderboardKey, "非法类型", 0).Err())
	if e := attack(); e == nil {
		t.Fatal("应拒绝错误类型")
	}
	if hp := s.client.HGet(ctx, s.bossCurrentKeyForRoom("1"), "current_hp").Val(); hp != "100" || s.client.HGet(ctx, key, "seq").Val() != "" || s.client.Exists(ctx, s.totalVotesKey).Val() != 0 {
		t.Fatal("出现半次写入", hp)
	}
	requireRoomOK(t, s.client.Del(ctx, s.leaderboardKey).Err())
	requireRoomOK(t, attack())
	if s.client.Get(ctx, s.totalVotesKey).Val() != "1" {
		t.Fatal("回滚候选后未能重试")
	}
	if _, err := s.ClickButton(ctx, "boss-part:0-0", "路人", 999); !errors.Is(err, ErrBattleLocked) {
		t.Fatal("大厅可攻击", err)
	}
}

func TestRoomBleedCommitsOnceWithoutClick(t *testing.T) {
	s, now, session := startCombatStore(t)
	ctx := t.Context()
	state := NewTalentCombatState()
	ms := now.UnixMilli()
	state.Bleeds["0-0"] = TalentBleedState{StartedAtMs: ms - 1000, NextTickAtMs: ms, EndsAtMs: ms + 1000, DurationMs: 2000, TickIntervalMs: 1000, TotalTicks: 2, TotalDamage: 10}
	requireRoomOK(t, s.SaveTalentCombatState(ctx, "甲", session.BossID, state))
	requireRoomOK(t, s.client.ZAdd(ctx, s.namespace+"room:bleeds:1", redis.Z{Score: float64(ms), Member: "甲"}).Err())
	for _, want := range []int{1, 0, 1, 0} {
		changes, err := s.ProcessTalentBleedTicks(ctx)
		requireRoomOK(t, err)
		if len(changes) != want {
			t.Fatalf("到期伤害次数 %d 期望 %d", len(changes), want)
		}
		if want == 0 {
			*now = now.Add(time.Second)
		}
	}
	boss, err := s.currentBossForRoom(ctx, "1")
	requireRoomOK(t, err)
	if boss.CurrentHP != 90 || s.client.Exists(ctx, s.totalVotesKey).Val() != 0 || s.client.ZCard(ctx, s.namespace+"room:bleeds:1").Val() != 0 {
		t.Fatal("流血重复或错误记为手动点击", boss.CurrentHP)
	}
}

func TestCorruptCombatReceipt(t *testing.T) {
	a := battleCommit{digest: "same"}
	if _, err := a.replay("same|1|0|1|"); err == nil {
		t.Fatal("接受空回执")
	}
	if _, err := a.replay("same|1|0|1|" + string([]byte{0x08, 0x01})); err == nil {
		t.Fatal("接受无状态回执")
	}
}
