package core

import (
	"context"
	"errors"

	"github.com/redis/go-redis/v9"
)

// 仅在加载已有目录时检查一次。常规重启不读取玩家、部位或贡献榜。
func (s *Store) repairLegacyRooms(ctx context.Context, count int) error {
	rooms := configuredRoomIDsFromCount(count)
	pipe := s.client.Pipeline()
	heads := make([]*redis.SliceCmd, count)
	for i, room := range rooms {
		// 此时目录数量尚未发布，不能用按旧 YAML 上限归一化的房间号。
		heads[i] = pipe.HMGet(ctx, s.bossCurrentKey+":"+room, "id", "settlement_seed", "settlement_version")
	}
	if _, err := pipe.Exec(ctx); err != nil && !isRedisWrongTypeError(err) {
		return err
	}
	uses := make(map[string]int, count)
	for _, head := range heads {
		if err := head.Err(); err != nil && !isRedisWrongTypeError(err) {
			return err
		}
		uses[stringValue(head.Val(), 0)]++
	}
	for i, head := range heads {
		id := stringValue(head.Val(), 0)
		if id == "" || head.Val()[1] != nil && head.Val()[2] != nil {
			continue
		}
		if err := s.repairLegacyBoss(ctx, rooms[i], id, uses[id] > 1); err != nil {
			return err
		}
	}
	return nil
}

// 旧版会删除整个 Boss 哈希。仅无成员的空闲房间可补齐新实例，不猜测已经存在的结算。
func (s *Store) repairLegacyBoss(ctx context.Context, room, id string, duplicate bool) error {
	control, current := s.roomControlKey(room), s.bossCurrentKey+":"+room
	members, instances := s.roomMembersKey(room), s.bossInstanceDirectory()
	lock := s.bossRewardLockKey(id)
	plan := s.settlementKey(&Boss{RoomID: room, ID: id})
	repair := func(tx *redis.Tx) error {
		pipe := tx.Pipeline()
		directory, record := pipe.HGetAll(ctx, control), pipe.HGetAll(ctx, current)
		occupied := pipe.Exists(ctx, members)
		reserved := pipe.HMGet(ctx, instances, id)
		locked, planned := pipe.Exists(ctx, lock), pipe.Exists(ctx, plan)
		if _, err := pipe.Exec(ctx); err != nil {
			// 单房目录损坏交给原有目录查询报告，其他房间仍可恢复。
			if isRedisWrongTypeError(directory.Err()) || isRedisWrongTypeError(record.Err()) {
				return nil
			}
			return err
		}
		r, values := directory.Val(), record.Val()
		_, seed := values["settlement_seed"]
		_, version := values["settlement_version"]
		// 网关非正常退出时可能还留有未到期租约，补齐不变更租约，接管仍由 Runner 校验。
		if values["id"] != id || seed && version || r["phase"] != phaseIdle || occupied.Val() != 0 ||
			r["duplicate_boss"] != "" || r["window_id"] != "" || r["settled_boss"] != "" ||
			r["state"] == "draining" {
			return nil
		}
		// 同编号重建、残缺的新版字段和结算痕迹都不能当成未发过奖的新 Boss。
		reason := ""
		switch {
		case locked.Val() != 0:
			reason = "legacy_lock"
		case duplicate || reserved.Val()[0] != nil || planned.Val() != 0 || seed || version ||
			r["boss_id"] == id || r["reward_boss"] == id || !safeLegacyBoss(values, room):
			reason = "legacy_instance"
		}
		_, err := tx.TxPipelined(ctx, func(p redis.Pipeliner) error {
			if reason != "" {
				p.HSet(ctx, control, "phase", phaseReview)
				if r["reward_boss"] == "" {
					p.HSet(ctx, control, "reward_boss", id, "reward_state", "review", "reward_failure", reason)
				}
				return nil
			}
			p.HSet(ctx, current, "settlement_seed", newSettlementSeed(), "settlement_version", roomRewardVersion)
			p.HSet(ctx, instances, id, room)
			p.HSet(ctx, control, "boss_id", id)
			return nil
		})
		return err
	}
	var err error
	for range 3 {
		err = s.client.Watch(ctx, repair, control, current, members, instances, lock, plan)
		if !errors.Is(err, redis.TxFailedErr) {
			return err
		}
	}
	return err
}

// 按 int64 逐项扣减校验，既不经浮点转换，也避免损坏数据的加法溢出。
func safeLegacyBoss(values map[string]string, room string) bool {
	b := normalizeBoss(values)
	if b == nil || !validBossInstanceID(values["id"]) || b.RoomID != room || b.Status != bossStatusActive ||
		b.CurrentHP <= 0 || b.CurrentHP > b.MaxHP || len(b.Parts) == 0 || len(b.Parts) > 25 {
		return false
	}
	left, total := b.CurrentHP, b.MaxHP
	var seen [5][5]bool
	for _, p := range b.Parts {
		if p.X < 0 || p.X >= 5 || p.Y < 0 || p.Y >= 5 || seen[p.X][p.Y] ||
			p.CurrentHP < 0 || p.CurrentHP > left || p.MaxHP <= 0 || p.MaxHP > total || p.CurrentHP > p.MaxHP {
			return false
		}
		seen[p.X][p.Y] = true
		left -= p.CurrentHP
		total -= p.MaxHP
	}
	return left == 0 && total == 0
}
