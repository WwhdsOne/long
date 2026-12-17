package core

import (
	"fmt"
	"testing"
	"time"

	"github.com/redis/go-redis/v9"
)

func TestRoomCleanupAfterSettledWindow(t *testing.T) {
	for _, tc := range []struct {
		name          string
		history, keep bool
	}{
		{"同步归档后续场", true, true}, {"同步归档后空闲再入房", true, false}, {"纯Redis史料", false, true},
	} {
		t.Run(tc.name, func(t *testing.T) {
			s, _, now := setupSessionStore(t)
			ctx := t.Context()
			history := &failingRoomHistory{writes: 1}
			if tc.history {
				s.bossHistoryStore = history
			}
			boss := pendingBoss(t, s)
			if tc.keep {
				_, err := s.ChooseRoom(ctx, "继续", roomChoiceFor(t, s, "继续", "continue", "继续下一场"))
				requireRoomOK(t, err)
			}
			pipe := s.client.Pipeline()
			stale := []string{s.talentCombatStateIndexKey(boss.ID), s.namespace + "room:bleeds:1"}
			for i := range 100 {
				name := fmt.Sprintf("测试%d", i)
				pipe.SAdd(ctx, stale[0], name)
				pipe.HSet(ctx, s.talentCombatStateKey(name, boss.ID), "state", "旧状态")
				pipe.RPush(ctx, s.talentEventQueueKey(name, boss.ID), "流血")
				stale = append(stale, s.talentCombatStateKey(name, boss.ID), s.talentEventQueueKey(name, boss.ID))
			}
			pipe.ZAdd(ctx, stale[1], redis.Z{Member: "测试0", Score: 1})
			pipe.SAdd(ctx, stale[0], "名字:有冒号")
			other := s.talentCombatStateKey("名字:有冒号", boss.ID)
			pipe.HSet(ctx, other, "state", "可能与别的实例重名")
			own := s.talentCombatStateKey("测试0", "其它实例")
			pipe.HSet(ctx, own, "state", "另一个Boss")
			otherRoom := s.namespace + "room:bleeds:2"
			pipe.ZAdd(ctx, otherRoom, redis.Z{Member: "测试0", Score: 1})
			template := s.bossTemplateLootKey("ice")
			pipe.ZAdd(ctx, template, redis.Z{Member: "blade", Score: 100})
			_, err := pipe.Exec(ctx)
			requireRoomOK(t, err)
			requireRoomOK(t, s.TickRoomSessions(ctx))
			if s.client.Exists(ctx, stale...).Val() != int64(len(stale)) {
				t.Fatal("窗口尚未结束就清理了旧状态")
			}
			*now = now.Add(roomChoicePeriod)
			requireRoomOK(t, s.TickRoomSessions(ctx))
			if n := s.client.Exists(ctx, stale...).Val(); n != 0 {
				t.Fatalf("已结束场次残留 %d 个旧键", n)
			}
			if !tc.keep {
				if s.client.Exists(ctx, s.bossLootKey(boss.ID)).Val() != 1 {
					t.Fatal("空闲房间当前掉落被移除")
				}
				joinSession(t, s, "新人")
			}
			if got := s.client.Exists(ctx, s.bossLootKey(boss.ID)).Val(); (got == 0) != tc.history {
				t.Fatalf("旧掉落清理错误 归档=%v 剩余=%d", tc.history, got)
			}
			current, err := s.currentBossForRoom(ctx, "1")
			requireRoomOK(t, err)
			if current == nil || current.ID == boss.ID {
				t.Fatal("未进入新场次")
			}
			keep := []string{s.bossLootKey(current.ID), other, own, otherRoom, template, s.bossRewardLockKey(boss.ID), s.bossDamageKey(boss.ID), s.settlementKey(boss), s.resourceKey("继续")}
			if got := s.client.Exists(ctx, keep...).Val(); got != int64(len(keep)) {
				t.Fatalf("清理误伤其它数据，剩余 %d/%d", got, len(keep))
			}
			if tc.history && (history.entry.ID != boss.ID || len(history.entry.Loot) != 1) {
				t.Fatal("掉落未同步归档")
			}
		})
	}
}

func TestRoomCleanupPreservesUnconfirmedAndAmbiguousKeys(t *testing.T) {
	for _, scenario := range []string{"未完成归档", "旧奖励锁", "归属不同", "历史编号含冒号", "过期租约"} {
		t.Run(scenario, func(t *testing.T) {
			s, runner, now := setupSessionStore(t)
			ctx := t.Context()
			archive := &failingRoomHistory{writes: 1}
			s.bossHistoryStore = archive
			if scenario == "历史编号含冒号" {
				// 旧实例仍允许战斗，但掉落键和模板键完全相同，无法自动判定归属。
				requireRoomOK(t, s.client.HSet(ctx, s.bossCurrentKeyForRoom("1"), "id", "pool:ice").Err())
				requireRoomOK(t, s.client.HSet(ctx, s.bossInstanceDirectory(), "pool:ice", "1").Err())
			}
			boss := pendingBoss(t, s)
			requireRoomOK(t, s.SaveTalentCombatState(ctx, "继续", boss.ID, NewTalentCombatState()))
			queue := s.namespace + "room:bleeds:1"
			requireRoomOK(t, s.client.ZAdd(ctx, queue, redis.Z{Member: "继续", Score: 1}).Err())
			_, err := s.ChooseRoom(ctx, "继续", roomChoiceFor(t, s, "继续", "continue", "选择"))
			requireRoomOK(t, err)
			if scenario != "未完成归档" {
				requireRoomOK(t, s.TickRoomSessions(ctx))
			}
			switch scenario {
			case "未完成归档":
				archive.writes = 0
			case "旧奖励锁":
				requireRoomOK(t, s.client.Set(ctx, s.bossRewardLockKey(boss.ID), "1", 0).Err())
			case "归属不同":
				requireRoomOK(t, s.client.HSet(ctx, s.bossInstanceDirectory(), boss.ID, "2").Err())
			case "过期租约":
				requireRoomOK(t, s.client.HSet(ctx, s.roomControlKey("1"), "epoch", 1, "instance", "expired", "lease_until", 1).Err())
				s.SetRoomLifecycle(renewingRunner{roomTestRunner: runner, epoch: 1})
			}
			*now = now.Add(roomChoicePeriod)
			err = s.TickRoomSessions(ctx)
			if scenario == "未完成归档" || scenario == "过期租约" {
				if err == nil {
					t.Fatal("应拒绝推进未确认的场次")
				}
			} else {
				requireRoomOK(t, err)
			}
			if s.client.Exists(ctx, s.talentCombatStateIndexKey(boss.ID), s.talentCombatStateKey("继续", boss.ID), queue, s.bossLootKey(boss.ID)).Val() != 4 {
				t.Fatal("未确认归属前清理了旧实例")
			}
		})
	}
}

func TestRoomCleanupNewInstanceProtectsTemplate(t *testing.T) {
	s, _, _ := setupSessionStore(t)
	ctx := t.Context()
	template := s.bossTemplateLootKey("ice")
	requireRoomOK(t, s.client.ZAdd(ctx, template, redis.Z{Member: "blade", Score: 100}).Err())
	for _, id := range []string{"pool:ice", "history:old", "pool", "history", "test:boss"} {
		boss, err := s.ActivateBossInRoom(ctx, "2", BossUpsert{ID: id, Parts: []BossPart{{Type: PartTypeSoft, MaxHP: 10, CurrentHP: 10, Alive: true}}})
		requireRoomOK(t, err)
		if boss.ID == id || s.client.ZScore(ctx, template, "blade").Val() != 100 {
			t.Fatalf("实例 %s 覆盖模板或可能与旧键冲突", id)
		}
	}
}

func TestRoomCleanupRedis(t *testing.T) {
	db, _ := roomLoadDB(t)
	s, _ := prepareRoomLoad(t, db, 1)
	startRoomLoadManager(t, s)
	ctx := t.Context()
	now := time.Now()
	s.now = func() time.Time { return now }
	s.bossHistoryStore = &failingRoomHistory{writes: 1}
	boss := pendingBoss(t, s)
	_, err := s.ChooseRoom(ctx, "继续", roomChoiceFor(t, s, "继续", "continue", "续场"))
	requireRoomOK(t, err)
	requireRoomOK(t, s.TickRoomSessions(ctx))
	const players = 1024
	pipe := db.Pipeline()
	index, queue := s.talentCombatStateIndexKey(boss.ID), s.namespace+"room:bleeds:1"
	keys := []string{index, queue, s.bossLootKey(boss.ID)}
	for i := range players {
		name := fmt.Sprintf("压测%d", i)
		state, events := s.talentCombatStateKey(name, boss.ID), s.talentEventQueueKey(name, boss.ID)
		pipe.SAdd(ctx, index, name)
		pipe.HSet(ctx, state, "state", "战斗")
		pipe.RPush(ctx, events, "流血")
		pipe.ZAdd(ctx, queue, redis.Z{Member: name, Score: 1})
		keys = append(keys, state, events)
	}
	_, err = pipe.Exec(ctx)
	requireRoomOK(t, err)
	before := db.Exists(ctx, keys...).Val()
	now = now.Add(roomChoicePeriod)
	start := time.Now()
	requireRoomOK(t, s.TickRoomSessions(ctx))
	elapsed := time.Since(start)
	after := db.Exists(ctx, keys...).Val()
	if before != int64(len(keys)) || after != 0 {
		t.Fatalf("Redis 回收不完整 %d 到 %d", before, after)
	}
	t.Logf("清理 %d 名玩家，旧键 %d 到 %d，含换场耗时 %s", players, before, after, elapsed)
}
