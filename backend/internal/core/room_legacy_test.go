package core

import (
	"testing"
	"time"

	"github.com/redis/go-redis/v9"
)

func TestRoomLegacyBleedAfterJoin(t *testing.T) {
	s, cleanup := newTestStoreWithRoomConfig(t, RoomConfig{Enabled: true, Count: 1, DefaultRoom: "1"})
	t.Cleanup(cleanup)
	ctx := t.Context()
	b, err := s.ActivateBossInRoom(ctx, "1", BossUpsert{ID: "legacy", Parts: []BossPart{{Type: PartTypeSoft, MaxHP: 100, CurrentHP: 100, Alive: true}}})
	requireRoomOK(t, err)
	state := NewTalentCombatState()
	now := time.Now().Add(-3 * time.Second)
	ms := now.UnixMilli()
	state.Bleeds["0-0"] = TalentBleedState{StartedAtMs: ms, NextTickAtMs: ms + 1000, EndsAtMs: ms + 2000, DurationMs: 2000, TickIntervalMs: 1000, TotalTicks: 2, TotalDamage: 10}
	requireRoomOK(t, s.SaveTalentCombatState(ctx, "甲", b.ID, state))

	next := NewStore(s.client, s.namespace, StoreOptions{Room: s.roomConfig}, s.validator)
	next.now = func() time.Time { return now }
	m := integrityManager(t, next)
	_, err = next.OpenRoomIDs(ctx)
	requireRoomOK(t, err)
	requireRoomOK(t, m.OpenRoom(ctx, "1"))
	joinSession(t, next, "甲")
	for _, hp := range []int64{100, 95, 90, 90} {
		_, err = next.ProcessTalentBleedTicks(ctx)
		requireRoomOK(t, err)
		current, err := next.currentBossForRoom(ctx, "1")
		requireRoomOK(t, err)
		if current.CurrentHP != hp {
			t.Fatalf("重新入房后流血结算有误，血量 %d，预期 %d", current.CurrentHP, hp)
		}
		now = now.Add(time.Second)
	}
}

func TestRoomLegacyCountersBeforeFirstGrant(t *testing.T) {
	s, _, _ := setupSessionStore(t)
	ctx := t.Context()
	requireRoomOK(t, s.SaveBossToHistory(ctx, &Boss{ID: "oldboss", RoomID: "1", MaxHP: 100, Status: bossStatusDefeated, Name: "旧首领", DefeatedAt: s.now().Unix()}))
	requireRoomOK(t, s.client.ZAdd(ctx, s.bossDamageKey("oldboss"), redis.Z{Score: 50, Member: "已退出"}).Err())
	requireRoomOK(t, s.client.HSet(ctx, s.resourceKey("已退出"), "gold", 1).Err())
	requireRoomOK(t, s.client.HSet(ctx, s.resourceKey("继续"), "boss_kills", 7).Err())
	boss := pendingBoss(t, s)
	for range 2 {
		_, err := s.finalizeBossKill(ctx, boss)
		requireRoomOK(t, err)
		total, err := s.totalBossKills(ctx)
		requireRoomOK(t, err)
		if total != 2 || s.client.HGet(ctx, s.resourceKey("已退出"), "boss_kills").Val() != "2" ||
			s.client.HGet(ctx, s.resourceKey("继续"), "boss_kills").Val() != "8" {
			t.Fatalf("首次结算应补齐旧击杀且保留已有计数，全服 %d，旧存档 %s，已有计数 %s", total,
				s.client.HGet(ctx, s.resourceKey("已退出"), "boss_kills").Val(), s.client.HGet(ctx, s.resourceKey("继续"), "boss_kills").Val())
		}
	}
}
