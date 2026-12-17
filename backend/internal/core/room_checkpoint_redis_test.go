package core

import (
	"fmt"
	"math"
	"strconv"
	"testing"
	"time"

	"github.com/redis/go-redis/v9"
	"google.golang.org/protobuf/proto"

	"long/internal/roompb"
)

func setupCheckpointRedis(t *testing.T, db *redis.Client) *Store {
	t.Helper()
	s, _ := prepareRoomLoad(t, db, 1)
	s.SetRoomLifecycle(&roomTestRunner{rooms: map[string]bool{"1": true}})
	_, err := s.OpenRoomIDs(t.Context())
	requireRoomOK(t, err)
	return s
}

func TestRoomCheckpointRedisMaxDamage(t *testing.T) {
	ctx := t.Context()
	db, _ := roomLoadDB(t)
	s := setupCheckpointRedis(t, db)
	const maxHP = int64(math.MaxInt64)
	raw, err := encodeBossParts([]BossPart{{MaxHP: maxHP, CurrentHP: 9, Alive: true, Type: PartTypeSoft}})
	requireRoomOK(t, err)
	requireRoomOK(t, db.HSet(ctx, s.bossCurrentKeyForRoom("1"), "max_hp", maxHP, "current_hp", 9, "parts", raw).Err())
	cp := checkpointFixture(t, s, time.Now(), "新玩家", "旧玩家")
	requireRoomOK(t, db.ZAdd(ctx, s.bossDamageKey(cp.BossId), redis.Z{Member: "旧玩家", Score: float64(maxHP - 9)}).Err())
	checkpointClick(t, cp, cp.Players[0], cp.TimestampMs, 2)
	checkpointClick(t, cp, cp.Players[1], cp.TimestampMs, 7)
	key := s.exactBossDamageKey(cp.BossId)
	requireRoomOK(t, db.HSet(ctx, key, "旧玩家", maxHP-1).Err())
	if _, err = s.commitRoomCheckpoint(ctx, cp); err == nil || db.HExists(ctx, key, "新玩家").Val() || db.Exists(ctx, s.totalVotesKey).Val() != 0 {
		t.Fatal("损坏的精确贡献必须在任何玩家入账前拒绝")
	}
	requireRoomOK(t, db.HDel(ctx, key, "旧玩家").Err())
	commitCheckpoint(t, s, cp, false)
	commitCheckpoint(t, s, cp, true)
	if db.HGet(ctx, key, "旧玩家").Val() != strconv.FormatInt(maxHP-2, 10) || db.HGet(ctx, key, "新玩家").Val() != "2" {
		t.Fatal("大整数旧榜迁移损失精度", db.HGetAll(ctx, key).Val())
	}
}

// 只使用 LONG_ROOM_BENCH_REDIS 指定的隔离 Unix 套接字。计时包含 Go 校验、任务合并、Redis 读写与回复，
// 不包含造数、Rust 计算、网络传输、发奖或真实 MongoDB 查询。
func TestRoomCheckpointRedisLoad(t *testing.T) {
	db, trips := roomLoadDB(t)
	ctx := t.Context()
	requireRoomOK(t, checkpointScript.Load(ctx, db).Err())
	for _, size := range []struct{ players, hits int }{{1, 1}, {160, 20}, {256, 16}} {
		count := size.players * size.hits
		t.Run(strconv.Itoa(count), func(t *testing.T) {
			s := setupCheckpointRedis(t, db)
			names := make([]string, size.players)
			for i := range names {
				names[i] = fmt.Sprintf("压测%03d", i)
			}
			cp := checkpointFixture(t, s, time.Now(), names...)
			reader := &taskCheckpointReader{stubTaskDefinitionStore: stubTaskDefinitionStore{items: []TaskDefinition{checkpointTask()}}}
			s.taskDefinitionStore = reader
			for i := range size.hits {
				for _, p := range cp.Players {
					checkpointClick(t, cp, p, cp.TimestampMs-int64(size.hits-i)*25, 5)
				}
			}
			bytes := proto.Size(cp)
			before := roomLoadInfo(t, db)
			start := trips.n.Load()
			began := time.Now()
			commitCheckpoint(t, s, cp, false)
			elapsed := time.Since(began)
			calls := trips.n.Load() - start
			after := roomLoadInfo(t, db)
			replayAt := time.Now()
			commitCheckpoint(t, s, cp, true)
			replay := time.Since(replayAt)
			readAt := time.Now()
			receipts, err := s.recentRoomReceipts(ctx, "1", cp.BossId)
			requireRoomOK(t, err)
			restore := time.Since(readAt)
			if calls != 2 || reader.calls != 1 || len(receipts) != size.players || db.Get(ctx, s.totalVotesKey).Val() != strconv.Itoa(count) {
				t.Fatalf("Redis 请求批次 %d，任务读取 %d，恢复成员 %d，总点击 %s", calls, reader.calls, len(receipts), db.Get(ctx, s.totalVotesKey).Val())
			}
			for _, p := range cp.Players {
				got := receipts[p.SessionId]
				if len(got) != size.hits || !proto.Equal(got[len(got)-1], p.Receipts[size.hits-1]) {
					t.Fatal("收据缺失或乱序")
				}
			}
			t.Logf("人数 %d，点击 %d，检查点 %d 字节，Redis 请求 %d 批，命令 %.0f 条，提交 %s，重放 %s，读取回执 %s", size.players, count, bytes, calls, after["total_commands_processed"]-before["total_commands_processed"]-1, elapsed, replay, restore)
		})
	}
}

// 在独立 Redis 上连续写入最大批次，检查摘要容量、热回执上限、读回时间与内存占用。
func TestRoomCheckpointRedisHistory(t *testing.T) {
	ctx := t.Context()
	db, _ := roomLoadDB(t)
	s := setupCheckpointRedis(t, db)
	names := make([]string, checkpointMaxPlayers)
	for i := range names {
		names[i] = fmt.Sprintf("窗口%03d", i)
	}
	cp := checkpointFixture(t, s, time.Now(), names...)
	hot, cold := s.checkpointReceiptKeys("1", cp.BossId)
	const batches = checkpointHistoryLimit / checkpointMaxEvents
	const perPlayer = checkpointMaxEvents / checkpointMaxPlayers
	for range batches {
		cp.PreviousSeq, cp.PreviousHp = cp.Seq, cp.CurrentHp
		cp.TimestampMs = time.Now().UnixMilli()
		for _, p := range cp.Players {
			p.Clicks, p.Damage, p.Receipts = 0, 0, nil
			for range perPlayer {
				checkpointClick(t, cp, p, cp.TimestampMs, 1)
			}
		}
		commitCheckpoint(t, s, cp, false)
	}
	count := int64(batches * checkpointMaxEvents)
	if db.HLen(ctx, cold).Val() != count || db.LLen(ctx, hot).Val() != checkpointHotLimit || db.Get(ctx, s.totalVotesKey).Val() != strconv.FormatInt(count, 10) {
		t.Fatal("连续提交出现丢失或重复")
	}
	stamp := time.Now()
	recovered, err := s.recentRoomReceipts(ctx, "1", cp.BossId)
	requireRoomOK(t, err)
	cost := time.Since(stamp)
	hotCount := 0
	for _, p := range cp.Players {
		entries := recovered[p.SessionId]
		if len(entries) != batches*perPlayer {
			t.Fatal("恢复记录缺失")
		}
		for _, r := range entries {
			if len(r.Result) != 0 {
				hotCount++
			}
			if (r.Seq > count-checkpointHotLimit) != (len(r.Result) > 0) {
				t.Fatalf("序号 %d 热回执内容异常", r.Seq)
			}
		}
	}
	hotBytes, err := db.MemoryUsage(ctx, hot, 0).Result()
	requireRoomOK(t, err)
	coldBytes, err := db.MemoryUsage(ctx, cold, 0).Result()
	requireRoomOK(t, err)
	if hotCount != checkpointHotLimit {
		t.Fatal("完整回执超出预算或缺失")
	}
	t.Logf("去重 %d 条，完整回执 %d 条，摘要 %d 字节，回执 %d 字节，合计 %.2f MiB，恢复 %s", count, hotCount, coldBytes, hotBytes, float64(hotBytes+coldBytes)/(1<<20), cost)
}

func TestRoomCheckpointOnlyBleed(t *testing.T) {
	s, _, now := setupSessionStore(t)
	*now = time.Now()
	cp := checkpointFixture(t, s, *now, "甲")
	cp.Seq, cp.CurrentHp, cp.Parts[0].CurrentHp = 1, 96, 96
	p := cp.Players[0]
	p.BleedTicks, p.Damage = 1, 4
	p.BleedEvents = []*roompb.CombatEvent{{Message: "流血", ExtraDamage: 4}}
	ctx := t.Context()
	key := s.namespace + "room:bleeds:1"
	requireRoomOK(t, s.client.ZAdd(ctx, key, redis.Z{Score: 1, Member: "甲"}).Err())
	commitCheckpoint(t, s, cp, false)
	commitCheckpoint(t, s, cp, true)
	if s.client.Exists(ctx, s.totalVotesKey).Val() != 0 || s.client.ZCard(ctx, key).Val() != 0 ||
		s.client.ZScore(ctx, s.bossDamageKey(cp.BossId), "甲").Val() != 4 || s.client.LLen(ctx, s.talentEventQueueKey("甲", cp.BossId)).Val() != 1 {
		t.Fatal("纯流血产生点击、重复伤害或没有移除过期触发")
	}
}
