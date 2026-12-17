package core

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"fmt"
	"slices"
	"strconv"
	"strings"
	"sync"
	"sync/atomic"
	"time"
	"unicode/utf8"

	"github.com/bytedance/sonic"
	"github.com/redis/go-redis/v9"
)

type roomRegistry struct {
	count   atomic.Int64
	closing sync.Map // 房间编号到单次后台关闭任务。
}

const phaseReview = "review"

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
	if err == nil && count > 0 {
		// 首次切换失败回退旧网关后，旧版换场会重写 Boss，但不会清除新版目录。
		if err := s.repairLegacyRooms(ctx, int(count)); err != nil {
			return err
		}
	}
	if errors.Is(err, redis.Nil) {
		count = int64(s.roomConfig.Count)
		pipe := s.client.TxPipeline()
		existing := make(map[string]string)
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
			phase := phaseIdle
			if boss != nil {
				// 旧服务先写入死亡，再单独发奖。历史锁既不能证明全部到账，也不能证明尚未发放。
				// 保留实例及贡献，暂停自动开房、换场和管理覆盖，核对原始账目后再恢复。
				locked, lockErr := s.client.Exists(ctx, s.bossRewardLockKey(boss.ID)).Result()
				if lockErr != nil {
					return lockErr
				}
				if locked != 0 || boss.Status != bossStatusActive || boss.CurrentHP <= 0 || !validBossInstanceID(boss.ID) || boss.RoomID != room {
					phase = phaseReview
					reason := "legacy_instance"
					if locked != 0 {
						reason = "legacy_lock"
					}
					pipe.HSetNX(ctx, key, "reward_boss", boss.ID)
					pipe.HSetNX(ctx, key, "reward_state", "review")
					pipe.HSetNX(ctx, key, "reward_failure", reason)
				}
				if other := existing[boss.ID]; other != "" {
					// 历史贡献按实例编号记录，发生重号时隔离双方，不迁移、清零或重发旧账。
					pipe.HSet(ctx, key, "duplicate_boss", boss.ID)
					pipe.HSet(ctx, s.roomControlKey(other), "duplicate_boss", boss.ID)
				}
				existing[boss.ID] = room
				pipe.HSetNX(ctx, key, "boss_id", boss.ID)
				pipe.HSetNX(ctx, s.bossInstanceDirectory(), boss.ID, room)
				if phase != phaseReview {
					pipe.HSetNX(ctx, s.bossCurrentKeyForRoom(room), "settlement_seed", newSettlementSeed())
					pipe.HSetNX(ctx, s.bossCurrentKeyForRoom(room), "settlement_version", roomRewardVersion)
				}
			}
			pipe.HSetNX(ctx, key, "phase", phase)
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
	return s.openRoomIDs(ctx, false)
}

func (s *Store) openRoomIDs(ctx context.Context, readiness bool) ([]string, error) {
	if err := s.initRoomRegistry(ctx); err != nil {
		return nil, err
	}
	ids := s.configuredRoomIDs()
	// 探活循环只读目录。关房 RPC 由 Tick 单独重试，不能阻塞其他房间续租。
	pipe := s.client.Pipeline()
	records := make([]*redis.SliceCmd, len(ids))
	fields := []string{"desired", "duplicate_boss", "phase", "state", "new_open"}
	if readiness && s.direct != nil {
		fields = append(fields, "boss_id")
	}
	for i, room := range ids {
		records[i] = pipe.HMGet(ctx, s.roomControlKey(room), fields...)
	}
	_, batchErr := pipe.Exec(ctx)
	var problems []error
	var waiting []string
	open := make([]string, 0, len(ids))
	for i, room := range ids {
		record, err := records[i].Result()
		if err != nil {
			problems = append(problems, fmt.Errorf("读取房间 %s 开放状态失败 %w", room, err))
			continue
		}
		if stringValue(record, 0) == "1" {
			if stringValue(record, 1) == "" && stringValue(record, 2) != phaseReview {
				if stringValue(record, 3) == "waiting" && stringValue(record, 4) == "1" {
					waiting = append(waiting, room)
					continue
				}
				// 仅发布验收等待本代战斗安装。续租循环必须继续拉起恢复中的房间。
				if readiness && s.direct != nil && stringValue(record, 2) == phaseFighting {
					unlock := s.lockRoom(room)
					b := s.serialRoom(room).battle
					ready := b != nil && b.boss.ID == stringValue(record, 5) && b.owner.Epoch == s.RoomEpoch(ctx, room)
					unlock()
					if !ready {
						return nil, ErrRoomStartFailed
					}
				}
				open = append(open, room)
			}
		} else if stringValue(record, 0) != "0" {
			problems = append(problems, fmt.Errorf("房间 %s 目录无效 %w", room, ErrRoomNotFound))
		}
	}
	// 先恢复已有的房间。只有尚未开放且无人入场的排队请求可以不阻塞发布。
	if readiness && len(waiting) != 0 {
		for i, room := range waiting {
			waiting[i] = s.roomMembersKey(room)
		}
		n, err := s.client.Exists(ctx, waiting...).Result()
		if err != nil {
			return nil, err
		}
		if n != 0 {
			return nil, ErrRoomStartFailed
		}
	} else if len(waiting) != 0 && s.roomLifecycle != nil && !slices.ContainsFunc(open, func(id string) bool {
		return !s.roomLifecycle.Ready(ctx, id)
	}) {
		open = append(open, waiting...)
	}
	if len(problems) == 0 {
		return open, batchErr
	}
	return open, errors.Join(problems...)
}

func (s *Store) roomStatus(ctx context.Context, room string, r map[string]string, count int) RoomStatus {
	status := RoomStatus{Open: r["desired"] == "1", Generation: r["generation"], Phase: r["phase"], MemberCount: count,
		State: r["state"], LastError: r["error"], OperationID: r["operation_id"]}
	if status.Phase == phaseReview {
		status.State = "failed"
		status.LastError = "旧版战斗记录待核对，已暂停开房和替换 Boss"
	} else if r["duplicate_boss"] != "" {
		status.State = "failed"
		status.LastError = "旧 Boss 实例编号跨房间重复，请核对贡献后更换实例"
	} else if status.Open {
		if s.roomLifecycle.Ready(ctx, room) {
			status.State = "open"
			status.LastError = ""
		} else if status.State != "failed" && status.State != "waiting" {
			status.State = "starting"
		}
	} else if status.State != "draining" && status.State != "failed" {
		status.State = "closed"
	}
	return status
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
	create := func(tx *redis.Tx) error {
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
	}
	var err error
	for range 4 {
		err = s.client.Watch(ctx, create, s.roomCountKey(), receipt)
		if !errors.Is(err, redis.TxFailedErr) {
			break
		}
	}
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

// 只对管理员期望代次和命令编号做条件更新，续租和战斗序号不参与冲突判定。
var setDesiredScript = redis.NewScript(`
local desired,generation,command,digest=unpack(ARGV,1,4)
local previous=redis.call('GET',KEYS[2])
local r=redis.call('HMGET',KEYS[1],'generation','desired','operation_id','state','phase','window_id','boss_id','settled_boss')
if previous then
 if previous~=digest then return 'conflict' end
 if r[3]==command and r[4]=='failed' then return 'failed' end
 return 'duplicate'
end
if r[1]~=generation then return 'stale' end
if r[5]=='review' then return 'locked' end
if desired=='1' and redis.call('HEXISTS',KEYS[1],'duplicate_boss')==1 then return 'locked' end
if desired=='0' and (r[5]=='settling' or (r[6] and r[7]~=r[8])) then return 'locked' end
if desired=='1' and r[2]~='1' and (r[4]=='draining' or r[4]=='failed') then return 'stale' end
if desired~=r[2] then
 redis.call('HINCRBY',KEYS[1],'generation',1)
 if desired=='1' then redis.call('HSET',KEYS[1],'new_open',1) else redis.call('HDEL',KEYS[1],'new_open') end
end
local state='draining'
if desired=='1' then state=r[4]=='waiting' and 'waiting' or 'starting' end
redis.call('HSET',KEYS[1],'desired',desired,'state',state,'operation_id',command)
redis.call('HDEL',KEYS[1],'error')
redis.call('SET',KEYS[2],digest)
return 'accepted'`)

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
	// 未生效或重复的管理命令不能冻结玩家。冻结发生在撤销租约之前。
	var frozen *battleStream
	if !open && s.direct != nil && s.serialRoom(roomID).battle != nil {
		pipe := s.client.Pipeline()
		current := pipe.HMGet(ctx, key, "desired", "generation", "phase", "boss_id")
		prior := pipe.Exists(ctx, receipt)
		if _, err := pipe.Exec(ctx); err != nil {
			return err
		}
		b := s.serialRoom(roomID).battle
		fields := current.Val()
		if prior.Val() == 0 && stringValue(fields, 0) == "1" && stringValue(fields, 1) == generation && stringValue(fields, 2) == phaseFighting && stringValue(fields, 3) == b.boss.ID {
			if err := s.freezeBattle(ctx, roomID); err != nil {
				// 冻结请求可能已送达。关房失败时重建所有者，不能让正常房间一直拒绝输入。
				if s.serialRoom(roomID).battle == b {
					s.invalidateBattle(b)
				}
				return err
			}
			frozen = b
		}
	}
	state, err := setDesiredScript.Run(ctx, s.client, []string{key, receipt}, boolToRedis(open), generation, commandID, input).Text()
	if frozen != nil && (err != nil || state != "accepted") && s.serialRoom(roomID).battle == frozen {
		s.invalidateBattle(frozen)
	}
	if err != nil {
		return err
	}
	switch state {
	case "duplicate":
		return nil
	case "locked":
		return ErrBattleLocked
	case "conflict":
		return ErrRoomCommandConflict
	case "failed":
		if open {
			return ErrRoomStartFailed
		}
		return errors.New("房间进程未关闭")
	case "accepted":
	default:
		return ErrRoomGenerationConflict
	}
	if !open {
		return s.drainRoom(ctx, roomID)
	}
	if !s.roomLifecycle.Ready(ctx, roomID) {
		if err = s.roomLifecycle.OpenRoom(ctx, roomID); err != nil || !s.roomLifecycle.Ready(ctx, roomID) {
			if s.client.HGet(ctx, key, "state").Val() == "waiting" {
				return nil
			}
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

// 对同一个房间最多保持一项关闭任务。结果由后续 Tick 消费，发布通知始终在调用方执行。
func (s *Store) scheduleRoomClose(ctx context.Context, room, generation string) {
	done := make(chan error, 1)
	if _, loaded := s.roomRegistry.closing.LoadOrStore(room, done); loaded {
		return
	}
	go func() {
		defer s.lockRoom(room)()
		work, cancel := context.WithTimeout(ctx, 12*time.Second)
		defer cancel()
		fields, err := s.client.HMGet(work, s.roomControlKey(room), "desired", "generation", "state").Result()
		if err == nil && stringValue(fields, 0) == "0" && stringValue(fields, 1) == generation &&
			(stringValue(fields, 2) == "draining" || stringValue(fields, 2) == "failed") {
			err = s.drainRoom(work, room)
		}
		done <- err
	}()
}

func (s *Store) drainRoom(ctx context.Context, room string) error {
	s.serialRoom(room).battle = nil
	s.serialRoom(room).hot = roomHot{}
	key := s.roomControlKey(room)
	fields, err := s.client.HMGet(ctx, key, "desired", "generation").Result()
	if err != nil {
		return err
	}
	if stringValue(fields, 0) != "0" {
		return ErrRoomGenerationConflict
	}
	generation := stringValue(fields, 1)
	if err := s.roomLifecycle.CloseRoom(ctx, room); err != nil {
		return s.roomFailed(ctx, key, errors.New("房间进程未关闭"))
	}
	if _, err := s.releaseMembers(ctx, room, generation, "", ""); err != nil {
		return err
	}
	ok, err := s.client.Eval(ctx, `
if redis.call('HGET',KEYS[1],'desired')~='0' or redis.call('HGET',KEYS[1],'generation')~=ARGV[1] or
   redis.call('HLEN',KEYS[2])~=0 then return 0 end
redis.call('HSET',KEYS[1],'phase','idle','state','closed','closed_at',ARGV[2])
redis.call('HDEL',KEYS[1],'error','window_id','started_at','deadline_at','settled_boss')
return 1`, []string{key, s.roomMembersKey(room)}, generation, s.now().UnixMilli()).Int()
	if err == nil && ok != 1 {
		return ErrRoomGenerationConflict
	}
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

// 先锁定涉及的队列并校验所有房间，避免先删模板、更新队列时才发现仍在战斗。
func (s *Store) removeRoomTemplate(ctx context.Context, templateID string) error {
	defer s.lockRoom("cycle-queue")()
	pipe := s.client.TxPipeline()
	for _, room := range s.configuredRoomIDs() {
		queue, err := s.GetBossCycleQueueForRoom(ctx, room)
		if err != nil {
			return err
		}
		filtered := queue[:0]
		for _, id := range queue {
			if id != templateID {
				filtered = append(filtered, id)
			}
		}
		if len(filtered) == len(queue) {
			continue
		}
		defer s.lockRoom(room)()
		if err := s.EnsureRoomIdle(ctx, room); err != nil {
			return err
		}
		encoded, err := sonic.MarshalString(filtered)
		if err != nil {
			return err
		}
		key := s.bossCycleKeyForRoom(room)
		pipe.HSet(ctx, key, bossCycleQueueField, encoded)
		if len(filtered) == 0 {
			pipe.HSet(ctx, key, "enabled", "0")
		}
	}
	pipe.Del(ctx, s.bossTemplateKey(templateID), s.bossTemplateLootKey(templateID))
	pipe.SRem(ctx, s.bossTemplateIndexKey, templateID)
	_, err := pipe.Exec(ctx)
	return err
}
