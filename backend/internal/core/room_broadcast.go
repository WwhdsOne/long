package core

import (
	"context"
	"errors"
	"slices"

	"github.com/redis/go-redis/v9"
)

// StateChangeRoomMembership 刷新全服目录和当事人的个人态，其他玩家的属性及奖励没有变化。
const StateChangeRoomMembership StateChangeType = "room_membership_changed"

// BroadcastRoomList 将协议共享的只读目录与单个玩家私有的会话分离。
// 同房、同冷却的玩家共享 Directory 指针，目录不得包含会话。
type BroadcastRoomList struct {
	Directory *RoomList
	Session   *RoomSession
}

// GetBroadcastRoomLists 在周期榜和房间成员变化时批量读取目录。战斗增量仍只读房间编号。
func (s *Store) GetBroadcastRoomLists(ctx context.Context, names []string) (map[string]BroadcastRoomList, error) {
	if len(names) == 0 {
		return nil, nil
	}
	if s.roomLifecycle != nil {
		if err := s.initRoomRegistry(ctx); err != nil {
			return nil, err
		}
	}
	type request struct {
		session        *redis.SliceCmd
		room, cooldown *redis.StringCmd
	}
	batch := make([]request, len(names))
	pipe := s.client.Pipeline()
	for i, nickname := range names {
		name, ok := normalizeNickname(nickname)
		if !ok {
			continue
		}
		if s.roomLifecycle != nil {
			batch[i].session = pipe.HMGet(ctx, s.roomSessionKey(name), roomSessionFields...)
		} else {
			batch[i].room = pipe.Get(ctx, s.playerRoomKey(name))
		}
		batch[i].cooldown = pipe.Get(ctx, s.playerRoomCooldownKey(name))
	}
	// 缺失的冷却键会让 Exec 首先返回 redis.Nil，下面按命令分别检查其他错误。
	_, readErr := pipe.Exec(ctx)
	if errors.Is(readErr, redis.Nil) {
		readErr = nil
	}
	controls := make(map[string]*redis.MapStringStringCmd)
	rooms, err := s.roomInfosWithControls(ctx, hallRoomID, 0, controls)
	if err != nil {
		return nil, err
	}
	type key struct {
		current   string
		remaining int64
	}
	directories := make(map[key]*RoomList)
	result := make(map[string]BroadcastRoomList, len(names))
	now := s.now()
	for i, nickname := range names {
		req := batch[i]
		k := key{current: hallRoomID}
		var session *RoomSession
		if req.cooldown != nil {
			if err := req.cooldown.Err(); err != nil && !errors.Is(err, redis.Nil) {
				readErr = errors.Join(readErr, err)
				continue
			}
			k.remaining = roomCooldownSeconds(int64FromString(req.cooldown.Val()), now.UnixMilli())
		}
		if req.session != nil {
			values, err := req.session.Result()
			if err != nil {
				readErr = errors.Join(readErr, err)
				continue
			}
			if room := stringValue(values, 1); s.isKnownRoom(room) && stringValue(values, 0) != "" {
				control := controls[room]
				if control == nil || control.Err() != nil {
					readErr = errors.Join(readErr, errors.New("广播目录中的会话缺少房间控制记录"))
					continue
				}
				k.current = room
				session = s.roomSessionFromValues(values, control.Val())
			}
		} else if req.room != nil {
			if room, err := req.room.Result(); err == nil {
				k.current = s.normalizeRoomID(room)
			} else if !errors.Is(err, redis.Nil) {
				readErr = errors.Join(readErr, err)
				continue
			}
		}
		directory := directories[k]
		if directory == nil {
			view := slices.Clone(rooms)
			for i := range view {
				view[i].Current = view[i].ID == k.current
				view[i].CooldownRemainingS = k.remaining
			}
			directory = &RoomList{CurrentRoomID: k.current, SwitchCooldownRemainingSeconds: k.remaining, Rooms: view, ServerTime: now.UnixMilli()}
			directories[k] = directory
		}
		result[nickname] = BroadcastRoomList{Directory: directory, Session: session}
	}
	return result, readErr
}

// ResolvePlayerRooms 在一次管线请求中解析广播目标。路由只用于公开战况分组，不作为进房或攻击授权。
func (s *Store) ResolvePlayerRooms(ctx context.Context, nicknames []string) (map[string]string, error) {
	rooms := make(map[string]string, len(nicknames))
	pipe := s.client.Pipeline()
	reads := make([]*redis.StringCmd, len(nicknames))
	for i, nickname := range nicknames {
		name, ok := normalizeNickname(nickname)
		if !ok {
			rooms[nickname] = hallRoomID
			continue
		}
		if s.roomLifecycle != nil {
			// 历史房间偏好不代表已取得本轮战斗身份。
			reads[i] = pipe.HGet(ctx, s.roomSessionKey(name), "room_id")
		} else {
			reads[i] = pipe.Get(ctx, s.playerRoomKey(name))
		}
	}
	if pipe.Len() == 0 {
		return rooms, nil
	}
	_, readErr := pipe.Exec(ctx)
	if errors.Is(readErr, redis.Nil) {
		readErr = nil
	}
	// Exec 只返回第一条错误。忽略缺失键后还需检查其余命令的存储错误。
	for i, read := range reads {
		if read == nil {
			continue
		}
		room, err := read.Result()
		switch {
		case errors.Is(err, redis.Nil):
			room = hallRoomID
		case err != nil:
			if readErr == nil {
				readErr = err
			}
			continue
		case s.roomLifecycle == nil:
			room = s.normalizeRoomID(room)
		case !s.isKnownRoom(room):
			room = hallRoomID
		}
		rooms[nicknames[i]] = room
	}
	return rooms, readErr
}

// GetBroadcastRoomSnapshots 复用本批的全局计数、点击榜和公告。所有房间共享一批
// 运行态读取，需推送伤害榜时再读一批。出错的房间跳过，正常房间仍可分发。
func (s *Store) GetBroadcastRoomSnapshots(ctx context.Context, roomIDs []string, public Snapshot, includeMeta bool) (map[string]Snapshot, error) {
	states := make(map[string]Snapshot, len(roomIDs))
	runtime := make(map[string]*redis.SliceCmd, len(roomIDs))
	pipe := s.client.Pipeline()
	for _, roomID := range roomIDs {
		if isHallRoomID(roomID) {
			states[roomID] = Snapshot{RoomID: hallRoomID, TotalVotes: public.TotalVotes, Leaderboard: public.Leaderboard, AnnouncementVersion: public.AnnouncementVersion, BossLeaderboard: []BossLeaderboardEntry{}}
			continue
		}
		if !s.isKnownRoom(roomID) || runtime[roomID] != nil {
			continue
		}
		runtime[roomID] = pipe.HMGet(ctx, s.bossCurrentKeyForRoom(roomID), bossRuntimeFields...)
	}
	if pipe.Len() == 0 {
		return states, nil
	}
	_, readErr := pipe.Exec(ctx)
	rankings := make(map[string]*redis.ZSliceCmd)
	for id, cmd := range runtime {
		values, err := cmd.Result()
		if err != nil {
			continue
		}
		boss, err := s.bossFromRuntime(id, values)
		if err != nil {
			readErr = errors.Join(readErr, err)
			continue
		}
		if boss != nil && boss.RoomID != id {
			readErr = errors.Join(readErr, errors.New("战斗广播房间与 Boss 所属房间不匹配"))
			continue
		}
		state := public
		state.RoomID, state.Boss, state.BossLeaderboard = id, boss, nil
		states[id] = state
		if includeMeta && boss != nil {
			rankings[id] = pipe.ZRevRangeWithScores(ctx, s.bossDamageKey(boss.ID), 0, 9)
		}
	}
	if pipe.Len() > 0 {
		if _, err := pipe.Exec(ctx); err != nil {
			readErr = errors.Join(readErr, err)
		}
		for id, cmd := range rankings {
			scores, err := cmd.Result()
			if err != nil {
				delete(states, id)
				continue
			}
			state := states[id]
			state.BossLeaderboard, err = s.damageRanking(ctx, state.Boss.ID, scores, 10)
			if err != nil {
				readErr = errors.Join(readErr, err)
				delete(states, id)
				continue
			}
			states[id] = state
		}
	}
	return states, readErr
}
