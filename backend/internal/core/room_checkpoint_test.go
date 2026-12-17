package core

import (
	"context"
	"errors"
	"fmt"
	"math"
	"strconv"
	"strings"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"github.com/google/uuid"
	"github.com/redis/go-redis/v9"
	"google.golang.org/protobuf/proto"

	"long/internal/realtimepb"
	"long/internal/roompb"
)

func checkpointFixture(t *testing.T, s *Store, now time.Time, names ...string) *roompb.Checkpoint {
	t.Helper()
	ctx := t.Context()
	boss, err := s.currentBossForRoom(ctx, "1")
	requireRoomOK(t, err)
	cp := &roompb.Checkpoint{
		Owner: &roompb.Owner{RoomId: "1", InstanceId: "进程甲", Epoch: 1}, BossId: boss.ID, TimestampMs: now.UnixMilli(),
		PreviousHp: boss.CurrentHP, CurrentHp: boss.CurrentHP, Parts: combatSnapshot(boss, NewTalentCombatState(), now.UnixMilli()).Parts,
	}
	for _, name := range names {
		session := joinSession(t, s, name)
		cp.Players = append(cp.Players, &roompb.DirtyPlayer{Nickname: name, SessionId: session.SessionID, MembershipVersion: session.MembershipVersion, State: &roompb.CombatState{}})
	}
	requireRoomOK(t, s.client.HSet(ctx, s.roomControlKey("1"), "instance", cp.Owner.InstanceId, "epoch", 1, "lease_until", now.Add(2*time.Minute).UnixMilli()).Err())
	return cp
}

func checkpointClick(t *testing.T, cp *roompb.Checkpoint, p *roompb.DirtyPlayer, ms, damage int64) {
	t.Helper()
	cp.Seq++
	cp.CurrentHp -= damage
	p.Clicks++
	p.Damage += damage
	p.LastClickMs, p.LastCombo = ms, p.LastCombo+1
	id := fmt.Sprintf("%d.%s", ms, uuid.NewString())
	part := cp.Parts[0]
	part.CurrentHp -= damage
	raw, err := proto.Marshal(&realtimepb.ClickAck{
		Delta: 1, ClickCount: p.Clicks, CommandId: id, AcceptedSeq: proto.Int64(cp.Seq), BossDamage: damage, MyBossDamage: p.Damage,
		CommittedSeq: proto.Int64(cp.PreviousSeq), Epoch: proto.Int64(int64(cp.Owner.Epoch)),
		PartStateDeltas: []*realtimepb.BossPartStateDelta{{X: part.X, Y: part.Y, BeforeHp: part.CurrentHp + damage, Damage: damage, AfterHp: part.CurrentHp, PartType: part.Kind}},
	})
	requireRoomOK(t, err)
	p.Receipts = append(p.Receipts, &roompb.Receipt{CommandId: id, AcceptedAtMs: ms, Seq: cp.Seq, X: part.X, Y: part.Y, Result: raw})
	if cp.CurrentHp == 0 {
		cp.DefeatedAtMs = ms
	}
}

func checkpointTask() TaskDefinition {
	return TaskDefinition{TaskID: "one", Title: "每日点击", TaskType: TaskTypeDaily, Status: TaskStatusActive, ConditionKind: TaskConditionDailyClicks, TargetValue: 2}
}

func commitCheckpoint(t *testing.T, s *Store, cp *roompb.Checkpoint, wantReplay bool) {
	t.Helper()
	again, err := s.commitRoomCheckpoint(t.Context(), cp)
	if err != nil || again != wantReplay {
		t.Fatalf("检查点 %d，重放 %v 期望 %v，错误 %v", cp.Seq, again, wantReplay, err)
	}
}

func TestRoomCheckpointReplayAndRecover(t *testing.T) {
	ctx := t.Context()
	s, db := newDirectoryFixture(t, 1)
	now := time.Date(time.Now().Year()+1, 2, 2, 0, 0, 1, 0, taskTimeLocation)
	db.SetTime(now)
	s.now = func() time.Time { return now }
	daily := checkpointTask()
	reader := &taskCheckpointReader{stubTaskDefinitionStore: stubTaskDefinitionStore{items: []TaskDefinition{daily}}}
	s.taskDefinitionStore = reader
	cp := checkpointFixture(t, s, now, "甲", "乙")
	requireRoomOK(t, s.client.HSet(ctx, s.roomControlKey("1"), "battle_shift_ms", 1234).Err())
	a, b := cp.Players[0], cp.Players[1]
	ms := now.UnixMilli()
	checkpointClick(t, cp, a, ms-2200, 1)
	checkpointClick(t, cp, b, ms-2000, 2)
	checkpointClick(t, cp, a, ms-1000, 3)
	checkpointClick(t, cp, a, ms, 4)
	// 一次流血只改变伤害与天赋，不累计点击或连击。
	cp.Seq++
	cp.CurrentHp -= 5
	cp.Parts[0].CurrentHp -= 5
	b.BleedTicks = 1
	b.Damage += 5
	b.BleedEvents = []*roompb.CombatEvent{{Message: "流血", ExtraDamage: 5}}
	a.State.OmenStacks = 2
	prev := s.taskProgressKey("甲", daily.TaskID, currentTaskCycleKey(daily, now.Add(-time.Hour)))
	today := s.taskProgressKey("甲", daily.TaskID, currentTaskCycleKey(daily, now))
	requireRoomOK(t, s.client.HSet(ctx, prev, "status", "claimed", "claimed_at", 1).Err())
	commitCheckpoint(t, s, cp, false)
	commitCheckpoint(t, s, proto.CloneOf(cp), true)
	if reader.calls != 1 {
		t.Fatalf("同一窗口应只读一次任务配置，实际 %d", reader.calls)
	}
	current, err := s.currentBossForRoom(ctx, "1")
	requireRoomOK(t, err)
	if current.CurrentHP != cp.CurrentHp || current.Parts[0].CurrentHP != cp.CurrentHp ||
		s.client.Get(ctx, s.totalVotesKey).Val() != "4" || s.client.HGet(ctx, s.userPrefix+"甲", "click_count").Val() != "3" ||
		s.client.ZScore(ctx, s.bossDamageKey(cp.BossId), "乙").Val() != 7 || s.client.ZScore(ctx, s.leaderboardKey, "乙").Val() != 1 ||
		s.client.LLen(ctx, s.talentEventQueueKey("乙", cp.BossId)).Val() != 1 {
		t.Fatal("检查点重发导致扣血、贡献、玩家点击、流血重复")
	}
	if s.client.HGet(ctx, prev, "progress").Val() != "1" || s.client.HGet(ctx, prev, "status").Val() != "claimed" ||
		s.client.HGet(ctx, today, "progress").Val() != "2" || s.client.HGet(ctx, today, "status").Val() != "completed_unclaimed" {
		t.Fatal("任务没有按真实受理时间跨日或已领取任务被重新打开")
	}
	state, err := s.GetTalentCombatState(ctx, "甲", cp.BossId)
	requireRoomOK(t, err)
	if s.client.HGet(ctx, s.roomControlKey("1"), "battle_clock_ms").Val() != strconv.FormatInt(ms, 10) ||
		s.client.HGet(ctx, s.talentCombatStateKey("甲", cp.BossId), "clock_shift").Val() != "1234" {
		t.Fatal("技能时间基准没有随检查点一并确认")
	}
	if state.OmenStacks != 2 || s.client.HGet(ctx, s.talentCombatStateKey("乙", cp.BossId), "last_combo").Val() != "1" {
		t.Fatal("天赋或连击状态丢失")
	}
	recovered, err := s.recentRoomReceipts(ctx, "1", cp.BossId)
	requireRoomOK(t, err)
	if len(recovered) != 2 || len(recovered[a.SessionId]) != 3 || !proto.Equal(recovered[a.SessionId][1], a.Receipts[1]) || !proto.Equal(recovered[b.SessionId][0], b.Receipts[0]) {
		t.Fatal("断线恢复没有隔离玩家、会话、攻击序号")
	}
	now = now.Add(74 * time.Second)
	db.FastForward(74 * time.Second)
	db.SetTime(now)
	recovered, err = s.recentRoomReceipts(ctx, "1", cp.BossId)
	requireRoomOK(t, err)
	if len(recovered) != 1 || len(recovered[a.SessionId]) != 1 || recovered[a.SessionId][0].Seq != 4 || len(recovered[a.SessionId][0].Result) != 0 {
		t.Fatal("滑动窗口未按受理时间淘汰", recovered)
	}
	next := proto.CloneOf(cp)
	next.PreviousHp, next.PreviousSeq, next.TimestampMs = cp.CurrentHp, cp.Seq, now.UnixMilli()
	next.Players = next.Players[:1]
	player := next.Players[0]
	player.Receipts = nil
	player.Clicks, player.Damage = 0, 0
	checkpointClick(t, next, player, now.UnixMilli(), 9)
	commitCheckpoint(t, s, next, false)
	hot, cold := s.checkpointReceiptKeys("1", cp.BossId)
	if s.client.HLen(ctx, cold).Val() != 2 || s.client.LLen(ctx, hot).Val() != 1 {
		t.Fatal("每次落库必须同步剪除过期收据")
	}
	db.FastForward(76 * time.Second)
	if s.client.Exists(ctx, hot, cold).Val() != 0 {
		t.Fatal("房间停止攻击后仍有永久收据")
	}
}

func TestRoomCheckpointInterruptedKill(t *testing.T) {
	s, _, now := setupSessionStore(t)
	*now = time.Now()
	ctx := t.Context()
	cp := checkpointFixture(t, s, *now, "甲")
	ms := now.Add(-5 * time.Second).UnixMilli()
	checkpointClick(t, cp, cp.Players[0], ms, 100)
	commitCheckpoint(t, s, cp, false)
	// 模拟 Lua 成功后 Go 退出，确认、发奖都还没执行。
	commitCheckpoint(t, s, cp, true)
	view, err := s.GetRoomSession(ctx, "甲")
	requireRoomOK(t, err)
	if view.Session == nil || view.Session.Phase != phaseIntermission || view.Session.StartedAt != ms || view.Session.DeadlineAt != ms+30000 || !view.Session.SettlementPending {
		t.Fatalf("击杀没有以真实击杀时间立即开启选择 %+v", view.Session)
	}
	for range 2 {
		requireRoomOK(t, s.recoverRoomSettlement(ctx, "1", cp.BossId))
	}
	commitCheckpoint(t, s, cp, true)
	if s.client.Get(ctx, s.totalBossKillsKey()).Val() != "1" || s.client.Get(ctx, s.bossRewardLockKey(cp.BossId)).Val() != roomRewardVersion+":1" ||
		s.client.HGet(ctx, s.roomControlKey("1"), "deadline_at").Val() != strconv.FormatInt(ms+30000, 10) {
		t.Fatal("确认包重试导致重复发奖或延长倒计时")
	}
}

func TestRoomCheckpointRejectsPartialCommit(t *testing.T) {
	for _, name := range []string{"租约失效", "后一个玩家会话变更", "旧成员版本", "旧代次", "终值错误", "篡改收据", "同编号跨批", "命令已过期", "玩家计数溢出", "总计数溢出", "末尾任务类型异常", "流血队列类型异常", "贡献榜异常", "指令重复", "未来批次"} {
		t.Run(name, func(t *testing.T) {
			ctx := t.Context()
			s, _, now := setupSessionStore(t)
			*now = time.Now()
			cp := checkpointFixture(t, s, *now, "甲", "乙")
			a, b := cp.Players[0], cp.Players[1]
			checkpointClick(t, cp, a, cp.TimestampMs, 1)
			checkpointClick(t, cp, b, cp.TimestampMs, 2)
			control := s.roomControlKey("1")
			daily := checkpointTask()
			s.taskDefinitionStore = &stubTaskDefinitionStore{items: []TaskDefinition{daily}}
			switch name {
			case "租约失效":
				requireRoomOK(t, s.client.HSet(ctx, control, "lease_until", 1).Err())
			case "后一个玩家会话变更":
				requireRoomOK(t, s.client.HSet(ctx, s.roomSessionKey("乙"), "id", "替换").Err())
			case "旧成员版本":
				b.MembershipVersion = "1.1"
			case "旧代次":
				cp.Owner.Epoch++
			case "终值错误":
				cp.Parts[0].CurrentHp++
			case "篡改收据":
				b.Receipts[0].Result = []byte("非法")
			case "同编号跨批":
				_, data := s.checkpointReceiptKeys("1", cp.BossId)
				id := checkpointReceiptID(b.SessionId, b.Receipts[0].CommandId)
				requireRoomOK(t, s.client.HSet(ctx, data, id, "旧收据").Err())
			case "命令已过期":
				b.Receipts[0].CommandId = "1000000000000." + uuid.NewString()
			case "玩家计数溢出":
				requireRoomOK(t, s.client.HSet(ctx, s.userPrefix+"乙", "click_count", math.MaxInt64).Err())
			case "总计数溢出":
				requireRoomOK(t, s.client.Set(ctx, s.totalVotesKey, math.MaxInt64-1, 0).Err())
			case "末尾任务类型异常":
				key := s.taskProgressKey("乙", daily.TaskID, currentTaskCycleKey(daily, *now))
				requireRoomOK(t, s.client.Set(ctx, key, "不是 HASH", 0).Err())
			case "流血队列类型异常":
				requireRoomOK(t, s.client.Set(ctx, s.talentEventQueueKey("乙", cp.BossId), "不是队列", 0).Err())
			case "贡献榜异常":
				requireRoomOK(t, s.client.ZAdd(ctx, s.bossDamageKey(cp.BossId), redis.Z{Score: 50, Member: "乙"}).Err())
			case "指令重复":
				b.Receipts[0].Seq = a.Receipts[0].Seq
			case "未来批次":
				cp.TimestampMs += 20000
			}
			total := s.client.Get(ctx, s.totalVotesKey).Val()
			if _, err := s.commitRoomCheckpoint(ctx, cp); err == nil {
				t.Fatal("应拒绝不完整检查点")
			}
			if s.client.HGet(ctx, control, "seq").Val() != "" || s.client.HGet(ctx, s.bossCurrentKeyForRoom("1"), "current_hp").Val() != "100" ||
				s.client.HGet(ctx, s.userPrefix+"甲", "click_count").Val() != "" || s.client.Get(ctx, s.totalVotesKey).Val() != total ||
				s.client.Exists(ctx, s.talentCombatStateKey("甲", cp.BossId), s.talentCombatStateIndexKey(cp.BossId)).Val() != 0 {
				t.Fatal("错误尾项导致先前玩家被部分写入")
			}
		})
	}
}

func TestRoomCheckpointConcurrentRetry(t *testing.T) {
	s, _, now := setupSessionStore(t)
	*now = time.Now()
	cp := checkpointFixture(t, s, *now, "甲")
	checkpointClick(t, cp, cp.Players[0], cp.TimestampMs, 5)
	ctx := t.Context()
	var applied atomic.Int32
	var group sync.WaitGroup
	for range 8 {
		group.Go(func() {
			replayed, err := s.commitRoomCheckpoint(ctx, cp)
			if err != nil {
				t.Error(err)
			} else if !replayed {
				applied.Add(1)
			}
		})
	}
	group.Wait()
	if applied.Load() != 1 || s.client.Get(ctx, s.totalVotesKey).Val() != "1" {
		t.Fatal("并发重复提交没有合并")
	}
	cp.Players[0].State.OmenStacks++
	if _, err := s.commitRoomCheckpoint(ctx, cp); !errors.Is(err, ErrRoomGenerationConflict) {
		t.Fatal("同序号但不同内容被误判成重放", err)
	}
}

func TestRoomCheckpointInterleavedSlots(t *testing.T) {
	ctx := t.Context()
	s, _, now := setupSessionStore(t)
	*now = time.Now()
	parts, err := encodeBossParts([]BossPart{
		{X: 3, Y: 1, MaxHP: 60, CurrentHP: 60, Type: PartTypeSoft, Alive: true},
		{X: 2, Y: 4, MaxHP: 40, CurrentHP: 40, Type: PartTypeArcane, DamageAffinity: PartDamageAffinityMagicOnly, Alive: true},
	})
	requireRoomOK(t, err)
	requireRoomOK(t, s.client.HSet(ctx, s.bossCurrentKeyForRoom("1"), "parts", parts).Err())
	cp := checkpointFixture(t, s, *now, "甲", "乙")
	a, b := cp.Players[0], cp.Players[1]
	ms := cp.TimestampMs
	checkpointClick(t, cp, a, ms, 2)
	checkpointClick(t, cp, b, ms, 2)
	// 两人交错造成相同伤害，期间一笔无手动回执的流血。
	cp.Seq++
	cp.CurrentHp -= 3
	cp.Parts[0].CurrentHp -= 3
	b.BleedTicks = 1
	b.Damage += 3
	checkpointClick(t, cp, a, ms, 0)
	checkpointClick(t, cp, b, ms, 2)
	// 魔法专属部位首笔物理伤害为零，随后触发多段伤害，重复命中同一格。
	r := a.Receipts[1]
	ack := new(realtimepb.ClickAck)
	requireRoomOK(t, proto.Unmarshal(r.Result, ack))
	r.X, r.Y = 2, 4
	ack.PartStateDeltas = []*realtimepb.BossPartStateDelta{
		{X: 2, Y: 4, BeforeHp: 40, AfterHp: 40, PartType: string(PartTypeArcane)},
		{X: 2, Y: 4, BeforeHp: 40, AfterHp: 39, Damage: 1, PartType: string(PartTypeArcane)},
		{X: 2, Y: 4, BeforeHp: 39, AfterHp: 37, Damage: 2, PartType: string(PartTypeArcane)},
	}
	ack.BossDamage = 3
	ack.MyBossDamage += 3
	r.Result, err = proto.Marshal(ack)
	requireRoomOK(t, err)
	cp.CurrentHp -= 3
	cp.Parts[1].CurrentHp -= 3
	a.Damage += 3
	checkpointClick(t, cp, a, ms, 0)
	// 总伤害、个人贡献和结尾血量都正确，但分段顺序非法。
	bad := proto.CloneOf(cp)
	ack.PartStateDeltas[1].BeforeHp++
	ack.PartStateDeltas[1].AfterHp++
	bad.Players[0].Receipts[1].Result, err = proto.Marshal(ack)
	requireRoomOK(t, err)
	if _, err = s.commitRoomCheckpoint(ctx, bad); !errors.Is(err, ErrRoomCommandConflict) {
		t.Fatal("单格出现凭空回血仍被落盘", err)
	}
	commitCheckpoint(t, s, cp, false)
	if db := s.client; db.Get(ctx, s.totalVotesKey).Val() != "5" || db.ZScore(ctx, s.bossDamageKey(cp.BossId), "甲").Val() != 5 ||
		db.ZScore(ctx, s.bossDamageKey(cp.BossId), "乙").Val() != 7 {
		t.Fatal("纯魔法零伤害、重复命中、流血穿插时归属错误")
	}
}

func TestRoomCheckpointColdReplay(t *testing.T) {
	s, db := newDirectoryFixture(t, 1)
	ctx := t.Context()
	now := time.Now()
	db.SetTime(now)
	cp := checkpointFixture(t, s, now, "甲")
	p := cp.Players[0]
	checkpointClick(t, cp, p, cp.TimestampMs, 3)
	commitCheckpoint(t, s, cp, false)
	first := p.Receipts[0]
	now = now.Add(9 * time.Second)
	db.FastForward(9 * time.Second)
	db.SetTime(now)
	history, err := s.recentRoomReceipts(ctx, "1", cp.BossId)
	requireRoomOK(t, err)
	got := history[p.SessionId]
	if len(got) != 1 || got[0].CommandId != first.CommandId || got[0].Seq != first.Seq || got[0].AcceptedAtMs != first.AcceptedAtMs ||
		got[0].X != first.X || got[0].Y != first.Y || len(got[0].Result) != 0 {
		t.Fatal("冷回执必须保留原命令、时间、序号和坐标")
	}
	commitCheckpoint(t, s, cp, true)
	cp.PreviousSeq, cp.PreviousHp, cp.TimestampMs = cp.Seq, cp.CurrentHp, now.UnixMilli()
	p.Clicks, p.Damage, p.Receipts = 0, 0, nil
	checkpointClick(t, cp, p, cp.TimestampMs, 3)
	ack := new(realtimepb.ClickAck)
	requireRoomOK(t, proto.Unmarshal(p.Receipts[0].Result, ack))
	ack.CommandId, ack.ClickCount = first.CommandId, 2
	p.Receipts[0].CommandId = first.CommandId
	p.Receipts[0].Result, err = proto.Marshal(ack)
	requireRoomOK(t, err)
	if _, err := s.commitRoomCheckpoint(ctx, cp); !errors.Is(err, ErrRoomCommandConflict) ||
		s.client.Get(ctx, s.totalVotesKey).Val() != "1" || s.client.ZScore(ctx, s.bossDamageKey(cp.BossId), "甲").Val() != 3 {
		t.Fatal("相同命令以新序号重发后重复计数", err)
	}
}

func TestRoomCheckpointHotByteBudget(t *testing.T) {
	s, db := newDirectoryFixture(t, 1)
	ctx := t.Context()
	now := time.Now()
	db.SetTime(now)
	cp := checkpointFixture(t, s, now, "甲")
	p := cp.Players[0]
	// 两批完整结果总计超过 2 MiB，保留尾部的单条回执不能因为批量裁剪被清掉。
	for range 2 {
		cp.PreviousSeq, cp.PreviousHp = cp.Seq, cp.CurrentHp
		p.Clicks, p.Damage, p.Receipts = 0, 0, nil
		for range 96 {
			checkpointClick(t, cp, p, cp.TimestampMs, 1)
			r := p.Receipts[len(p.Receipts)-1]
			ack := new(realtimepb.ClickAck)
			requireRoomOK(t, proto.Unmarshal(r.Result, ack))
			for range 24 {
				ack.TalentEvents = append(ack.TalentEvents, &realtimepb.TalentTriggerEvent{Message: strings.Repeat("a", 500)})
			}
			var err error
			r.Result, err = proto.Marshal(ack)
			requireRoomOK(t, err)
		}
		commitCheckpoint(t, s, cp, false)
	}
	hot, cold := s.checkpointReceiptKeys("1", cp.BossId)
	bytes, err := s.client.HGet(ctx, s.roomControlKey("1"), "hot_receipt_bytes").Int64()
	requireRoomOK(t, err)
	if bytes <= 0 || bytes > checkpointHotBytes || s.client.LLen(ctx, hot).Val() >= 192 || s.client.HLen(ctx, cold).Val() != 192 {
		t.Fatal("热点回执容量与去重记录数量不匹配", bytes)
	}
	byID, err := s.recentRoomReceipts(ctx, "1", cp.BossId)
	requireRoomOK(t, err)
	items := byID[p.SessionId]
	if len(items) != 192 || len(items[0].Result) != 0 || len(items[191].Result) == 0 {
		t.Fatal("尾部回执丢失或未按字节上限降级")
	}
	held := 0
	for _, r := range items {
		if len(r.Result) > 0 {
			held += proto.Size(r)
		}
	}
	if held > checkpointHotBytes {
		t.Fatal("恢复时未限制完整回执编码长度", held)
	}
}

type taskCheckpointReader struct {
	stubTaskDefinitionStore
	calls int
}

func (r *taskCheckpointReader) ListTaskDefinitions(ctx context.Context) ([]TaskDefinition, error) {
	r.calls++
	return r.stubTaskDefinitionStore.ListTaskDefinitions(ctx)
}
