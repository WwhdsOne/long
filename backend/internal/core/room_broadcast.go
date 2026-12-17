package core

import (
	"context"
	"errors"

	"github.com/redis/go-redis/v9"
)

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
			state.BossLeaderboard = bossLeaderboardEntries(scores)
			states[id] = state
		}
	}
	return states, readErr
}
