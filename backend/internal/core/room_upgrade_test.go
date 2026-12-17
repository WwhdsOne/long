package core

import (
	"context"
	"errors"
	"testing"
	"time"

	"github.com/redis/go-redis/v9"
)

// 旧进程可能已写入死亡和贡献，但还没有发奖，或只写了旧式锁。
func TestRoomUpgradeQuarantinesUnconfirmedKills(t *testing.T) {
	for _, test := range []struct {
		name, status, lock, reason string
		hp                         int64
	}{
		{"先死亡后停机", bossStatusDefeated, "", "legacy_instance", 0},
		{"旧锁不能证明已到账", bossStatusDefeated, "1", "legacy_lock", 0},
		{"旧实例重复使用", bossStatusActive, "1", "legacy_lock", 50},
		{"零血未标死亡", bossStatusActive, "", "legacy_instance", 0},
	} {
		t.Run(test.name, func(t *testing.T) {
			ctx := t.Context()
			s, cleanup := newTestStoreWithRoomConfig(t, RoomConfig{Enabled: true, Count: 2, DefaultRoom: "1"})
			t.Cleanup(cleanup)
			old := BossUpsert{ID: "old", GoldOnKill: 100, Parts: []BossPart{{Type: PartTypeSoft, MaxHP: 100, CurrentHP: 100, Alive: true}}}
			_, err := s.ActivateBossInRoom(ctx, "1", old)
			requireRoomOK(t, err)
			old.ID = "healthy"
			_, err = s.ActivateBossInRoom(ctx, "2", old)
			requireRoomOK(t, err)
			requireRoomOK(t, s.client.HSet(ctx, s.bossCurrentKeyForRoom("1"), "status", test.status, "current_hp", test.hp).Err())
			requireRoomOK(t, s.client.HSet(ctx, s.bossCycleKeyForRoom("1"), "enabled", 1).Err())
			requireRoomOK(t, s.client.ZAdd(ctx, s.bossDamageKey("old"), redis.Z{Member: "旧玩家", Score: 50}).Err())
			if test.lock != "" {
				requireRoomOK(t, s.client.Set(ctx, s.bossRewardLockKey("old"), test.lock, 0).Err())
			}
			runner := &roomTestRunner{rooms: map[string]bool{"1": true, "2": true}}
			for range 2 {
				s = NewStore(s.client, s.namespace, StoreOptions{Room: s.roomConfig}, s.validator)
				s.SetRoomLifecycle(runner)
				ids, err := s.OpenRoomIDs(ctx)
				requireRoomOK(t, err)
				if len(ids) != 1 || ids[0] != "2" {
					t.Fatalf("旧版待核查场次被启动 %v", ids)
				}
				requireRoomOK(t, s.TickRoomSessions(ctx))
				list, err := s.ListRooms(ctx, "")
				requireRoomOK(t, err)
				r := list.Rooms[0]
				if r.Phase != phaseReview || r.Joinable || r.State != "failed" || r.AdminSettlement == nil || r.AdminSettlement.BossID != "old" || r.AdminSettlement.Failure != test.reason || !list.Rooms[1].Joinable {
					t.Fatalf("异常旧场次未隔离 %+v", list.Rooms)
				}
				if _, err = s.SwitchPlayerRoom(ctx, "甲", "1"); !errors.Is(err, ErrRoomNotJoinable) {
					t.Fatalf("玩家覆盖旧场次 %v", err)
				}
				if _, err = s.ActivateBossInRoom(ctx, "1", old); !errors.Is(err, ErrBattleLocked) {
					t.Fatalf("管理端覆盖旧场次 %v", err)
				}
				if err = s.SetRoomDesiredState(ctx, "1", false, "1", "close"); !errors.Is(err, ErrBattleLocked) {
					t.Fatalf("关房重置隔离 %v", err)
				}
			}
			if s.client.HGet(ctx, s.bossCurrentKeyForRoom("1"), "id").Val() != "old" || s.client.ZScore(ctx, s.bossDamageKey("old"), "旧玩家").Val() != 50 || s.client.Get(ctx, s.bossRewardLockKey("old")).Val() != test.lock || s.client.Exists(ctx, s.resourceKey("旧玩家")).Val() != 0 {
				t.Fatal("旧版实例、贡献或账目被改写")
			}
		})
	}
}

func TestRoomUpgradePreservesActiveBossAndLegacyContribution(t *testing.T) {
	for _, encoding := range []string{"JSON", "MessagePack"} {
		t.Run(encoding, func(t *testing.T) {
			ctx := t.Context()
			s, cleanup := newTestStoreWithRoomConfig(t, RoomConfig{Count: 1, DefaultRoom: "1"})
			t.Cleanup(cleanup)
			boss, err := s.ActivateBossInRoom(ctx, "1", BossUpsert{ID: "old", GoldOnKill: 100, Parts: []BossPart{{Type: PartTypeSoft, MaxHP: 100, CurrentHP: 100, Alive: true}}})
			requireRoomOK(t, err)
			if encoding == "MessagePack" {
				raw, err := encodeBossParts(boss.Parts)
				requireRoomOK(t, err)
				requireRoomOK(t, s.client.HSet(ctx, s.bossCurrentKeyForRoom("1"), "parts", raw).Err())
			}
			requireRoomOK(t, s.client.ZAdd(ctx, s.bossDamageKey("old"), redis.Z{Member: "旧玩家", Score: 50}).Err())
			s.SetRoomLifecycle(&roomTestRunner{rooms: map[string]bool{"1": true}})
			_, err = s.OpenRoomIDs(ctx)
			requireRoomOK(t, err)
			if session := joinSession(t, s, "新玩家"); session.BossID != "old" {
				t.Fatal("升级替换了战斗实例")
			}
			requireRoomOK(t, s.client.HSet(ctx, s.bossCurrentKeyForRoom("1"), "status", bossStatusDefeated, "current_hp", 0, "defeated_at", time.Now().Unix()).Err())
			_, err = s.finalizeBossKill(ctx, boss)
			requireRoomOK(t, err)
			if s.client.ZScore(ctx, s.bossDamageKey("old"), "旧玩家").Val() != 50 || s.client.HGet(ctx, s.resourceKey("旧玩家"), "boss_kills").Val() != "1" {
				t.Fatal("未重新入房的老玩家丢失贡献或奖励")
			}
		})
	}
}

type failingRoomHistory struct {
	writes int
	entry  BossHistoryEntry
}

func (h *failingRoomHistory) SaveBossHistory(_ context.Context, e BossHistoryEntry) error {
	h.writes++
	h.entry = e
	if h.writes == 1 {
		return errors.New("历史存储超时")
	}
	return nil
}
func (*failingRoomHistory) ListBossHistory(context.Context) ([]BossHistoryEntry, error) {
	return nil, nil
}
func (*failingRoomHistory) VisitKillHistory(context.Context, string, func([]BossHistoryEntry) error) error {
	return nil
}
func (*failingRoomHistory) ListAdminBossHistoryPage(context.Context, int64, int64) (AdminBossHistoryPage, error) {
	return AdminBossHistoryPage{}, nil
}

type rejectingRoomHistoryQueue struct{}

func (rejectingRoomHistoryQueue) Enqueue(BossHistoryEntry) bool { return false }

func TestRoomSettlementRetriesHistoryWithoutPayingTwice(t *testing.T) {
	ctx := t.Context()
	s, r, _ := setupSessionStore(t)
	boss := pendingBoss(t, s)
	s.bossHistoryArchiver = rejectingRoomHistoryQueue{}
	if err := s.SaveBossToHistory(ctx, boss); err == nil {
		t.Fatal("异步归档拒收未报告")
	}
	history := &failingRoomHistory{}
	s.bossHistoryStore = history
	if err := s.TickRoomSessions(ctx); err == nil {
		t.Fatal("未确认保存历史就完成了结算")
	}
	plan, err := s.planBossSettlement(ctx, boss)
	requireRoomOK(t, err)
	record, err := s.client.HGetAll(ctx, s.roomControlKey("1")).Result()
	requireRoomOK(t, err)
	if record["reward_failure"] != "history" || record["reward_granted"] != "3" || record["settled_boss"] != "" || s.client.Exists(ctx, s.bossRewardLockKey(boss.ID)).Val() != 0 {
		t.Fatal("历史未保存时丢弃待办")
	}
	restarted := NewStore(s.client, s.namespace, StoreOptions{Room: s.roomConfig, BossHistoryStore: history, BossHistoryArchiver: rejectingRoomHistoryQueue{}}, s.validator)
	restarted.SetRoomLifecycle(r)
	restarted.now = s.now
	_, err = restarted.OpenRoomIDs(ctx)
	requireRoomOK(t, err)
	requireRoomOK(t, restarted.TickRoomSessions(ctx))
	verifySettlement(t, restarted, boss, plan)
	if history.writes != 2 || history.entry.ID != boss.ID || len(history.entry.Damage) != 3 {
		t.Fatal("未按原实例重试归档")
	}
}
