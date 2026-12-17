package core

import (
	"context"
	"errors"
	"fmt"
	"testing"
	"time"

	"github.com/google/uuid"
	"google.golang.org/grpc"
	"google.golang.org/protobuf/proto"

	"long/internal/realtimepb"
	"long/internal/roompb"
)

func marshalTestBoss(boss *Boss) ([]byte, error) {
	data := &realtimepb.BossStatic{Id: boss.ID, RoomId: boss.RoomID, Name: boss.Name, MaxHp: boss.MaxHP}
	for _, p := range boss.Parts {
		data.Parts = append(data.Parts, &realtimepb.BossPartStatic{X: int32(p.X), Y: int32(p.Y), Type: string(p.Type), DamageAffinity: string(p.DamageAffinity), MaxHp: p.MaxHP, Armor: p.Armor})
	}
	return proto.Marshal(data)
}

func TestShiftBattleTimers(t *testing.T) {
	m := &roompb.BattleMember{LastClickMs: 11500, LastCombo: 17, BannedUntilMs: 14000, State: &roompb.CombatState{
		Bleeds:            map[string]*roompb.CombatBleed{"0,0": {StartedAtMs: 11000, NextTickAtMs: 11700, EndsAtMs: 14200, DurationMs: 3200}},
		SilverStormEndsAt: 21, SkinnerParts: map[string]int64{"1": 18}, JudgmentDayUsed: map[string]int64{"2": 8},
		MagicEchoExpiresAt: 16, MagicUltimateCooldownAt: 30, MagicUltimateCooldown: 20,
	}}
	shiftBattleTimers(m, 5300)
	state := m.State
	bleed := state.Bleeds["0,0"]
	if m.LastClickMs != 16800 || m.LastCombo != 17 || m.BannedUntilMs != 14000 || bleed.StartedAtMs != 16300 ||
		bleed.NextTickAtMs != 17000 || bleed.EndsAtMs != 19500 || bleed.DurationMs != 3200 ||
		state.SilverStormEndsAt != 26 || state.SkinnerParts["1"] != 23 || state.JudgmentDayUsed["2"] != 13 ||
		state.MagicEchoExpiresAt != 21 || state.MagicUltimateCooldownAt != 35 || state.MagicUltimateCooldown != 20 || state.LastFinalCutAt != 0 {
		t.Fatalf("暂停时间不一致或计数、惩罚发生变化 %v", m)
	}
}

func testBattleCommand() string {
	return fmt.Sprintf("%d.%s", time.Now().UnixMilli(), uuid.NewString())
}

func TestDirectBattleRecovery(t *testing.T) {
	ctx := t.Context()
	db, _ := roomLoadDB(t)
	s, ids := prepareRoomLoad(t, db, 1)
	manager, root := startDirectLoadManager(t, s)
	const nick = "恢复战士"
	if _, err := s.IssueBattleTicket(ctx, nick, "本机"); !errors.Is(err, ErrBattleLocked) {
		t.Fatalf("未入房获得票据 %v", err)
	}
	session := joinSession(t, s, nick)
	if s.RoomsReady(ctx) {
		t.Fatal("尚未安装战斗快照就通过了发布验收")
	}
	connect := func() (*directLoadSocket, *realtimepb.BattleSnapshot, BattleTicket) {
		ticket, err := s.IssueBattleTicket(ctx, nick, "本机")
		requireRoomOK(t, err)
		if ticket.BossID != ids[0] || ticket.SessionID != session.SessionID || ticket.Ticket == "" {
			t.Fatal("票据身份不符")
		}
		socket, snapshot, err := dialDirectLoad(ctx, root, ticket)
		requireRoomOK(t, err)
		t.Cleanup(func() { _ = socket.Close() })
		return socket, snapshot, ticket
	}
	socket, before, ticket := connect()
	if !s.RoomsReady(ctx) {
		t.Fatal("战斗快照安装后仍未就绪")
	}
	if extra, _, err := dialDirectLoad(ctx, root, ticket); err == nil {
		_ = extra.Close()
		t.Fatal("同一票据可以重用")
	}
	cmd := testBattleCommand()
	first, err := socket.click(cmd, 1)
	requireRoomOK(t, err)
	if first.GetAcceptedSeq() != before.AcceptedSeq+1 || first.GetCommittedSeq() != before.CommittedSeq || first.BossDamage <= 0 {
		t.Fatalf("受理与提交未分开 %v", first)
	}
	if _, err = s.ClickRoomButton(ctx, "boss-part:0-0", nick, RoomClick{RoomID: "1", BossID: ticket.BossID, SessionID: session.SessionID, CommandID: testBattleCommand()}); !errors.Is(err, ErrBattleLocked) {
		t.Fatalf("Go 仍可提交房间攻击 %v", err)
	}
	current, err := s.currentBossForRoom(ctx, "1")
	requireRoomOK(t, err)
	if current.CurrentHP != before.BossRuntime.CurrentHp {
		t.Fatal("普通攻击未经同步已写 Redis")
	}
	// 此处刻意不开后台循环，验证仅等待一次 Next 即可拿到全批。
	changed, again, err := s.syncBattle(ctx, "1", ticket.BossID)
	requireRoomOK(t, err)
	if !changed || !again {
		t.Fatal("同步后未继续订阅房间")
	}
	second, err := socket.click(testBattleCommand(), 2)
	requireRoomOK(t, err)
	if second.GetAcceptedSeq() != first.GetAcceptedSeq()+1 {
		t.Fatal("第二次攻击未被受理")
	}
	// 丢失尚未入库的第二击，再用同一成员身份连接新进程。
	manager.Invalidate("1", ticket.Epoch)
	requireRoomOK(t, manager.OpenRoom(ctx, "1"))
	if s.RoomsReady(ctx) {
		t.Fatal("新进程沿用旧代次的就绪状态")
	}
	restored, after, newTicket := connect()
	if !s.RoomsReady(ctx) {
		t.Fatal("恢复本代次快照后仍未就绪")
	}
	if after.TalentCombatState == nil || after.ComboCount != 0 || after.ComboRemainingMs != 0 {
		t.Fatal("技能未同步或过期连击在重启时复活")
	}
	if newTicket.Epoch <= ticket.Epoch || after.CommittedSeq != first.GetAcceptedSeq() || after.AcceptedSeq != after.CommittedSeq ||
		after.BossRuntime.CurrentHp != before.BossRuntime.CurrentHp-first.BossDamage {
		t.Fatalf("房间未恢复到最近一次提交 seq=%d hp=%d", after.CommittedSeq, after.BossRuntime.CurrentHp)
	}
	retry, err := restored.click(cmd, 1)
	requireRoomOK(t, err)
	if retry.GetAcceptedSeq() != first.GetAcceptedSeq() || retry.ClickCount != first.ClickCount {
		t.Fatal("恢复后重复攻击多记一次")
	}
	final, err := restored.click(testBattleCommand(), 1)
	requireRoomOK(t, err)
	if final.ClickCount != first.ClickCount+1 {
		t.Fatalf("个人计数恢复错误 %d", final.ClickCount)
	}
	requireRoomOK(t, s.FlushDirectBattles(ctx))
	current, err = s.currentBossForRoom(ctx, "1")
	requireRoomOK(t, err)
	if current.CurrentHP != after.BossRuntime.CurrentHp-final.BossDamage || db.HGet(ctx, s.userPrefix+nick, "click_count").Val() != fmt.Sprint(final.ClickCount) {
		t.Fatal("停机前未完成最后的批次")
	}
	if _, err = s.IssueBattleTicket(ctx, nick, "本机"); err == nil {
		t.Fatal("停机后仍能领票")
	}
}

type lostConfirm struct {
	roompb.DirectClient
	attempts int
}

func (c *lostConfirm) Confirm(ctx context.Context, ack *roompb.CheckpointAck, opts ...grpc.CallOption) (*roompb.BattleProgress, error) {
	c.attempts++
	progress, err := c.DirectClient.Confirm(ctx, ack, opts...)
	if err == nil && c.attempts == 1 {
		return nil, context.DeadlineExceeded
	}
	return progress, err
}

func TestDirectBattleCloseFlushAndLostConfirm(t *testing.T) {
	ctx := t.Context()
	db, _ := roomLoadDB(t)
	s, ids := prepareRoomLoad(t, db, 1)
	_, root := startDirectLoadManager(t, s)
	const name = "关房测试"
	joinSession(t, s, name)
	ticket, err := s.IssueBattleTicket(ctx, name, "local")
	requireRoomOK(t, err)
	socket, before, err := dialDirectLoad(ctx, root, ticket)
	requireRoomOK(t, err)
	defer socket.Close()
	room, ctrl := "1", s.roomControlKey("1")
	gen, err := db.HGet(ctx, ctrl, "generation").Result()
	requireRoomOK(t, err)
	if err := s.SetRoomDesiredState(ctx, room, false, gen+"0", "过期操作"); !errors.Is(err, ErrRoomGenerationConflict) {
		t.Fatalf("过期关房命令被接受 %v", err)
	}
	first, err := socket.click(testBattleCommand(), 1)
	requireRoomOK(t, err)
	b := s.serialRoom(room).battle
	// 先封存第一批，不确认，再增加第二批。关房时二者必须全部确认。
	if cp, err := b.next(ctx, false); err != nil || cp.Seq != first.GetAcceptedSeq() {
		t.Fatalf("第一批未封存 %v", err)
	}
	second, err := socket.click(testBattleCommand(), 2)
	requireRoomOK(t, err)
	loss := &lostConfirm{DirectClient: b.client}
	b.client = loss
	for range 2 {
		requireRoomOK(t, s.SetRoomDesiredState(ctx, room, false, gen, "关房一次"))
	}
	after, err := s.currentBossForRoom(ctx, "1")
	requireRoomOK(t, err)
	if loss.attempts != 3 || after.ID != ids[0] || after.CurrentHP != before.BossRuntime.CurrentHp-first.BossDamage-second.BossDamage ||
		db.HGet(ctx, s.userPrefix+name, "click_count").Val() != "2" || db.HGet(ctx, ctrl, "state").Val() != "closed" {
		t.Fatalf("关服收尾未按顺序提交两批，确认次数 %d", loss.attempts)
	}
	view, err := s.GetRoomSession(ctx, name)
	requireRoomOK(t, err)
	if view.Session != nil || s.serialRoom(room).battle != nil {
		t.Fatal("关房后遗留战斗会话")
	}
}

func TestDirectBattleRejoinSameBoss(t *testing.T) {
	ctx := t.Context()
	db, _ := roomLoadDB(t)
	s, _ := prepareRoomLoad(t, db, 1)
	_, root := startDirectLoadManager(t, s)
	join := func(name string) (*directLoadSocket, *realtimepb.BattleSnapshot) {
		t.Helper()
		joinSession(t, s, name)
		ticket, err := s.IssueBattleTicket(ctx, name, "local")
		requireRoomOK(t, err)
		c, snapshot, err := dialDirectLoad(ctx, root, ticket)
		requireRoomOK(t, err)
		t.Cleanup(func() { _ = c.Close() })
		return c, snapshot
	}
	first, before := join("原贡献者")
	hit, err := first.click(testBattleCommand(), 1)
	requireRoomOK(t, err)
	for _, open := range []bool{false, true} {
		gen, err := db.HGet(ctx, s.roomControlKey("1"), "generation").Result()
		requireRoomOK(t, err)
		requireRoomOK(t, s.SetRoomDesiredState(ctx, "1", open, gen, testBattleCommand()))
	}
	guest, next := join("新队友")
	if before.BossStatic.Id != next.BossStatic.Id {
		t.Fatal("重开后首领实例改变")
	}
	out, err := guest.read()
	requireRoomOK(t, err)
	if rank := out.GetRank(); rank == nil || rank.Count != 1 || len(rank.Entries) != 1 || rank.Entries[0].Damage != hit.MyBossDamage {
		t.Errorf("新队友没有看到已提交的榜单 %v", rank)
	}
	back, snapshot := join("原贡献者")
	if snapshot.GetMyBossStats().GetDamage() != hit.MyBossDamage {
		t.Errorf("新会话未恢复同一首领的历史贡献 %v", snapshot.GetMyBossStats())
	}
	ack, err := back.click(testBattleCommand(), 1)
	requireRoomOK(t, err)
	if ack.MyBossDamage != hit.MyBossDamage+ack.BossDamage || ack.BossLeaderboardCount != 1 {
		t.Fatalf("原贡献者的累计伤害或榜单人数异常 %d %d", ack.MyBossDamage, ack.BossLeaderboardCount)
	}
}

func TestDirectBattleSharedRecoveryClock(t *testing.T) {
	ctx := t.Context()
	s, db := newDirectoryFixture(t, 1)
	now := time.Now().Truncate(time.Second)
	db.SetTime(now)
	s.now = func() time.Time { return now }
	cp := checkpointFixture(t, s, now, "甲", "乙")
	s.EnableDirectBattles(nil, marshalTestBoss, nil)
	s.SetRoomLifecycle(renewingRunner{roomTestRunner: s.roomLifecycle.(*roomTestRunner), epoch: 1})
	original := now.UnixMilli()
	b := &battleStream{owner: cp.Owner, boss: &Boss{ID: cp.BossId}, generation: "1"}
	requireRoomOK(t, s.recordBattleClock(ctx, b, original))
	for i, p := range cp.Players {
		checkpointClick(t, cp, p, original-100+int64(i), 5)
		p.State.OmenStacks = int32(i + 1)
		p.State.SilverStormEndsAt = now.Unix() + 6
		p.State.JudgmentDayUsed = map[string]int64{"0:0": now.Unix() - 1}
		p.State.Bleeds = map[string]*roompb.CombatBleed{"0:0": {StartedAtMs: original - 100, NextTickAtMs: original + 100, EndsAtMs: original + 2400, DurationMs: 2500, TickIntervalMs: 200, TotalDamage: 24, TotalTicks: 12}}
	}
	commitCheckpoint(t, s, cp, false)
	b.seq = cp.Seq
	members, err := s.client.HGetAll(ctx, s.roomMembersKey("1")).Result()
	requireRoomOK(t, err)
	b.boss, err = s.currentBossForRoom(ctx, "1")
	requireRoomOK(t, err)
	for _, elapsed := range []int64{3000, 11000} {
		now = time.UnixMilli(original + elapsed)
		db.SetTime(now)
		b.shift = elapsed
		players, err := s.battleMembers(ctx, b, members, nil, nil)
		requireRoomOK(t, err)
		if len(players) != 2 {
			t.Fatal("恢复时遗漏其他玩家")
		}
		for _, p := range players {
			effect := p.State.Bleeds["0:0"]
			if effect == nil || effect.NextTickAtMs-now.UnixMilli() != 100 || effect.EndsAtMs-now.UnixMilli() != 2400 ||
				p.State.SilverStormEndsAt-now.Unix() != 6 || p.State.JudgmentDayUsed["0:0"] != now.Unix()-1 ||
				p.LastCombo != 1 || p.State.OmenStacks != map[string]int32{"甲": 1, "乙": 2}[p.Nickname] {
				t.Fatalf("第二次恢复重置了 %s 的计时或触发状态 %v", p.Nickname, p.State)
			}
		}
		requireRoomOK(t, s.recordBattleClock(ctx, b, now.UnixMilli()))
	}
	previous := proto.CloneOf(cp.Owner)
	previous.Epoch++
	b.owner = previous
	if err := s.recordBattleClock(ctx, b, now.UnixMilli()+10000); !errors.Is(err, ErrRoomGenerationConflict) {
		t.Fatal("过期进程覆盖了时钟")
	}
}
