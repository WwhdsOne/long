package core

import (
	"context"
	"errors"
	"slices"
	"sync"
)

// 快照与同房命令共享一把锁。权威脚本每次仍核对租约、场次、成员、封禁和原状态。
type roomSerial struct {
	sync.Mutex
	hot    roomHot
	battle *battleStream
}

func (s *Store) serialRoom(id string) *roomSerial {
	v, ok := s.roomLocks.Load(id)
	if !ok {
		v, _ = s.roomLocks.LoadOrStore(id, new(roomSerial))
	}
	return v.(*roomSerial)
}

type roomHot struct {
	boss    Boss
	epoch   uint64
	seq     int64
	players map[string]hotPlayer
}

type hotPlayer struct {
	nickname, commandID string
	state               []byte
	clickMS, combo      int64
}

var errReloadBattle = errors.New("战斗快照已变化")

func copyBattleBoss(b *Boss) *Boss {
	cloned := *b
	cloned.Parts = slices.Clone(b.Parts)
	return &cloned
}

func (h *roomHot) remember(a *battleCommit) {
	if a.result.Replayed || a.reply.Output.Defeated || a.reply.Owner.Epoch == 0 {
		*h = roomHot{}
		return
	}
	if h.seq != a.cmd.PreviousSeq || h.epoch != a.reply.Owner.Epoch || h.boss.ID != a.result.Boss.ID {
		*h = roomHot{}
	}
	h.boss = *copyBattleBoss(a.result.Boss)
	h.epoch, h.seq = a.reply.Owner.Epoch, a.reply.Seq
	// 只保留近期会话。大状态与定时伤害一律读权威记录，控制单房最坏内存。
	if a.issued == 0 || len(a.savedState) > 4096 || a.hasRisk {
		delete(h.players, a.sid)
		return
	}
	if h.players == nil {
		h.players = make(map[string]hotPlayer)
	} else if _, exists := h.players[a.sid]; !exists && len(h.players) >= 512 {
		// 只淘汰一个会话，避免到达容量时整房同时回源。
		for sid := range h.players {
			delete(h.players, sid)
			break
		}
	}
	h.players[a.sid] = hotPlayer{nickname: a.nickname, commandID: a.cmd.CommandId, state: a.savedState, clickMS: a.cmd.Input.NowMs, combo: a.reply.Output.ComboCount}
}

func (s *Store) reuseBattle(ctx context.Context, h *roomHot, a *battleCommit, req RoomClick, x, y int) (*Boss, *TalentCombatState) {
	if a.issued == 0 || h.boss.ID != req.BossID || h.epoch == 0 || h.epoch != s.RoomEpoch(ctx, a.room) || !s.roomLifecycle.Ready(ctx, a.room) {
		return nil, nil
	}
	p, ok := h.players[req.SessionID]
	if !ok || p.nickname != a.nickname || p.commandID == a.cmd.CommandId {
		return nil, nil
	}
	// 目标已死仍可能是过往的成功命令，读取原回执后再判错。
	if target := findBossPartIndex(h.boss.Parts, x, y); target < 0 || !h.boss.Parts[target].Alive {
		return nil, nil
	}
	state, err := decodeTalentCombatState(p.state)
	if err != nil {
		return nil, nil
	}
	a.sid, a.expected = req.SessionID, p.state
	a.cmd.SessionId, a.cmd.PreviousSeq = a.sid, h.seq
	a.cmd.LastClickMs, a.cmd.LastCombo = p.clickMS, p.combo
	return copyBattleBoss(&h.boss), state
}
