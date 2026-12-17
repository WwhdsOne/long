package core

import (
	"context"
	"errors"
	"strings"
	"time"

	"github.com/redis/go-redis/v9"
)

const roomChoicePeriod = 30 * time.Second

type RoomChoice struct {
	SessionID         string `json:"sessionId"`
	MembershipVersion string `json:"membershipVersion"`
	WindowID          string `json:"windowId"`
	CommandID         string `json:"commandId"`
	Choice            string `json:"choice"`
}

// 兼容短暂处于 settling 的旧受理路径。正式攻击脚本已原子保存窗口与截止时间。
const roomSettlementLua = `
if redis.call('HGET',KEYS[1],'desired')~='1' or
   redis.call('HGET',KEYS[1],'boss_id')~=ARGV[1] or
   redis.call('HGET',KEYS[2],'id')~=ARGV[1] or
   redis.call('HGET',KEYS[2],'status')~='defeated' then return 0 end
local phase=redis.call('HGET',KEYS[1],'phase')
if phase=='fighting' or phase=='settling' then
 redis.call('HSET',KEYS[1],'phase','intermission','window_id',ARGV[1])
 redis.call('HSETNX',KEYS[1],'started_at',ARGV[2])
 redis.call('HSETNX',KEYS[1],'deadline_at',ARGV[3])
elseif phase~='intermission' and phase~='awaiting_settlement' then
 return 0
end
if ARGV[4]=='1' then redis.call('HSET',KEYS[1],'settled_boss',ARGV[1]) end
return 1`

func (s *Store) MarkRoomSettled(ctx context.Context, pipe redis.Pipeliner, boss *Boss) {
	if s.roomLifecycle == nil || boss == nil {
		return
	}
	now := s.now()
	pipe.Eval(ctx, roomSettlementLua, []string{s.roomControlKey(boss.RoomID), s.bossCurrentKeyForRoom(boss.RoomID)},
		boss.ID, now.UnixMilli(), now.Add(roomChoicePeriod).UnixMilli(), "1")
}

// 已由发奖事务写入的窗口不会被重开。调用方已持有房间锁。
func (s *Store) BeginRoomIntermission(ctx context.Context, boss *Boss) error {
	if s.roomLifecycle == nil || boss == nil {
		return nil
	}
	start := s.now()
	if boss.DefeatedAt > 0 {
		start = time.Unix(boss.DefeatedAt, 0)
	}
	return s.client.Eval(ctx, roomSettlementLua, []string{s.roomControlKey(boss.RoomID), s.bossCurrentKeyForRoom(boss.RoomID)},
		boss.ID, start.UnixMilli(), start.Add(roomChoicePeriod).UnixMilli(), "0").Err()
}

const roomChoiceLua = `
local receipt=redis.call('GET',KEYS[5])
if receipt then
 if receipt==ARGV[7] then return 1 end
 return -1
end
local session=redis.call('HMGET',KEYS[1],'id','version','generation','choice_window')
local state=redis.call('HMGET',KEYS[2],'desired','phase','generation','window_id','deadline_at')
if session[1]~=ARGV[2] or session[2]~=ARGV[3] or session[3]~=state[3] or
   state[1]~='1' or state[4]~=ARGV[4] or redis.call('HGET',KEYS[3],ARGV[1])~=ARGV[2] then return 0 end
if state[2]=='intermission' then
 if tonumber(ARGV[6])>=tonumber(state[5]) then return 0 end
elseif state[2]~='awaiting_settlement' or ARGV[5]~='exit' or session[4]~=ARGV[4] then
 return 0
end
if ARGV[5]=='continue' then
 if redis.call('HGET',KEYS[6],'enabled')~='1' then return 0 end
 redis.call('HSET',KEYS[1],'choice_window',ARGV[4])
else
 redis.call('DEL',KEYS[1])
 redis.call('HDEL',KEYS[3],ARGV[1])
 redis.call('SET',KEYS[4],'hall')
end
redis.call('SET',KEYS[5],ARGV[7],'EX',86400)
return 1`

func (s *Store) ChooseRoom(ctx context.Context, nickname string, choice RoomChoice) (RoomSessionView, error) {
	var empty RoomSessionView
	nickname, err := s.validatedNickname(nickname)
	if err != nil {
		return empty, err
	}
	if s.roomLifecycle == nil || !roomCommandValid(choice.CommandID) || !validBossInstanceID(choice.WindowID) ||
		!roomCommandValid(choice.SessionID) || !roomCommandValid(choice.MembershipVersion) ||
		(choice.Choice != "continue" && choice.Choice != "exit") {
		return empty, ErrRoomCommandConflict
	}
	receipt := s.namespace + "room:choice:" + roomDigest(nickname, choice.CommandID)
	input := roomDigest(choice.SessionID, choice.MembershipVersion, choice.WindowID, choice.Choice)
	room, err := s.ResolvePlayerRoom(ctx, nickname)
	if err != nil {
		return empty, err
	}
	if isHallRoomID(room) {
		accepted, readErr := s.client.Get(ctx, receipt).Result()
		if errors.Is(readErr, redis.Nil) {
			return empty, ErrRoomWindowClosed
		}
		if readErr != nil {
			return empty, readErr
		}
		if accepted != input {
			return empty, ErrRoomCommandConflict
		}
		return s.GetRoomSession(ctx, nickname)
	}
	defer s.lockRoom(room)()
	result, err := s.client.Eval(ctx, roomChoiceLua, []string{s.roomSessionKey(nickname), s.roomControlKey(room),
		s.roomMembersKey(room), s.playerRoomKey(nickname), receipt, s.bossCycleKeyForRoom(room)}, nickname, choice.SessionID, choice.MembershipVersion,
		choice.WindowID, choice.Choice, s.now().UnixMilli(), input).Int()
	if err != nil {
		return empty, err
	}
	if result < 0 {
		return empty, ErrRoomCommandConflict
	}
	if result == 0 {
		return empty, ErrRoomWindowClosed
	}
	if choice.Choice == "exit" {
		s.frozenStats.Delete(choice.SessionID)
	}
	return s.GetRoomSession(ctx, nickname)
}

// 先检查旧成员编号再删除会话。跨房后迟到的清退不能删除新会话。
const releaseMemberLua = `
if redis.call('HGET',KEYS[1],ARGV[1])~=ARGV[2] then return 0 end
local session=redis.call('HMGET',KEYS[2],'id','choice_window')
if session[1]~=ARGV[2] then
 redis.call('HDEL',KEYS[1],ARGV[1])
 return 0
end
if ARGV[3]~='' and session[2]==ARGV[3] then return 0 end
redis.call('HDEL',KEYS[1],ARGV[1])
redis.call('DEL',KEYS[2])
redis.call('SET',KEYS[3],'hall')
return 1`

func (s *Store) releaseMembers(ctx context.Context, room, keepWindow string) ([]string, error) {
	membersKey := s.roomMembersKey(room)
	members, err := s.client.HGetAll(ctx, membersKey).Result()
	if err != nil {
		return nil, err
	}
	results := make(map[string]*redis.Cmd, len(members))
	pipe := s.client.Pipeline()
	for nickname, id := range members {
		results[nickname] = pipe.Eval(ctx, releaseMemberLua, []string{membersKey, s.roomSessionKey(nickname), s.playerRoomKey(nickname)}, nickname, id, keepWindow)
	}
	if _, err := pipe.Exec(ctx); err != nil {
		return nil, err
	}
	var released []string
	for nickname, cmd := range results {
		if value, err := cmd.Int(); err != nil {
			return nil, err
		} else if value == 1 {
			released = append(released, nickname)
			s.frozenStats.Delete(members[nickname])
		}
	}
	return released, nil
}

// 只检查有截止时间的房间。即使所有标签页都关闭也会执行，进程重启不延长窗口。
func (s *Store) TickRoomSessions(ctx context.Context, notify ...func(StateChange)) error {
	if s.roomLifecycle == nil {
		return nil
	}
	ids := s.configuredRoomIDs()
	pipe := s.client.Pipeline()
	times := make([]*redis.SliceCmd, len(ids))
	for i, room := range ids {
		times[i] = pipe.HMGet(ctx, s.roomControlKey(room), "deadline_at", "phase", "settled_boss", "boss_id")
	}
	if _, err := pipe.Exec(ctx); err != nil && !errors.Is(err, redis.Nil) {
		return err
	}
	var problems []error
	for i, room := range ids {
		fields := times[i].Val()
		deadline := int64Value(fields, 0)
		phase := stringValue(fields, 1)
		pending := phase == phaseSettling || (phase == phaseIntermission || phase == phaseAwaiting) && stringValue(fields, 2) != stringValue(fields, 3)
		if !pending && (deadline == 0 || deadline > s.now().UnixMilli()) {
			continue
		}
		released, changed, err := s.advanceIntermission(ctx, room)
		if err != nil {
			problems = append(problems, err)
		}
		for _, publish := range notify {
			if publish == nil {
				continue
			}
			for _, nickname := range released {
				publish(StateChange{Type: StateChangeBossChanged, Nickname: nickname, RoomID: hallRoomID})
			}
			if changed {
				publish(StateChange{Type: StateChangeBossChanged, RoomID: room, BroadcastUserAll: true})
			}
		}
	}
	return errors.Join(problems...)
}

func (s *Store) advanceIntermission(ctx context.Context, room string) ([]string, bool, error) {
	defer s.lockRoom(room)()
	key := s.roomControlKey(room)
	r, err := s.client.HGetAll(ctx, key).Result()
	if err != nil {
		return nil, false, err
	}
	if r["desired"] != "1" || (r["phase"] != phaseIntermission && r["phase"] != phaseAwaiting && r["phase"] != phaseSettling) {
		return nil, false, nil
	}
	if r["phase"] == phaseSettling {
		boss, err := s.currentBossForRoom(ctx, room)
		if err != nil || boss == nil || boss.ID != r["boss_id"] || boss.Status != bossStatusDefeated {
			return nil, false, errors.Join(ErrRoomNotJoinable, err)
		}
		if err := s.BeginRoomIntermission(ctx, boss); err != nil {
			return nil, false, err
		}
		r, err = s.client.HGetAll(ctx, key).Result()
		if err != nil {
			return nil, false, err
		}
	}
	if r["window_id"] == "" || int64FromString(r["deadline_at"]) == 0 {
		return nil, false, ErrRoomWindowClosed
	}
	// 先按持久化名单处理到期清退。奖励库暂不可用时不能阻塞未继续玩家离房。
	if int64FromString(r["deadline_at"]) > s.now().UnixMilli() {
		if r["settled_boss"] == r["boss_id"] {
			return nil, false, nil
		}
		err := s.recoverRoomSettlement(ctx, room, r["boss_id"])
		return nil, err == nil, err
	}
	cycle, err := s.bossCycleEnabledForRoom(ctx, room)
	if err != nil {
		return nil, false, err
	}
	keep := r["window_id"]
	if !cycle {
		keep = ""
	}
	released, err := s.releaseMembers(ctx, room, keep)
	if err != nil {
		return nil, false, err
	}
	count, err := s.client.HLen(ctx, s.roomMembersKey(room)).Result()
	if err != nil {
		return released, false, err
	}
	changed := r["phase"] == phaseIntermission || len(released) > 0
	if r["phase"] == phaseIntermission {
		if err = s.client.HSet(ctx, key, "phase", phaseAwaiting).Err(); err != nil {
			return released, false, err
		}
	}
	if r["settled_boss"] != r["boss_id"] {
		if err = s.recoverRoomSettlement(ctx, room, r["boss_id"]); err != nil {
			return released, changed, err
		}
		changed = true
	}
	phase, id := phaseIdle, r["boss_id"]
	if count > 0 {
		if !s.roomLifecycle.Ready(ctx, room) {
			return released, changed, nil
		}
		boss, err := s.currentBossForRoom(ctx, room)
		if err != nil {
			return released, changed, err
		}
		if boss == nil {
			return released, changed, ErrRoomNotJoinable
		}
		// 上次切换可能已成功写入新 Boss，恢复时沿用该实例。
		if boss.ID == id {
			boss, err = s.activateNextBossFromCycleForRoom(ctx, room, boss.TemplateID)
			if err != nil {
				return released, changed, err
			}
		}
		if boss == nil || boss.Status != bossStatusActive || strings.TrimSpace(boss.ID) == "" {
			return released, changed, ErrRoomNotJoinable
		}
		phase, id = phaseFighting, boss.ID
	}
	pipe := s.client.TxPipeline()
	pipe.HSet(ctx, key, "phase", phase, "boss_id", id)
	pipe.HDel(ctx, key, "window_id", "started_at", "deadline_at", "settled_boss")
	_, err = pipe.Exec(ctx)
	return released, true, err
}
