package core

import (
	"context"
	"errors"
	"fmt"
	"os"
	"testing"
	"time"

	"github.com/redis/go-redis/v9"
	"long/internal/roomcontrol"
)

type lostCommitReceipt struct {
	redis.UniversalClient
}

type clickDuringSnapshot struct {
	redis.UniversalClient
	total string
}

func (c clickDuringSnapshot) ZRangeWithScores(ctx context.Context, key string, start, stop int64) *redis.ZSliceCmd {
	scores := c.UniversalClient.ZRangeWithScores(ctx, key, start, stop)
	// 首次快照刚读完空榜，第一击就在快照回填之前成功计数。
	pipe := c.TxPipeline()
	pipe.ZIncrBy(ctx, key, 1, "甲")
	pipe.Incr(ctx, c.total)
	if _, err := pipe.Exec(ctx); err != nil {
		scores.SetErr(err)
	}
	return scores
}

func TestRoomIntegritySnapshotCannotEraseFirstClick(t *testing.T) {
	ctx := t.Context()
	s, cleanup := newTestStore(t)
	defer cleanup()
	s.client = clickDuringSnapshot{s.client, s.totalVotesKey}
	total, err := s.totalClickCount(ctx)
	requireRoomOK(t, err)
	if got := s.client.Get(ctx, s.totalVotesKey).Val(); total != 1 || got != "1" {
		t.Fatalf("快照回填覆盖首击，返回 %d，实际存储 %s", total, got)
	}
}

func (db lostCommitReceipt) EvalSha(ctx context.Context, hash string, keys []string, args ...any) *redis.Cmd {
	cmd := db.UniversalClient.EvalSha(ctx, hash, keys, args...)
	if hash == commitBattleScript.Hash() && cmd.Err() == nil {
		cmd.SetErr(context.DeadlineExceeded)
	}
	return cmd
}

// 结算窗口和最后一击已写入，但 Go 收到超时后直接退出。新服务只能补结算，不能再扣一次。
func TestRoomIntegrityLostCommitReceiptAcrossRestart(t *testing.T) {
	ctx := t.Context()
	s, _ := newDirectoryFixture(t, 1)
	m := integrityManager(t, s)
	requireRoomOK(t, m.OpenRoom(ctx, "1"))
	session := joinSession(t, s, "甲")
	raw, err := encodeBossParts([]BossPart{{Type: PartTypeSoft, MaxHP: 5, CurrentHP: 5, Alive: true}})
	requireRoomOK(t, err)
	requireRoomOK(t, s.client.HSet(ctx, s.bossCurrentKeyForRoom("1"), "parts", raw, "max_hp", 5, "current_hp", 5).Err())
	db := s.client
	requireRoomOK(t, commitBattleScript.Load(ctx, db).Err())
	s.client = lostCommitReceipt{db}
	cmd := attackID(s.now(), session.BossID, session.SessionID)
	if _, err = s.ClickRoomButton(ctx, "boss-part:0-0", "甲", cmd); !errors.Is(err, context.DeadlineExceeded) {
		t.Fatalf("提交后未触发预期超时 %v", err)
	}
	control := s.roomControlKey("1")
	window := db.HGet(ctx, control, "deadline_at").Val()
	if window == "" || db.Get(ctx, s.totalVotesKey).Val() != "1" || db.Exists(ctx, s.totalBossKillsKey()).Val() != 0 {
		t.Fatal("故障未落在伤害提交和奖励结算之间")
	}
	requireRoomOK(t, m.Close())
	next := NewStore(db, s.namespace, StoreOptions{Room: s.roomConfig}, nil)
	restarted := integrityManager(t, next)
	_, err = next.OpenRoomIDs(ctx)
	requireRoomOK(t, err)
	requireRoomOK(t, restarted.OpenRoom(ctx, "1"))
	for range 2 {
		hit, err := next.ClickRoomButton(ctx, "boss-part:0-0", "甲", cmd)
		requireRoomOK(t, err)
		if !hit.Replayed || hit.MyBossDamage != 5 || hit.UserStats.ClickCount != 1 {
			t.Fatalf("跨重启回执错误 %+v", hit)
		}
		requireRoomOK(t, next.TickRoomSessions(ctx))
	}
	if db.HGet(ctx, control, "seq").Val() != "1" || db.HGet(ctx, control, "deadline_at").Val() != window ||
		db.Get(ctx, next.totalBossKillsKey()).Val() != "1" || db.Get(ctx, next.totalVotesKey).Val() != "1" ||
		db.HGet(ctx, next.resourceKey("甲"), "boss_kills").Val() != "1" {
		t.Fatal("重启后缺失或重复击杀、命令或延长原始窗口")
	}
}

func integrityManager(t *testing.T, s *Store) *roomcontrol.Manager {
	t.Helper()
	binary := os.Getenv("LONG_ROOM_TEST_BINARY")
	if binary == "" {
		t.Skip("需要真实 LONG_ROOM_TEST_BINARY 房间程序")
	}
	m, err := roomcontrol.New(s.client, s.namespace, "", binary)
	requireRoomOK(t, err)
	t.Cleanup(func() { _ = m.Close() })
	s.SetRoomLifecycle(m)
	return m
}

// 关闭后重开沿用未击杀的首领。新会话的第一次点击不能延续上次会话的连击。
func TestRoomIntegrityComboIsSessionScoped(t *testing.T) {
	ctx := t.Context()
	s, now, first := startCombatStore(t)
	current := time.Now().Add(-time.Second)
	*now = current
	old := attackID(*now, first.BossID, first.SessionID)
	queued := attackID(*now, first.BossID, first.SessionID)
	_, err := s.ClickRoomButton(ctx, "boss-part:0-0", "甲", old)
	requireRoomOK(t, err)
	requireRoomOK(t, s.SetRoomDesiredState(ctx, "1", false, "1", "关闭"))
	*now = current.Add(500 * time.Millisecond)
	requireRoomOK(t, s.SetRoomDesiredState(ctx, "1", true, "2", "重开"))
	second := joinSession(t, s, "甲")
	if first.SessionID == second.SessionID || first.BossID != second.BossID {
		t.Fatal("预期仅会话发生变化")
	}
	if _, err := s.ClickRoomButton(ctx, "boss-part:0-0", "甲", queued); err == nil {
		t.Fatal("重开房间后仍接受旧会话的未执行命令")
	}
	old.SessionID = second.SessionID
	if _, err := s.ClickRoomButton(ctx, "boss-part:0-0", "甲", old); !errors.Is(err, ErrRoomCommandConflict) {
		t.Fatalf("同一命令改用新会话重放未被拒绝，错误 %v", err)
	}
	_, err = s.ClickRoomButton(ctx, "boss-part:0-0", "甲", attackID(*now, second.BossID, second.SessionID))
	requireRoomOK(t, err)
	if combo := s.client.HGet(ctx, s.talentCombatStateKey("甲", second.BossID), "last_combo").Val(); combo != "1" {
		t.Fatalf("新会话第一次攻击的连击数为 %s", combo)
	}
}

// 相同命令在去重窗口内到达。队列积压到收据过期后才获准处理，期间房间已恢复。
func TestRoomIntegrityQueuedRetryAfterExpiry(t *testing.T) {
	ctx := t.Context()
	s, db := newDirectoryFixture(t, 1)
	current := time.Now()
	then := current.Add(-121 * time.Second)
	db.SetTime(then)
	s.now = func() time.Time { return then }
	m := integrityManager(t, s)
	requireRoomOK(t, m.OpenRoom(ctx, "1"))
	session := joinSession(t, s, "甲")
	cmd := attackID(then, session.BossID, session.SessionID)
	_, err := s.ClickRoomButton(ctx, "boss-part:0-0", "甲", cmd)
	requireRoomOK(t, err)
	receipt := s.namespace + "room:ack:" + roomDigest("甲", cmd.CommandID)
	if ttl := s.client.PTTL(ctx, receipt).Val(); ttl != 75*time.Second {
		t.Fatalf("回执应在命令签发后 75 秒失效，实际 %s", ttl)
	}

	// 模拟重试已到达，但在获取房间锁之前被挂起。计时推进后恢复到当前时间。
	requireRoomOK(t, m.CloseRoom(ctx, "1"))
	db.FastForward(current.Sub(then))
	db.SetTime(current)
	requireRoomOK(t, m.OpenRoom(ctx, "1"))
	s.now = func() time.Time {
		s.now = func() time.Time { return current }
		return then.Add(time.Second)
	}
	_, err = s.ClickRoomButton(ctx, "boss-part:0-0", "甲", cmd)
	if seq := s.client.HGet(ctx, s.roomControlKey("1"), "seq").Val(); seq != "1" || !errors.Is(err, ErrRoomCommandConflict) {
		t.Fatalf("已过期命令被重复执行，序号 %s，错误 %v", seq, err)
	}
}

// 故障房间的到期项必须保留，同时不得阻塞其他房间的定时伤害。
func TestRoomIntegrityBleedBacklogIsolation(t *testing.T) {
	ctx := t.Context()
	s, _ := newDirectoryFixture(t, 2)
	m := integrityManager(t, s)
	requireRoomOK(t, m.OpenRoom(ctx, "2"))
	joined, err := s.SwitchPlayerRoom(ctx, "正常", "2")
	requireRoomOK(t, err)
	now := time.Now().Add(-time.Second)
	s.now = func() time.Time { return now }
	ms := now.UnixMilli()
	boss := joined.Session.BossID
	state := NewTalentCombatState()
	state.Bleeds["0-0"] = TalentBleedState{StartedAtMs: ms - 1000, NextTickAtMs: ms, EndsAtMs: ms + 1000, DurationMs: 2000, TickIntervalMs: 1000, TotalTicks: 2, TotalDamage: 10}
	requireRoomOK(t, s.SaveTalentCombatState(ctx, "正常", boss, state))
	key := s.namespace + "room:bleeds:"
	requireRoomOK(t, s.client.ZAdd(ctx, key+"2", redis.Z{Score: float64(ms), Member: "正常"}).Err())

	// 第一房仍持有上一代的会话，进程尚未恢复。积压恰好填满一次 512 条的读取。
	_, err = s.client.Pipelined(ctx, func(p redis.Pipeliner) error {
		p.HSet(ctx, s.roomControlKey("1"), "phase", phaseFighting)
		for i := range 512 {
			nick := fmt.Sprintf("等待%d", i)
			p.HSet(ctx, s.roomSessionKey(nick), "id", nick, "room_id", 1, "generation", 1)
			p.HSet(ctx, s.roomMembersKey("1"), nick, nick)
			p.ZAdd(ctx, key+"1", redis.Z{Score: float64(ms - 1), Member: nick})
		}
		return nil
	})
	requireRoomOK(t, err)
	var changed []StateChange
	for range 2 {
		changes, tickErr := s.ProcessTalentBleedTicks(ctx)
		if tickErr != nil && !errors.Is(tickErr, ErrRoomStartFailed) {
			t.Fatal(tickErr)
		}
		changed = append(changed, changes...)
	}
	got, err := s.GetTalentCombatState(ctx, "正常", boss)
	requireRoomOK(t, err)
	if len(changed) != 1 || changed[0].RoomID != "2" || got.Bleeds["0-0"].AppliedTicks != 1 {
		t.Fatalf("故障房间饿死健康房间，到期变更 %d，已结算跳数 %d", len(changed), got.Bleeds["0-0"].AppliedTicks)
	}
	if count, err := s.client.ZCard(ctx, key+"1").Result(); err != nil || count != 512 {
		t.Fatalf("故障房间丢失了延迟结算项，剩余 %d，错误 %v", count, err)
	}
}
