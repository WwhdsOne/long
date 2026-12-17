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
	if _, err := pipe.Exec(ctx); err != nil && !errors.Is(err, redis.Nil) {
		return nil, err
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
			return nil, err
		case s.roomLifecycle == nil:
			room = s.normalizeRoomID(room)
		case !s.isKnownRoom(room):
			room = hallRoomID
		}
		rooms[nicknames[i]] = room
	}
	return rooms, nil
}
