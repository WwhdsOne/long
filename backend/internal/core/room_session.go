package core

import (
	"context"
	"crypto/rand"
	"errors"
	"slices"
	"strings"

	"github.com/redis/go-redis/v9"
	"github.com/vmihailenco/msgpack/v5"
)

const (
	phaseIdle         = "idle"
	phaseFighting     = "fighting"
	phaseSettling     = "settling"
	phaseIntermission = "intermission"
	phaseAwaiting     = "awaiting_settlement"
)

type RoomSession struct {
	SessionID         string `json:"sessionId"`
	MembershipVersion string `json:"membershipVersion"`
	RoomID            string `json:"roomId"`
	BossID            string `json:"bossId"`
	Phase             string `json:"phase"`
	WindowID          string `json:"windowId,omitempty"`
	StartedAt         int64  `json:"startedAt,omitempty"`
	DeadlineAt        int64  `json:"deadlineAt,omitempty"`
	Choice            string `json:"choice"`
	SettlementPending bool   `json:"settlementPending"`
}

type RoomSessionView struct {
	CurrentRoomID string       `json:"currentRoomId"`
	Session       *RoomSession `json:"session"`
	ServerTime    int64        `json:"serverTime"`
}

type frozenRoomStats struct {
	Stats   CombatStats
	Talents *TalentState
}
type cachedRoomStats struct {
	nickname string
	stats    CombatStats
	talents  *CompiledTalentSet
}

// 入房 WATCH 同一组版本号。属性变更与冻结快照只能有一方先提交，锁没有空闲过期时间。
func (s *Store) execBattleWrite(ctx context.Context, nickname string, pipe redis.Pipeliner, salvage ...string) error {
	if s.roomLifecycle == nil {
		_, err := pipe.Exec(ctx)
		return err
	}
	session := s.roomSessionKey(nickname)
	revision := s.roomRevisionKey(nickname)
	err := s.client.Watch(ctx, func(tx *redis.Tx) error {
		locked, err := tx.Exists(ctx, session).Result()
		if err != nil {
			return err
		}
		if locked != 0 {
			if len(salvage) == 0 {
				return ErrBattleLocked
			}
			equipped, err := tx.HVals(ctx, s.loadoutKey(nickname)).Result()
			if err != nil {
				return err
			}
			for _, id := range equipped {
				if slices.Contains(salvage, id) {
					return ErrBattleLocked
				}
			}
		}
		_, err = tx.TxPipelined(ctx, func(batch redis.Pipeliner) error {
			if err := batch.BatchProcess(ctx, pipe.Cmds()...); err != nil {
				return err
			}
			batch.Incr(ctx, revision)
			return nil
		})
		return err
	}, session, revision, s.loadoutKey(nickname))
	if errors.Is(err, redis.TxFailedErr) {
		return ErrBattleLocked
	}
	return err
}

func (s *Store) GetRoomSession(ctx context.Context, nickname string) (RoomSessionView, error) {
	view := RoomSessionView{CurrentRoomID: hallRoomID, ServerTime: s.now().UnixMilli()}
	nickname = strings.TrimSpace(nickname)
	if nickname == "" {
		return view, nil
	}
	if s.roomLifecycle == nil {
		room, err := s.ResolvePlayerRoom(ctx, nickname)
		view.CurrentRoomID = room
		return view, err
	}
	values, err := s.client.HMGet(ctx, s.roomSessionKey(nickname), "id", "room_id", "version", "generation", "choice_window").Result()
	if err != nil {
		return view, err
	}
	room := stringValue(values, 1)
	if !s.isKnownRoom(room) || stringValue(values, 0) == "" {
		return view, nil
	}
	control, err := s.client.HGetAll(ctx, s.roomControlKey(room)).Result()
	if err != nil {
		return view, err
	}
	view.CurrentRoomID = room
	view.Session = &RoomSession{SessionID: stringValue(values, 0), RoomID: room, MembershipVersion: stringValue(values, 2),
		BossID: control["boss_id"], Phase: control["phase"], WindowID: control["window_id"],
		StartedAt: int64FromString(control["started_at"]), DeadlineAt: int64FromString(control["deadline_at"])}
	if control["generation"] != stringValue(values, 3) || control["desired"] != "1" {
		// 仍有写入屏障时不能对玩家虚报已安全离房。
		view.Session.Phase = phaseSettling
		view.Session.WindowID = ""
		view.Session.DeadlineAt = 0
		return view, nil
	}
	view.Session.SettlementPending = control["phase"] == phaseSettling || view.Session.WindowID != "" && control["settled_boss"] != view.Session.BossID
	if view.Session.WindowID != "" && stringValue(values, 4) == view.Session.WindowID {
		view.Session.Choice = "continue"
	}
	return view, nil
}

func (s *Store) enterBattleRoom(ctx context.Context, nickname, roomID string) (RoomSwitchResult, error) {
	if err := s.initRoomRegistry(ctx); err != nil {
		return RoomSwitchResult{}, err
	}
	if isHallRoomID(roomID) {
		roomID = hallRoomID
	}
	view, err := s.GetRoomSession(ctx, nickname)
	if err != nil {
		return RoomSwitchResult{}, err
	}
	if view.CurrentRoomID != roomID {
		if view.Session != nil {
			return RoomSwitchResult{}, ErrBattleLocked
		}
		if err := s.admitRoomMember(ctx, nickname, roomID); err != nil {
			return RoomSwitchResult{}, err
		}
	}
	list, err := s.ListRooms(ctx, nickname)
	if err != nil {
		return RoomSwitchResult{}, err
	}
	until, err := s.roomSwitchCooldownUntil(ctx, nickname)
	if err != nil {
		return RoomSwitchResult{}, err
	}
	return RoomSwitchResult{CurrentRoomID: list.CurrentRoomID, Session: list.Session, ServerTime: list.ServerTime,
		CooldownUntil: until, CooldownRemainingSeconds: list.SwitchCooldownRemainingSeconds, Rooms: list.Rooms}, nil
}

func (s *Store) admitRoomMember(ctx context.Context, nickname, room string) error {
	defer s.lockRoom(room)()
	key := s.roomControlKey(room)
	control, err := s.client.HGetAll(ctx, key).Result()
	if err != nil {
		return err
	}
	if control["desired"] != "1" || !s.roomLifecycle.Ready(ctx, room) {
		return ErrRoomNotJoinable
	}
	phase := control["phase"]
	if phase != phaseFighting && phase != phaseIdle && phase != phaseIntermission {
		return ErrRoomNotJoinable
	}
	if remaining, err := s.roomSwitchCooldownRemaining(ctx, nickname); err != nil {
		return err
	} else if remaining > 0 {
		return ErrRoomSwitchCooldown
	}
	boss, err := s.currentBossForRoom(ctx, room)
	if err != nil {
		return err
	}
	if phase == phaseIntermission {
		if boss == nil || control["boss_id"] != boss.ID || int64FromString(control["deadline_at"]) <= s.now().UnixMilli() {
			return ErrRoomNotJoinable
		}
	} else if boss == nil || boss.Status != bossStatusActive {
		if phase != phaseIdle {
			return ErrRoomNotJoinable
		}
		enabled, err := s.bossCycleEnabledForRoom(ctx, room)
		if err != nil {
			return err
		}
		if !enabled {
			return ErrRoomNotJoinable
		}
		previous := ""
		if boss != nil {
			previous = boss.TemplateID
		}
		boss, err = s.activateNextBossFromCycleForRoom(ctx, room, previous)
		if err != nil {
			return err
		}
		if boss == nil {
			return ErrRoomNotJoinable
		}
	}
	sid := rand.Text()
	version, err := s.client.Incr(ctx, s.namespace+"room:membership:seq").Result()
	if err != nil {
		return err
	}
	session := s.roomSessionKey(nickname)
	cooldown := s.playerRoomCooldownKey(nickname)
	var frozen cachedRoomStats
	err = s.client.Watch(ctx, func(tx *redis.Tx) error {
		exists, err := tx.Exists(ctx, session).Result()
		if err != nil {
			return err
		}
		if exists != 0 {
			return ErrBattleLocked
		}
		fresh, err := tx.HGetAll(ctx, key).Result()
		if err != nil {
			return err
		}
		if fresh["desired"] != "1" || fresh["generation"] != control["generation"] || fresh["phase"] != phase {
			return ErrRoomNotJoinable
		}
		bossID, err := tx.HGet(ctx, s.bossCurrentKeyForRoom(room), "id").Result()
		if err != nil {
			return err
		}
		if bossID != boss.ID {
			return ErrRoomNotJoinable
		}
		loadout, _, err := s.loadoutForNickname(ctx, nickname)
		if err != nil {
			return err
		}
		state, err := s.GetTalentState(ctx, nickname)
		if err != nil {
			return err
		}
		talents := compileTalentSet(state)
		stats := s.combatStatsWithTalents(loadout, talents)
		raw, err := msgpack.Marshal(frozenRoomStats{Stats: stats, Talents: state})
		if err != nil {
			return err
		}
		frozen = cachedRoomStats{nickname: nickname, stats: stats, talents: talents}
		now := s.now()
		if phase == phaseIntermission && int64FromString(fresh["deadline_at"]) <= now.UnixMilli() {
			return ErrRoomWindowClosed
		}
		if !s.roomLifecycle.Ready(ctx, room) {
			return ErrRoomNotJoinable
		}
		_, err = tx.TxPipelined(ctx, func(p redis.Pipeliner) error {
			p.HSet(ctx, session, "id", sid, "version", version, "room_id", room, "generation", control["generation"], "stats", raw)
			p.HSet(ctx, s.roomMembersKey(room), nickname, sid)
			if phase == phaseIdle {
				p.HSet(ctx, key, "phase", phaseFighting, "boss_id", boss.ID)
			}
			p.Set(ctx, s.playerRoomKey(nickname), room, 0)
			if delay := s.roomConfig.SwitchCooldown; delay > 0 {
				p.Set(ctx, cooldown, now.Add(delay).Unix(), delay)
			}
			return nil
		})
		return err
	}, session, key, s.roomRevisionKey(nickname), s.bossCurrentKeyForRoom(room), cooldown)
	if errors.Is(err, redis.TxFailedErr) {
		return ErrBattleLocked
	}
	if err == nil {
		s.frozenStats.Store(sid, frozen)
	}
	return err
}

// ValidateRoomAttack 在房间串行区内执行，提交时需再次校验会话和场次。
func (s *Store) ValidateRoomAttack(ctx context.Context, nickname, roomID, bossID string) (string, error) {
	if !s.isKnownRoom(roomID) || s.roomLifecycle == nil || !s.roomLifecycle.Ready(ctx, roomID) {
		return "", ErrRoomNotJoinable
	}
	pipe := s.client.Pipeline()
	session := pipe.HMGet(ctx, s.roomSessionKey(nickname), "id", "room_id", "generation")
	control := pipe.HMGet(ctx, s.roomControlKey(roomID), "desired", "phase", "generation", "boss_id")
	member := pipe.HGet(ctx, s.roomMembersKey(roomID), nickname)
	if _, err := pipe.Exec(ctx); err != nil && !errors.Is(err, redis.Nil) {
		return "", err
	}
	sid := stringValue(session.Val(), 0)
	if sid == "" || member.Val() != sid || stringValue(session.Val(), 1) != roomID ||
		stringValue(control.Val(), 0) != "1" || stringValue(control.Val(), 1) != phaseFighting ||
		stringValue(control.Val(), 2) != stringValue(session.Val(), 2) || stringValue(control.Val(), 3) != bossID {
		return "", ErrBattleLocked
	}
	return sid, nil
}

// FrozenStats 只在已校验会话内调用。重启后按入房时的值恢复，避免重新读取装备。
func (s *Store) FrozenStats(ctx context.Context, nickname, sessionID string) (CombatStats, *CompiledTalentSet, error) {
	if sessionID == "" {
		return CombatStats{}, nil, ErrBattleLocked
	}
	if cached, ok := s.frozenStats.Load(sessionID); ok {
		frozen := cached.(cachedRoomStats)
		if frozen.nickname != nickname {
			return CombatStats{}, nil, ErrBattleLocked
		}
		return frozen.stats, frozen.talents, nil
	}
	fields, err := s.client.HMGet(ctx, s.roomSessionKey(nickname), "id", "stats").Result()
	if err != nil {
		return CombatStats{}, nil, err
	}
	if stringValue(fields, 0) != sessionID {
		return CombatStats{}, nil, ErrBattleLocked
	}
	var frozen frozenRoomStats
	if err := msgpack.Unmarshal([]byte(stringValue(fields, 1)), &frozen); err != nil {
		return CombatStats{}, nil, err
	}
	if frozen.Talents == nil {
		return CombatStats{}, nil, ErrBattleLocked
	}
	talents := compileTalentSet(frozen.Talents)
	s.frozenStats.Store(sessionID, cachedRoomStats{nickname: nickname, stats: frozen.Stats, talents: talents})
	return frozen.Stats, talents, nil
}
