package core

import (
	"errors"
	"fmt"
	"github.com/google/uuid"
	"testing"
	"time"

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
	restored, after, newTicket := connect()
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
