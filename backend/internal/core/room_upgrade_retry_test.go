package core

import (
	"math"
	"reflect"
	"slices"
	"strconv"
	"testing"
	"time"

	"github.com/redis/go-redis/v9"
)

func restartUpgrade(t *testing.T, original *Store) (*Store, []string) {
	t.Helper()
	// 启动时以 Redis 目录为准。旧 YAML 的房间数可能已小于实际目录。
	s := NewStore(original.client, original.namespace, StoreOptions{Room: RoomConfig{Count: 1}}, original.validator)
	s.SetRoomLifecycle(original.roomLifecycle)
	ids, err := s.OpenRoomIDs(t.Context())
	requireRoomOK(t, err)
	return s, ids
}

func replaceFromLegacy(t *testing.T, original *Store, room, id string) *Boss {
	t.Helper()
	// 回退至旧网关后换场会重写当前 Boss 哈希，不保留新版结算字段。
	legacy := NewStore(original.client, original.namespace, StoreOptions{Room: original.roomConfig}, original.validator)
	boss, err := legacy.ActivateBossInRoom(t.Context(), room, BossUpsert{
		ID: id, Parts: []BossPart{{MaxHP: math.MaxInt64, Type: PartTypeSoft}}, GoldOnKill: 10,
	})
	requireRoomOK(t, err)
	return boss
}

func TestRoomUpgradeRetryRestoresLegacyCycle(t *testing.T) {
	ctx := t.Context()
	s, db := newDirectoryFixture(t, 9)
	current := s.bossCurrentKeyForRoom("9")
	previous := s.client.HGet(ctx, current, "id").Val()
	boss := replaceFromLegacy(t, s, "9", "legacy-100")
	ttl := time.Now().Add(time.Minute).UnixMilli()
	requireRoomOK(t, s.client.HSet(ctx, s.roomControlKey("9"), "lease_until", ttl, "instance", "old", "epoch", 3).Err())
	const old = int64(1 << 57)
	raw, err := encodeBossParts([]BossPart{{MaxHP: math.MaxInt64, CurrentHP: math.MaxInt64 - old, Type: PartTypeSoft, Alive: true}})
	requireRoomOK(t, err)
	requireRoomOK(t, s.client.HSet(ctx, current, "current_hp", math.MaxInt64-old, "parts", raw).Err())
	requireRoomOK(t, s.client.ZAdd(ctx, s.bossDamageKey(boss.ID), redis.Z{Member: "老玩家", Score: float64(old)}).Err())
	after, ids := restartUpgrade(t, s)
	if len(ids) != 9 || !after.RoomsReady(ctx) {
		t.Fatalf("九个房间没有全部恢复 %v", ids)
	}
	seed := s.client.HGet(ctx, current, "settlement_seed").Val()
	if seed == "" || s.client.HGet(ctx, current, "settlement_version").Val() != roomRewardVersion ||
		s.client.HGet(ctx, current, "current_hp").Val() != strconv.FormatInt(math.MaxInt64-old, 10) ||
		s.client.HGet(ctx, current, "parts").Val() != string(raw) ||
		s.client.HGet(ctx, s.roomControlKey("9"), "lease_until").Val() != strconv.FormatInt(ttl, 10) ||
		s.client.HGet(ctx, s.roomControlKey("9"), "instance").Val() != "old" ||
		s.client.HGet(ctx, s.roomControlKey("9"), "epoch").Val() != "3" ||
		s.client.HGet(ctx, s.roomControlKey("9"), "boss_id").Val() != boss.ID ||
		s.client.HGet(ctx, s.bossInstanceDirectory(), boss.ID).Val() != "9" ||
		s.client.HGet(ctx, s.bossInstanceDirectory(), previous).Val() != "9" {
		t.Fatal("没有安全补齐旧版换场后的结算种子、版本和归属，或修改了既有血量、部位")
	}
	// 普通重启每房只需一次标记检查和一次原有目录读取，无逐个查询结算、贡献或玩家。
	start := db.CommandCount()
	after, _ = restartUpgrade(t, after)
	n := db.CommandCount() - start
	t.Logf("已有九房目录重启共 %d 条 Redis 命令", n)
	if n > 1+2*9 || s.client.HGet(ctx, current, "settlement_seed").Val() != seed {
		t.Fatalf("正常重启额外读取或重建了种子，共 %d 条命令", n)
	}
	requireRoomOK(t, s.client.HDel(ctx, s.roomControlKey("9"), "lease_until", "epoch", "instance").Err())
	_, err = after.SwitchPlayerRoom(ctx, "新玩家", "9")
	requireRoomOK(t, err)
	requireRoomOK(t, s.client.HSet(ctx, current, "current_hp", 0, "status", bossStatusDefeated, "defeated_at", s.now().Unix()).Err())
	boss.Status, boss.CurrentHP = bossStatusDefeated, 0
	_, err = after.finalizeBossKill(ctx, boss)
	requireRoomOK(t, err)
	_, err = after.finalizeBossKill(ctx, boss)
	requireRoomOK(t, err)
	if s.client.HGet(ctx, s.resourceKey("老玩家"), "boss_kills").Val() != "1" || s.client.ZScore(ctx, s.bossDamageKey(boss.ID), "老玩家").Val() != float64(old) {
		t.Fatal("升级重试后原贡献没有且仅有一次到账")
	}
}

func TestRoomUpgradeRetryIsolatesAmbiguousBosses(t *testing.T) {
	ctx := t.Context()
	s, _ := newDirectoryFixture(t, 9)
	replaceFromLegacy(t, s, "1", "locked")
	requireRoomOK(t, s.client.Set(ctx, s.bossRewardLockKey("locked"), "1", 0).Err())
	replaceFromLegacy(t, s, "2", "shared")
	replaceFromLegacy(t, s, "3", "shared")
	replaceFromLegacy(t, s, "4", "ended")
	requireRoomOK(t, s.client.HSet(ctx, s.bossCurrentKeyForRoom("4"), "status", bossStatusDefeated, "current_hp", 0).Err())
	replaceFromLegacy(t, s, "5", "other")
	requireRoomOK(t, s.client.HSet(ctx, s.bossInstanceDirectory(), "other", "9").Err())
	replaceFromLegacy(t, s, "6", "invalid")
	requireRoomOK(t, s.client.HSet(ctx, s.bossCurrentKeyForRoom("6"), "parts", "损坏").Err())
	planned := replaceFromLegacy(t, s, "7", "planned")
	requireRoomOK(t, s.client.HSet(ctx, s.settlementKey(planned), "plan", "已落账").Err())
	replaceFromLegacy(t, s, "8", "healthy")
	after, ids := restartUpgrade(t, s)
	if !slices.Equal(ids, []string{"8", "9"}) || !after.RoomsReady(ctx) {
		t.Fatalf("未能隔离异常旧版实例 %v", ids)
	}
	for _, id := range []string{"1", "2", "3", "4", "5", "6", "7"} {
		if s.client.HExists(ctx, s.bossCurrentKeyForRoom(id), "settlement_seed").Val() {
			t.Fatalf("为无法核对的房间 %s 签发了结算种子", id)
		}
	}
	if s.client.Get(ctx, s.bossRewardLockKey("locked")).Val() != "1" ||
		s.client.HGet(ctx, s.settlementKey(planned), "plan").Val() != "已落账" ||
		s.client.HGet(ctx, s.bossInstanceDirectory(), "other").Val() != "9" {
		t.Fatal("现有历史奖励、计划或其他房间归属被改写")
	}
}

func TestRoomUpgradeRetryRejectsReusedAndIncompleteInstances(t *testing.T) {
	ctx := t.Context()
	s, _ := newDirectoryFixture(t, 4)
	id := s.client.HGet(ctx, s.bossCurrentKeyForRoom("1"), "id").Val()
	replaceFromLegacy(t, s, "1", id)
	replaceFromLegacy(t, s, "2", "partial")
	requireRoomOK(t, s.client.HSet(ctx, s.bossCurrentKeyForRoom("2"), "settlement_seed", "保留").Err())
	replaceFromLegacy(t, s, "3", "overflow")
	requireRoomOK(t, s.client.HSet(ctx, s.bossCurrentKeyForRoom("3"), "current_hp", "9223372036854775808").Err())
	requireRoomOK(t, s.client.HSet(ctx, s.roomControlKey("3"), "reward_boss", "previous", "reward_state", "granted").Err())
	_, ids := restartUpgrade(t, s)
	if !slices.Equal(ids, []string{"4"}) ||
		s.client.HGet(ctx, s.bossCurrentKeyForRoom("2"), "settlement_seed").Val() != "保留" ||
		s.client.HGet(ctx, s.roomControlKey("3"), "reward_state").Val() != "granted" ||
		s.client.HGet(ctx, s.roomControlKey("3"), "reward_boss").Val() != "previous" {
		t.Fatal("未隔离重复、残缺或溢出的实例，或覆盖了上一场结算记录", ids)
	}
}

func TestRoomUpgradeRetryPreservesSessionsAndIntent(t *testing.T) {
	ctx := t.Context()
	s, _ := newDirectoryFixture(t, 4)
	session := joinSession(t, s, "甲")
	// 已在房间的会话或结算不能按旧数据自动重建，即便当前实例与目录编号不同。
	replaceFromLegacy(t, s, "1", "busy")
	requireRoomOK(t, s.SetRoomDesiredState(ctx, "2", false, "1", "close"))
	replaceFromLegacy(t, s, "2", "closed")
	replaceFromLegacy(t, s, "3", "pending")
	requireRoomOK(t, s.client.HSet(ctx, s.roomControlKey("3"), "phase", phaseSettling, "reward_boss", "prior", "reward_state", "retrying").Err())
	before := make(map[string]map[string]string)
	for _, key := range []string{s.roomSessionKey("甲"), s.roomMembersKey("1"), s.roomControlKey("1"), s.bossCurrentKeyForRoom("1"), s.roomControlKey("3"), s.bossCurrentKeyForRoom("3")} {
		before[key] = s.client.HGetAll(ctx, key).Val()
	}
	after, ids := restartUpgrade(t, s)
	if slices.Contains(ids, "2") || s.client.HGet(ctx, s.roomControlKey("2"), "desired").Val() != "0" || s.client.HGet(ctx, s.roomControlKey("2"), "generation").Val() != "2" {
		t.Fatalf("重启错误地恢复了已关闭房间 %v", ids)
	}
	for k, old := range before {
		if !reflect.DeepEqual(old, s.client.HGetAll(ctx, k).Val()) {
			t.Fatalf("重启改写了受保护记录 %s", k)
		}
	}
	view, err := after.GetRoomSession(ctx, "甲")
	requireRoomOK(t, err)
	if view.Session == nil || view.Session.SessionID != session.SessionID {
		t.Fatal("正式会话未保留")
	}
}
