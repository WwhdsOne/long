package core

import (
	"errors"
	"testing"
	"time"
)

func TestRoomHotCommitsWithOneBatch(t *testing.T) {
	s, now, player := startCombatStore(t)
	ctx := t.Context()
	second := joinSession(t, s, "乙")
	var trips loadRedisTrips
	s.client.AddHook(&trips)
	hit := func(nick string, session *RoomSession) ClickResult {
		t.Helper()
		result, err := s.ClickRoomButton(ctx, "boss-part:0-0", nick, attackID(*now, session.BossID, session.SessionID))
		requireRoomOK(t, err)
		return result
	}
	first := hit("甲", player)
	first.Boss.Parts[0].CurrentHP = 0
	first.TalentCombatState.OmenStacks = 19
	other := hit("乙", second)
	trips.n.Store(0)
	result := hit("甲", player)
	if n := trips.n.Load(); n != 1 {
		t.Fatalf("连续攻击需要 %d 批 Redis 请求，期望只提交一批", n)
	}
	if result.UserStats.ClickCount != 2 || result.Boss.CurrentHP != 100-first.BossDamage-other.BossDamage-result.BossDamage || result.TalentCombatState.OmenStacks == 19 {
		t.Fatal("上一次返回值被修改后影响了已提交状态", result)
	}
	if n := s.client.HGet(ctx, s.talentCombatStateKey("甲", player.BossID), "last_combo").Val(); n != "2" {
		t.Fatalf("不同会话的连击混用，实际 %s", n)
	}
}

func TestRoomHotValidatesAuthority(t *testing.T) {
	s, now, player := startCombatStore(t)
	ctx := t.Context()
	attack := func(req RoomClick) (ClickResult, error) {
		return s.ClickRoomButton(ctx, "boss-part:0-0", "甲", req)
	}
	next := func() RoomClick { return attackID(*now, player.BossID, player.SessionID) }
	initial := next()
	// 每击独立判定暴击，只累计成功的新命令。
	hit := func(req RoomClick) int64 {
		t.Helper()
		result, err := attack(req)
		requireRoomOK(t, err)
		if result.Replayed || result.BossDamage <= 0 {
			t.Fatal("新命令没有独立生效", result)
		}
		return result.BossDamage
	}
	damage := hit(initial) + hit(next())
	reply, err := attack(initial)
	requireRoomOK(t, err)
	if !reply.Replayed || reply.UserStats.ClickCount != 1 {
		t.Fatal("早期收据重放错误", reply)
	}
	damage += hit(next())
	ban := s.accountRiskBanKey("甲")
	requireRoomOK(t, s.client.Set(ctx, ban, now.Unix()+60, time.Minute).Err())
	if _, err = attack(next()); !errors.Is(err, ErrAccountRiskBanned) {
		t.Fatalf("缓存绕过封禁 %v", err)
	}
	requireRoomOK(t, s.client.Del(ctx, ban).Err())
	damage += hit(next())
	// 管理操作在提交前切断了成员索引。旧缓存永远不能越权落账。
	requireRoomOK(t, s.client.HDel(ctx, s.roomMembersKey("1"), "甲").Err())
	if _, err = attack(next()); !errors.Is(err, ErrBattleLocked) {
		t.Fatalf("已失效成员仍然可写 %v", err)
	}
	if hp, e := s.client.HGet(ctx, s.bossCurrentKeyForRoom("1"), "current_hp").Int64(); e != nil || hp != 100-damage {
		t.Fatalf("重放、封禁或成员变更导致额外扣血 %v 实际 %d 期望 %d", e, hp, 100-damage)
	}
	if seq := s.client.HGet(ctx, s.roomControlKey("1"), "seq").Val(); seq != "4" {
		t.Fatal("应只有四次有效提交", seq)
	}
}

func TestRoomHotReloadsChangedCombatState(t *testing.T) {
	s, now, player := startCombatStore(t)
	ctx := t.Context()
	attack := func() ClickResult {
		t.Helper()
		result, err := s.ClickRoomButton(ctx, "boss-part:0-0", "甲", attackID(*now, player.BossID, player.SessionID))
		requireRoomOK(t, err)
		return result
	}
	first := attack()
	state := NewTalentCombatState()
	state.OmenStacks = 7
	requireRoomOK(t, s.SaveTalentCombatState(ctx, "甲", player.BossID, state))
	second := attack()
	if second.TalentCombatState.OmenStacks != 7 || second.UserStats.ClickCount != 2 ||
		second.Boss.CurrentHP != 100-first.BossDamage-second.BossDamage {
		t.Fatalf("快照变化后未按权威记录恢复 %+v", second)
	}
	if seq := s.client.HGet(ctx, s.roomControlKey("1"), "seq").Val(); seq != "2" {
		t.Fatal("无效候选推进序号", seq)
	}
}
