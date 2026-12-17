package core

import (
	"context"
	"fmt"
	"math"
	"reflect"
	"testing"
	"time"

	"github.com/redis/go-redis/v9"
)

// 旧版只保存 ZSET。单人贡献达到 2^53 后的首次攻击必须沿用已确认的旧贡献。
func TestRoomDamageMigratesLegacyScore(t *testing.T) {
	ctx := t.Context()
	s, _ := newDirectoryFixture(t, 1)
	m := integrityManager(t, s)
	requireRoomOK(t, m.OpenRoom(ctx, "1"))
	session := joinSession(t, s, "甲")
	const maxHP = int64(math.MaxInt64)
	const old = int64(1 << 53)
	raw, err := encodeBossParts([]BossPart{{MaxHP: maxHP, CurrentHP: maxHP - old, Type: PartTypeSoft, Alive: true}})
	requireRoomOK(t, err)
	requireRoomOK(t, s.client.HSet(ctx, s.bossCurrentKeyForRoom("1"), "max_hp", maxHP, "current_hp", maxHP-old, "parts", raw).Err())
	requireRoomOK(t, s.client.ZAdd(ctx, s.bossDamageKey(session.BossID), redis.Z{Score: float64(old), Member: "甲"}).Err())
	expected := old
	for range 3 {
		cmd := attackID(time.Now(), session.BossID, session.SessionID)
		result, err := s.ClickRoomButton(ctx, "boss-part:0-0", "甲", cmd)
		requireRoomOK(t, err)
		expected += result.BossDamage
		if result.MyBossDamage != expected || result.Boss.CurrentHP != maxHP-expected {
			t.Fatalf("累计贡献 %d，实际扣血 %d，期望 %d", result.MyBossDamage, maxHP-result.Boss.CurrentHP, expected)
		}
		again, err := s.ClickRoomButton(ctx, "boss-part:0-0", "甲", cmd)
		requireRoomOK(t, err)
		if !again.Replayed || again.MyBossDamage != expected {
			t.Fatalf("重发改变贡献 %+v", again)
		}
	}
	stats, err := s.bossStatsForNickname(ctx, session.BossID, "甲")
	requireRoomOK(t, err)
	if stats == nil || stats.Damage != expected || stats.Rank != 1 {
		t.Fatalf("迁移后个人排行错误 %+v", stats)
	}
}

// 在这一数量级，达标与差一点达标的两种数值会被 ZSET 舍入到同一分数。
// 最末的达标者按昵称逆序排在并列区间之外，查前 1 或前 10 也必须找到他。
func TestRoomDamageExactRankingAndQualification(t *testing.T) {
	ctx := t.Context()
	s, _ := newDirectoryFixture(t, 2)
	boss, err := s.currentBossForRoom(ctx, "1")
	requireRoomOK(t, err)
	boss.MaxHP = math.MaxInt64
	const target = int64((math.MaxInt64-1)/100 + 1)
	if float64(target) != float64(target-1) {
		t.Fatal("边界数据没有触发舍入")
	}
	pipe := s.client.Pipeline()
	for i := range 12 {
		nick := fmt.Sprintf("玩家%02d", i)
		damage := target - 1
		if i == 0 {
			damage = target
		}
		pipe.ZAdd(ctx, s.bossDamageKey(boss.ID), redis.Z{Score: float64(damage), Member: nick})
		pipe.HSet(ctx, s.exactBossDamageKey(boss.ID), nick, damage)
	}
	// 同一 Boss 下旧玩家尚未触发迁移，仍然可以读取旧榜。
	pipe.ZAdd(ctx, s.bossDamageKey(boss.ID), redis.Z{Score: 321, Member: "旧玩家"})
	_, err = pipe.Exec(ctx)
	requireRoomOK(t, err)
	entries, err := s.ListBossLeaderboard(ctx, boss.ID, 20)
	requireRoomOK(t, err)
	if len(entries) != 13 || entries[0].Nickname != "玩家00" || entries[0].Damage != target || entries[1].Nickname != "玩家11" || entries[1].Damage != target-1 || entries[12].Damage != 321 {
		t.Fatalf("全榜精度或并列顺序错误 %+v", entries)
	}
	top, err := s.ListBossLeaderboard(ctx, boss.ID, 1)
	requireRoomOK(t, err)
	if !reflect.DeepEqual(entries[:1], top) {
		t.Fatalf("截断时漏掉第一名 %+v", top)
	}
	stats, err := s.bossStatsForNickname(ctx, boss.ID, "玩家11")
	requireRoomOK(t, err)
	if stats == nil || stats.Damage != target-1 || stats.Rank != 2 {
		t.Fatalf("个人贡献或名次错误 %+v", stats)
	}
	snapshots, err := s.GetBroadcastRoomSnapshots(ctx, []string{"1", "2"}, Snapshot{}, true)
	requireRoomOK(t, err)
	if !reflect.DeepEqual(snapshots["1"].BossLeaderboard, entries[:10]) || len(snapshots["2"].BossLeaderboard) != 0 {
		t.Fatalf("广播排行错误，第一房 %+v，第二房 %+v", snapshots["1"].BossLeaderboard, snapshots["2"].BossLeaderboard)
	}
	plan, err := s.buildBossSettlement(ctx, boss)
	requireRoomOK(t, err)
	if len(plan.Players) != 1 || plan.Players[0].Nickname != "玩家00" {
		t.Fatalf("资格未按整数门槛判断 %+v", plan.Players)
	}
	boss.Status, boss.CurrentHP = bossStatusDefeated, 0
	requireRoomOK(t, s.SaveBossToHistory(ctx, boss))
	history, err := s.ListBossHistory(ctx)
	requireRoomOK(t, err)
	if len(history) != 1 || !reflect.DeepEqual(history[0].Damage, entries) {
		t.Fatalf("历史排行精度丢失 %+v", history)
	}
	// 旧记录按历史规则回填，只有已经按新规则完成结算的记录才使用 1% 门槛。
	kills, err := s.historyBossKillsForNickname(ctx, "玩家11")
	requireRoomOK(t, err)
	if kills != 1 {
		t.Fatalf("旧记录回填资格发生变化 %d", kills)
	}
	requireRoomOK(t, s.client.Set(ctx, s.bossRewardLockKey(boss.ID), roomRewardVersion+":"+boss.RoomID, 0).Err())
	kills, err = s.historyBossKillsForNickname(ctx, "玩家11")
	requireRoomOK(t, err)
	if kills != 0 {
		t.Fatalf("不足 1%% 的新记录仍回填击杀 %d", kills)
	}
	backfill, err := s.RebuildBossKillCounters(ctx)
	requireRoomOK(t, err)
	if backfill.PlayerCount != 1 || s.client.HGet(ctx, s.resourceKey("玩家00"), "boss_kills").Val() != "1" {
		t.Fatalf("全量回填与实际获奖名单不一致 %+v", backfill)
	}
}

func TestRoomDamageStopsCorruptionBeforeWrites(t *testing.T) {
	ctx := t.Context()
	s, _ := newDirectoryFixture(t, 1)
	m := integrityManager(t, s)
	requireRoomOK(t, m.OpenRoom(ctx, "1"))
	session := joinSession(t, s, "甲")
	key := s.exactBossDamageKey(session.BossID)
	const maxHP = int64(math.MaxInt64)
	raw, err := encodeBossParts([]BossPart{{MaxHP: maxHP, CurrentHP: maxHP, Type: PartTypeSoft, Alive: true}})
	requireRoomOK(t, err)
	requireRoomOK(t, s.client.HSet(ctx, s.bossCurrentKeyForRoom("1"), "max_hp", maxHP, "current_hp", maxHP, "parts", raw).Err())
	cmd := attackID(time.Now(), session.BossID, session.SessionID)
	for _, value := range []any{"01", "-1", "坏字段", math.MaxInt64} {
		requireRoomOK(t, s.client.HSet(ctx, key, "甲", value).Err())
		if _, err = s.ClickRoomButton(ctx, "boss-part:0-0", "甲", cmd); err == nil {
			t.Fatalf("非法累计值 %v 获准写入", value)
		}
	}
	requireRoomOK(t, s.client.Set(ctx, key, "错误类型", 0).Err())
	if _, err = s.ClickRoomButton(ctx, "boss-part:0-0", "甲", cmd); err == nil {
		t.Fatal("错误类型获准写入")
	}
	if hp := s.client.HGet(ctx, s.bossCurrentKeyForRoom("1"), "current_hp").Val(); hp != "9223372036854775807" || s.client.HGet(ctx, s.roomControlKey("1"), "seq").Val() != "" || s.client.Exists(ctx, s.totalVotesKey, s.bossDamageKey(session.BossID)).Val() != 0 {
		t.Fatalf("损坏的精确榜单导致半次写入，血量 %s", hp)
	}
	requireRoomOK(t, s.client.Del(ctx, key).Err())
	result, err := s.ClickRoomButton(ctx, "boss-part:0-0", "甲", cmd)
	requireRoomOK(t, err)
	if result.MyBossDamage != result.BossDamage || result.UserStats.ClickCount != 1 {
		t.Fatalf("修复后重试没有仅执行一次 %+v", result)
	}
}

// 用与压测相同的独立命名空间检验 Redis Lua 原生整数、旧榜迁移、致命流血和收据。
func TestRoomDamageRedisMaxInt64(t *testing.T) {
	db, _ := roomLoadDB(t)
	ctx := t.Context()
	s, ids := prepareRoomLoad(t, db, 1)
	startRoomLoadManager(t, s)
	session := joinSession(t, s, "甲")
	const maxHP = int64(math.MaxInt64)
	const remaining = int64(9)
	raw, err := encodeBossParts([]BossPart{{MaxHP: maxHP, CurrentHP: remaining, Alive: true, Type: PartTypeSoft}})
	requireRoomOK(t, err)
	requireRoomOK(t, db.HSet(ctx, s.bossCurrentKeyForRoom("1"), "max_hp", maxHP, "current_hp", remaining, "parts", raw).Err())
	requireRoomOK(t, db.ZAdd(ctx, s.bossDamageKey(ids[0]), redis.Z{Score: float64(maxHP - remaining), Member: "甲"}).Err())
	// 旧榜向上舍入成 2^63，读回时要避免有符号溢出。
	stats, err := s.bossStatsForNickname(ctx, ids[0], "甲")
	requireRoomOK(t, err)
	if stats == nil || stats.Damage != maxHP {
		t.Fatalf("旧贡献反序列化发生溢出 %+v", stats)
	}
	s.taskDefinitionStore = &stubTaskDefinitionStore{items: []TaskDefinition{{TaskID: "click", Status: TaskStatusActive, EventKind: TaskEventClick, WindowKind: TaskWindowLifetime, TargetValue: 1}}}
	cmd := loadCommand("1", ids[0], session.SessionID)
	hit, err := s.ClickRoomButton(ctx, "boss-part:0-0", "甲", cmd)
	requireRoomOK(t, err)
	if hit.BossDamage != 5 || hit.MyBossDamage != maxHP-4 {
		t.Fatalf("首次迁移后贡献 %d，期望 %d", hit.MyBossDamage, maxHP-4)
	}
	state := NewTalentCombatState()
	ms := s.now().UnixMilli()
	state.Bleeds["0-0"] = TalentBleedState{StartedAtMs: ms - 1000, NextTickAtMs: ms, EndsAtMs: ms + 1000, DurationMs: 2000, TickIntervalMs: 1000, TotalTicks: 2, TotalDamage: 10}
	requireRoomOK(t, s.SaveTalentCombatState(ctx, "甲", ids[0], state))
	requireRoomOK(t, db.ZAdd(ctx, s.namespace+"room:bleeds:1", redis.Z{Member: "甲", Score: float64(ms)}).Err())
	changes, err := s.ProcessTalentBleedTicks(ctx)
	requireRoomOK(t, err)
	if len(changes) != 1 || !changes[0].BroadcastUserAll {
		t.Fatalf("致死流血未结算 %+v", changes)
	}
	stats, err = s.bossStatsForNickname(ctx, ids[0], "甲")
	requireRoomOK(t, err)
	if stats == nil || stats.Damage != maxHP || stats.Rank != 1 || db.Get(ctx, s.totalVotesKey).Val() != "1" || db.Get(ctx, s.totalBossKillsKey()).Val() != "1" {
		t.Fatalf("极限伤害与击杀未正确统计 %+v", stats)
	}
	if got := db.LLen(ctx, s.talentEventQueueKey("甲", ids[0])).Val(); got != 1 {
		t.Fatalf("额外伤害参数混入天赋事件队列 %d", got)
	}
	again, err := s.ClickRoomButton(ctx, "boss-part:0-0", "甲", cmd)
	requireRoomOK(t, err)
	if !again.Replayed || again.MyBossDamage != hit.MyBossDamage {
		t.Fatalf("致死流血后重试首击回执错误 %+v", again)
	}
}

type historyDuringGrant struct {
	redis.UniversalClient
	key string
}

func (c historyDuringGrant) HMGet(ctx context.Context, key string, fields ...string) *redis.SliceCmd {
	cmd := c.UniversalClient.HMGet(ctx, key, fields...)
	if key == c.key {
		// 首次查询看不到击杀记录，历史查询返回之前恰好有新一笔奖励入账。
		c.HSetNX(ctx, key, "boss_kills", 1)
	}
	return cmd
}

func TestRoomDamageRecoveryDoesNotOverwriteAward(t *testing.T) {
	ctx := t.Context()
	s, cleanup := newTestStore(t)
	defer cleanup()
	key := s.resourceKey("甲")
	requireRoomOK(t, s.client.HSet(ctx, key, "gold", 1).Err())
	s.client = historyDuringGrant{s.client, key}
	got, err := s.GetUserState(ctx, "甲")
	requireRoomOK(t, err)
	if got.MyBossKills != 1 || s.client.HGet(ctx, key, "boss_kills").Val() != "1" {
		t.Fatal("旧历史覆盖了已确认的击杀")
	}
}
