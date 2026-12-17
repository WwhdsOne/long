package core

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"strconv"
	"strings"
	"sync/atomic"
	"unicode/utf8"

	"github.com/redis/go-redis/v9"
)

type roomRegistry struct{ count atomic.Int64 }

// RoomStatus 用期望状态和进程就绪情况共同决定能否进房。
type RoomStatus struct {
	Open        bool   `json:"open"`
	Generation  string `json:"generation"`
	State       string `json:"state"`
	Phase       string `json:"phase"`
	MemberCount int    `json:"memberCount"`
	LastError   string `json:"lastError,omitempty"`
	OperationID string `json:"operationId,omitempty"`
}

func (s *Store) roomCount() int {
	if count := s.roomRegistry.count.Load(); count > 0 {
		return int(count)
	}
	return s.roomConfig.Count
}

func (s *Store) roomControlKey(roomID string) string { return s.namespace + "room:control:" + roomID }
func (s *Store) roomSessionKey(nickname string) string {
	return s.namespace + "room:session:" + strings.TrimSpace(nickname)
}
func (s *Store) roomMembersKey(roomID string) string { return s.namespace + "room:members:" + roomID }
func (s *Store) roomRevisionKey(nickname string) string {
	return s.namespace + "room:revision:" + strings.TrimSpace(nickname)
}
func (s *Store) roomCountKey() string { return s.namespace + "room:count:v1" }

func roomCommandValid(id string) bool {
	return id != "" && len(id) <= 96 && strings.TrimSpace(id) == id
}
func roomDigest(fields ...string) string {
	hash := sha256.New()
	for _, f := range fields {
		hash.Write([]byte(strconv.Itoa(len(f)) + ":" + f))
	}
	return hex.EncodeToString(hash.Sum(nil))
}

// 首次导入只补缺失的房间。已有目录、Boss、历史贡献和关闭意图不被配置覆盖。
func (s *Store) initRoomRegistry(ctx context.Context) error {
	if s.roomRegistry.count.Load() > 0 {
		return nil
	}
	defer s.lockRoom("directory")()
	if s.roomRegistry.count.Load() > 0 {
		return nil
	}
	count, err := s.client.Get(ctx, s.roomCountKey()).Int64()
	if errors.Is(err, redis.Nil) {
		count = int64(s.roomConfig.Count)
		pipe := s.client.TxPipeline()
		for _, room := range s.configuredRoomIDs() {
			boss, readErr := s.currentBossForRoom(ctx, room)
			if readErr != nil {
				return readErr
			}
			enabled, readErr := s.bossCycleEnabledForRoom(ctx, room)
			if readErr != nil {
				return readErr
			}
			key := s.roomControlKey(room)
			pipe.HSetNX(ctx, key, "generation", "1")
			pipe.HSetNX(ctx, key, "desired", boolToRedis(enabled || boss != nil && boss.Status == bossStatusActive))
			pipe.HSetNX(ctx, key, "phase", phaseIdle)
			if boss != nil {
				pipe.HSetNX(ctx, key, "boss_id", boss.ID)
				pipe.HSetNX(ctx, s.bossInstanceDirectory(), boss.ID, room)
				pipe.HSetNX(ctx, s.bossCurrentKeyForRoom(room), "settlement_seed", newSettlementSeed())
				pipe.HSetNX(ctx, s.bossCurrentKeyForRoom(room), "settlement_version", roomRewardVersion)
			}
		}
		pipe.SetNX(ctx, s.roomCountKey(), count, 0)
		if _, err = pipe.Exec(ctx); err != nil {
			return err
		}
		count, err = s.client.Get(ctx, s.roomCountKey()).Int64()
	}
	if err != nil {
		return err
	}
	if count < 1 {
		return ErrRoomNotFound
	}
	s.roomRegistry.count.Store(count)
	return nil
}

func (s *Store) OpenRoomIDs(ctx context.Context) ([]string, error) {
	if err := s.initRoomRegistry(ctx); err != nil {
		return nil, err
	}
	ids := s.configuredRoomIDs()
	open := make([]string, 0, len(ids))
	for _, room := range ids {
		record, err := s.client.HGetAll(ctx, s.roomControlKey(room)).Result()
		if err != nil {
			return nil, err
		}
		switch record["desired"] {
		case "1":
			open = append(open, room)
		case "0":
			if s.roomLifecycle != nil && (record["state"] == "draining" || record["state"] == "failed") {
				if err := s.resumeRoomClose(ctx, room); err != nil {
					return nil, err
				}
			}
		default:
			return nil, ErrRoomNotFound
		}
	}
	return open, nil
}

func (s *Store) roomStatuses(ctx context.Context, ids []string) (map[string]RoomStatus, error) {
	out := make(map[string]RoomStatus, len(ids))
	if s.roomLifecycle == nil {
		return out, nil
	}
	pipe := s.client.Pipeline()
	records := make([]*redis.MapStringStringCmd, len(ids))
	counts := make([]*redis.IntCmd, len(ids))
	for i, room := range ids {
		records[i] = pipe.HGetAll(ctx, s.roomControlKey(room))
		counts[i] = pipe.HLen(ctx, s.roomMembersKey(room))
	}
	if _, err := pipe.Exec(ctx); err != nil {
		return nil, err
	}
	for i, room := range ids {
		r := records[i].Val()
		status := RoomStatus{Open: r["desired"] == "1", Generation: r["generation"], Phase: r["phase"], MemberCount: int(counts[i].Val()), State: r["state"], LastError: r["error"], OperationID: r["operation_id"]}
		if status.Open {
			if s.roomLifecycle.Ready(ctx, room) {
				status.State = "open"
				status.LastError = ""
			} else if status.State != "failed" {
				status.State = "starting"
			}
		} else if status.State != "draining" && status.State != "failed" {
			status.State = "closed"
		}
		out[room] = status
	}
	return out, nil
}

// CreateRoom 在同一笔事务中分配永久编号、写入关闭意图和幂等回执。
func (s *Store) CreateRoom(ctx context.Context, name, commandID string) (string, error) {
	if s.roomLifecycle == nil {
		return "", ErrRoomStartFailed
	}
	if err := s.initRoomRegistry(ctx); err != nil {
		return "", err
	}
	name = strings.TrimSpace(name)
	if !roomCommandValid(commandID) || utf8.RuneCountInString(name) > 64 {
		return "", ErrRoomCommandConflict
	}
	defer s.lockRoom("directory")()
	receipt := s.namespace + "room:create:" + roomDigest(commandID)
	var id string
	err := s.client.Watch(ctx, func(tx *redis.Tx) error {
		record, err := tx.HGetAll(ctx, receipt).Result()
		if err != nil {
			return err
		}
		if record["id"] != "" {
			if record["name"] != name {
				return ErrRoomCommandConflict
			}
			id = record["id"]
			return nil
		}
		count, err := tx.Get(ctx, s.roomCountKey()).Int64()
		if err != nil {
			return err
		}
		id = strconv.FormatInt(count+1, 10)
		_, err = tx.TxPipelined(ctx, func(p redis.Pipeliner) error {
			p.Set(ctx, s.roomCountKey(), count+1, 0)
			p.HSet(ctx, s.roomControlKey(id), "generation", "1", "desired", "0", "state", "closed", "phase", phaseIdle, "operation_id", commandID)
			if name != "" {
				p.HSet(ctx, s.roomNamesKey(), id, name)
			}
			p.HSet(ctx, receipt, "id", id, "name", name)
			return nil
		})
		return err
	}, s.roomCountKey(), receipt)
	if err != nil {
		return "", err
	}
	n, err := strconv.ParseInt(id, 10, 64)
	if err != nil {
		return "", err
	}
	if n > s.roomRegistry.count.Load() {
		s.roomRegistry.count.Store(n)
	}
	return id, nil
}

func (s *Store) SetRoomDesiredState(ctx context.Context, roomID string, open bool, generation, commandID string) error {
	if s.roomLifecycle == nil {
		return ErrRoomStartFailed
	}
	if err := s.initRoomRegistry(ctx); err != nil {
		return err
	}
	if !s.isKnownRoom(roomID) || strings.TrimSpace(roomID) != roomID {
		return ErrRoomNotFound
	}
	if !roomCommandValid(commandID) || generation == "" {
		return ErrRoomCommandConflict
	}
	defer s.lockRoom(roomID)()
	key := s.roomControlKey(roomID)
	receipt := s.namespace + "room:operation:" + roomDigest(commandID)
	input := roomDigest(roomID, boolToRedis(open), generation)
	var duplicate bool
	err := s.client.Watch(ctx, func(tx *redis.Tx) error {
		old, err := tx.Get(ctx, receipt).Result()
		if err == nil {
			if old != input {
				return ErrRoomCommandConflict
			}
			state, err := tx.HMGet(ctx, key, "operation_id", "state").Result()
			if err != nil {
				return err
			}
			if stringValue(state, 0) == commandID && stringValue(state, 1) == "failed" {
				if open {
					return ErrRoomStartFailed
				}
				return errors.New("房间进程未关闭")
			}
			duplicate = true
			return nil
		}
		if !errors.Is(err, redis.Nil) {
			return err
		}
		r, err := tx.HGetAll(ctx, key).Result()
		if err != nil {
			return err
		}
		if r["generation"] != generation {
			return ErrRoomGenerationConflict
		}
		if !open && (r["phase"] == phaseSettling || r["window_id"] != "" && r["boss_id"] != r["settled_boss"]) {
			return ErrBattleLocked
		}
		if open && r["desired"] != "1" && (r["state"] == "draining" || r["state"] == "failed") {
			return ErrRoomGenerationConflict
		}
		state := "draining"
		if open {
			state = "starting"
		}
		_, err = tx.TxPipelined(ctx, func(p redis.Pipeliner) error {
			if r["desired"] != boolToRedis(open) {
				p.HIncrBy(ctx, key, "generation", 1)
			}
			p.HSet(ctx, key, "desired", boolToRedis(open), "state", state, "operation_id", commandID)
			p.HDel(ctx, key, "error")
			p.Set(ctx, receipt, input, 0)
			return nil
		})
		return err
	}, key, receipt)
	if errors.Is(err, redis.TxFailedErr) {
		return ErrRoomGenerationConflict
	}
	if err != nil || duplicate {
		return err
	}
	if !open {
		return s.drainRoom(ctx, roomID)
	}
	if !s.roomLifecycle.Ready(ctx, roomID) {
		if err = s.roomLifecycle.OpenRoom(ctx, roomID); err != nil || !s.roomLifecycle.Ready(ctx, roomID) {
			return s.roomFailed(ctx, key, ErrRoomStartFailed)
		}
	}
	return s.client.HSet(ctx, key, "state", "open").Err()
}

func (s *Store) roomFailed(ctx context.Context, key string, reason error) error {
	if err := s.client.HSet(ctx, key, "state", "failed", "error", reason.Error()).Err(); err != nil {
		return errors.Join(reason, err)
	}
	return reason
}

func (s *Store) resumeRoomClose(ctx context.Context, room string) error {
	defer s.lockRoom(room)()
	return s.drainRoom(ctx, room)
}

func (s *Store) drainRoom(ctx context.Context, room string) error {
	key := s.roomControlKey(room)
	if err := s.roomLifecycle.CloseRoom(ctx, room); err != nil {
		return s.roomFailed(ctx, key, errors.New("房间进程未关闭"))
	}
	if _, err := s.releaseMembers(ctx, room, ""); err != nil {
		return err
	}
	pipe := s.client.TxPipeline()
	pipe.HSet(ctx, key, "phase", phaseIdle, "state", "closed", "closed_at", s.now().UnixMilli())
	pipe.HDel(ctx, key, "error", "window_id", "started_at", "deadline_at", "settled_boss")
	_, err := pipe.Exec(ctx)
	return err
}

func (s *Store) EnsureRoomIdle(ctx context.Context, roomID string) error {
	if s.roomLifecycle == nil {
		return nil
	}
	pipe := s.client.Pipeline()
	count := pipe.HLen(ctx, s.roomMembersKey(roomID))
	phase := pipe.HGet(ctx, s.roomControlKey(roomID), "phase")
	if _, err := pipe.Exec(ctx); err != nil && !errors.Is(err, redis.Nil) {
		return err
	}
	if count.Val() > 0 || phase.Val() != "" && phase.Val() != phaseIdle {
		return ErrBattleLocked
	}
	return nil
}
