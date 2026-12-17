package core

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"errors"
	"fmt"
	randv2 "math/rand/v2"
	"strconv"
	"strings"
	"time"
	"unicode"
	"unicode/utf8"

	"github.com/redis/go-redis/v9"
	"github.com/vmihailenco/msgpack/v5"
)

const roomRewardVersion = "v2"

// RoomSettlementStatus 只供后台读取，人数来自持久化的收据，不含昵称和奖励明细。
type RoomSettlementStatus struct {
	BossID      string `json:"bossId"`
	State       string `json:"state"`
	Failure     string `json:"failure,omitempty"`
	CountsKnown bool   `json:"countsKnown"`
	Qualified   int64  `json:"qualified"`
	Granted     int64  `json:"granted"`
}

func roomSettlementStatus(record map[string]string) *RoomSettlementStatus {
	bossID := record["reward_boss"]
	switch record["phase"] {
	case phaseIntermission, phaseSettling, phaseAwaiting:
		// 在致命攻击与创建结算方案之间重启时，不能把上一场的结果显示为本场。
		if id := record["boss_id"]; id != "" && id != bossID {
			return &RoomSettlementStatus{BossID: id, State: "pending"}
		}
	}
	if bossID == "" {
		return nil
	}
	status := &RoomSettlementStatus{BossID: bossID, State: record["reward_state"],
		CountsKnown: record["reward_total"] != "", Qualified: int64FromString(record["reward_total"]),
		Granted: int64FromString(record["reward_granted"])}
	switch reason := record["reward_failure"]; reason {
	case "legacy_lock", "legacy_instance", "plan", "grant", "history", "finalize":
		status.Failure = reason
	}
	return status
}

// 出错时按当前场次记录匿名汇总。已成功的并发重试以及下一场均不允许回写。
var settlementFailureScript = redis.NewScript(`
if redis.call('HGET',KEYS[1],'boss_id')~=ARGV[1] or
   redis.call('HGET',KEYS[1],'settled_boss')==ARGV[1] then return 0 end
local state='retrying'
if ARGV[2]=='legacy_lock' then state='review' end
local granted=0
if ARGV[3]~='' then granted=math.max(0,redis.call('HLEN',KEYS[2])-1) end
redis.call('HSET',KEYS[1],'reward_boss',ARGV[1],'reward_state',state,
 'reward_failure',ARGV[2],'reward_total',ARGV[3],'reward_granted',granted)
return 1`)

func (s *Store) settlementFailure(ctx context.Context, boss *Boss, plan *bossSettlement, stage string, cause error) error {
	if s.roomLifecycle == nil {
		return cause
	}
	total := ""
	if plan != nil {
		total = strconv.Itoa(len(plan.Players))
	}
	report, cancel := context.WithTimeout(context.WithoutCancel(ctx), 500*time.Millisecond)
	defer cancel()
	err := settlementFailureScript.Run(report, s.client, []string{s.roomControlKey(boss.RoomID), s.settlementKey(boss)}, boss.ID, stage, total).Err()
	if err != nil {
		return errors.Join(cause, err)
	}
	return cause
}

func validBossInstanceID(id string) bool {
	return id != "" && len(id) <= 256 && strings.TrimSpace(id) == id && utf8.ValidString(id) && strings.IndexFunc(id, unicode.IsControl) == -1
}

func (s *Store) bossInstanceDirectory() string { return s.namespace + "room:boss-instances" }

// 手工指定的 ID 也必须全局唯一。旧实例存在奖励记录或伤害榜时不得重复使用。
func (s *Store) reserveBossInstance(ctx context.Context, room, id string) (string, error) {
	// 新实例不得覆盖 boss:pool:*:loot 模板、历史键或产生含分隔符的玩家状态键。
	// 仅在分配新实例时换用随机编号，不改变旧场次的读取及结算。
	if validBossInstanceID(id) && !strings.Contains(id, ":") && id != "pool" && id != "history" {
		used, err := s.client.Exists(ctx, s.bossRewardLockKey(id), s.bossDamageKey(id), s.exactBossDamageKey(id)).Result()
		if err != nil {
			return "", err
		}
		if used == 0 {
			ok, err := s.client.HSetNX(ctx, s.bossInstanceDirectory(), id, room).Result()
			if err != nil || ok {
				return id, err
			}
		}
	}
	for {
		id = "boss-" + rand.Text()
		ok, err := s.client.HSetNX(ctx, s.bossInstanceDirectory(), id, room).Result()
		if err != nil || ok {
			return id, err
		}
	}
}

// 此方法与所有场次推进操作共用房间锁。缺失或已被替换的旧 Boss 不能自动发奖。
func (s *Store) recoverRoomSettlement(ctx context.Context, room, bossID string) error {
	boss, err := s.currentBossForRoom(ctx, room)
	if err != nil {
		return err
	}
	if boss == nil || boss.ID != bossID || boss.Status != bossStatusDefeated || boss.CurrentHP != 0 {
		return errors.New("结算中的 Boss 实例不匹配")
	}
	if _, err = s.finalizeBossKill(ctx, boss); err != nil {
		return err
	}
	settled, err := s.client.HGet(ctx, s.roomControlKey(room), "settled_boss").Result()
	if err != nil {
		return err
	}
	if settled != bossID {
		return errors.New("房间奖励尚未确认")
	}
	return nil
}

type bossGrant struct {
	Nickname                                      string
	Gold, Stones, InscriptionStones, TalentPoints int64
	Rewards                                       []Reward
}

type bossGrantTask struct {
	ID, Cycle string
	Target    int64
	ExpireAt  int64
}

type bossSettlement struct {
	Version, RoomID, BossID string
	GrantedAt               int64
	Players                 []bossGrant
	Tasks                   []bossGrantTask
}

func (s *Store) settlementKey(boss *Boss) string {
	return s.namespace + "room:settlement:" + roomDigest(boss.RoomID, boss.ID)
}

func (s *Store) settlementRoller(ctx context.Context, boss *Boss) (func(int) int, error) {
	if s.roomLifecycle == nil {
		return s.roll, nil
	}
	// 种子只保存在服务端。升级前已经开战的实例在首次入房时补齐。
	fields, err := s.client.HMGet(ctx, s.bossCurrentKeyForRoom(boss.RoomID), "settlement_seed", "settlement_version", "id").Result()
	if err != nil {
		return nil, err
	}
	seed := stringValue(fields, 0)
	if stringValue(fields, 1) != roomRewardVersion || stringValue(fields, 2) != boss.ID {
		return nil, errors.New("结算规则版本或实例不匹配")
	}
	if seed == "" {
		return nil, errors.New("战斗实例缺少结算种子")
	}
	source := randv2.NewChaCha8(sha256.Sum256([]byte(roomDigest(roomRewardVersion, seed, boss.RoomID, boss.ID))))
	return randv2.New(source).IntN, nil
}

// 结算计划由实例、固定种子和已封存的贡献榜确定。后续只使用首次保存的计划。
func (s *Store) planBossSettlement(ctx context.Context, boss *Boss) (*bossSettlement, error) {
	key := s.settlementKey(boss)
	raw, err := s.client.HGet(ctx, key, "plan").Bytes()
	if errors.Is(err, redis.Nil) {
		plan, planErr := s.buildBossSettlement(ctx, boss)
		if planErr != nil {
			return nil, planErr
		}
		raw, err = msgpack.Marshal(plan)
		if err != nil {
			return nil, err
		}
		created, saveErr := s.client.HSetNX(ctx, key, "plan", raw).Result()
		if saveErr != nil {
			return nil, saveErr
		}
		if created {
			return plan, nil
		}
		raw, err = s.client.HGet(ctx, key, "plan").Bytes()
	}
	if err != nil {
		return nil, err
	}
	var plan bossSettlement
	if err = msgpack.Unmarshal(raw, &plan); err != nil {
		return nil, err
	}
	if plan.Version != roomRewardVersion || plan.BossID != boss.ID || plan.RoomID != boss.RoomID {
		return nil, errors.New("结算方案与战斗实例不匹配")
	}
	return &plan, nil
}

// 旧存档可能只有历史和资产。先保留旧计数，再写本场计划和历史，重试直接复用计划。
func (s *Store) restoreMissingKills(ctx context.Context, players []bossGrant) error {
	pipe := s.client.Pipeline()
	total := pipe.Exists(ctx, s.totalBossKillsKey())
	records := make([]*redis.SliceCmd, len(players))
	for i, player := range players {
		records[i] = pipe.HMGet(ctx, s.resourceKey(player.Nickname), "boss_kills", "gold", "stones", "inscription_stones", "talent_points")
	}
	if _, err := pipe.Exec(ctx); err != nil {
		return err
	}
	if total.Val() == 0 {
		count, err := s.totalBossKills(ctx)
		if err != nil {
			return err
		}
		if err := s.client.SetNX(ctx, s.totalBossKillsKey(), count, 0).Err(); err != nil {
			return err
		}
	}
	for i, record := range records {
		values := record.Val()
		if values[0] == nil && (values[1] != nil || values[2] != nil || values[3] != nil || values[4] != nil) {
			if _, err := s.restorePlayerKills(ctx, players[i].Nickname); err != nil {
				return err
			}
		}
	}
	return nil
}

func (s *Store) buildBossSettlement(ctx context.Context, boss *Boss) (*bossSettlement, error) {
	roll, err := s.settlementRoller(ctx, boss)
	if err != nil {
		return nil, err
	}
	loot, err := s.loadBossLoot(ctx, boss.ID)
	if err != nil {
		return nil, err
	}
	participants, err := s.allBossDamage(ctx, boss.ID)
	if err != nil {
		return nil, err
	}
	when := s.now()
	if boss.DefeatedAt > 0 {
		when = time.Unix(boss.DefeatedAt, 0)
	}
	plan := &bossSettlement{Version: roomRewardVersion, RoomID: boss.RoomID, BossID: boss.ID, GrantedAt: when.Unix()}
	minDamage := bossKillThreshold(boss.MaxHP)
	for _, entry := range participants {
		nickname := entry.Nickname
		if nickname == "" || entry.Damage < minDamage {
			continue
		}
		grant := bossGrant{
			Nickname:          nickname,
			Gold:              rollResourceReward(roll, boss.GoldOnKill, 0.75, 1.25),
			Stones:            rollResourceReward(roll, boss.StoneOnKill, 0.67, 1.33),
			InscriptionStones: rollInscriptionStoneReward(roll, boss.InscriptionStoneDropRatePercent, boss.InscriptionStoneDropCountMin, boss.InscriptionStoneDropCountMax),
			TalentPoints:      maxInt64(0, boss.TalentPointsOnKill),
		}
		for _, drop := range rollLootDropsWith(loot, roll) {
			grant.Rewards = append(grant.Rewards, Reward{BossID: boss.ID, BossName: strings.TrimSpace(boss.Name), ItemID: drop.ItemID, ItemName: drop.ItemName, ImagePath: drop.ImagePath, ImageAlt: drop.ImageAlt, GrantedAt: plan.GrantedAt})
		}
		plan.Players = append(plan.Players, grant)
	}
	if s.taskDefinitionStore != nil && len(plan.Players) > 0 {
		defs, err := s.taskDefinitionStore.ListActiveTaskDefinitions(ctx, plan.GrantedAt)
		if err != nil {
			return nil, err
		}
		for _, def := range defs {
			def = NormalizeTaskDefinitionModel(def)
			if !taskMatchesEvent(def, TaskEventBossKill) {
				continue
			}
			task := bossGrantTask{ID: def.TaskID, Cycle: currentTaskCycleKey(def, when), Target: def.TargetValue}
			if ttl := taskCycleTTL(def, plan.GrantedAt); ttl > 0 {
				task.ExpireAt = time.Now().Add(ttl).Unix()
			}
			plan.Tasks = append(plan.Tasks, task)
		}
	}
	if err := s.restoreMissingKills(ctx, plan.Players); err != nil {
		return nil, err
	}
	return plan, nil
}

// 每人一次原子入账。脚本异常并不会回滚 Redis 写入，因此先核对所有类型和计数字段。
const applyBossGrantLua = `
local function check(key,kind)
 local actual=redis.call('TYPE',key).ok
 if actual~='none' and actual~=kind then error('结算数据类型错误') end
end
local function checkCounter(key,field,amount)
 local value=redis.call('HGET',key,field) or '0'
 if (value~='0' and not string.match(value,'^%-?[1-9]%d*$')) or
    math.abs(tonumber(value)) + tonumber(amount)>9.22e18 then error('结算计数异常') end
end
local player=ARGV[1]
local receipt='received:'..player
if redis.call('EXISTS',KEYS[2])~=0 or redis.call('HEXISTS',KEYS[1],receipt)==1 then return 0 end
if redis.call('HEXISTS',KEYS[1],'plan')~=1 then return redis.error_reply('结算计划缺失') end
local items=tonumber(ARGV[7])
local tasks=tonumber(ARGV[8])
local fields={'gold','stones','inscription_stones','talent_points','boss_kills'}
check(KEYS[3],'hash')
for i,field in ipairs(fields) do
 local delta=1
 if i<5 then delta=ARGV[i+1] end
 checkCounter(KEYS[3],field,delta)
end
if items>0 then
 check(KEYS[4],'set')
 check(KEYS[5],'hash')
 for i=1,items do
  if redis.call('EXISTS',KEYS[5+i])==1 then return redis.error_reply('装备实例编号已被占用') end
 end
end
local base=5+items
for i=1,tasks do
 local key=KEYS[base+i*2-1]
 check(key,'hash')
 check(KEYS[base+i*2],'set')
 checkCounter(key,'progress',1)
end
for i=1,4 do
 if ARGV[i+1]~='0' then redis.call('HINCRBY',KEYS[3],fields[i],ARGV[i+1]) end
end
redis.call('HINCRBY',KEYS[3],'boss_kills',1)
for i=1,items do
 redis.call('HSET',KEYS[5+i],'item_id',ARGV[8+2*i],'enhance_level','0','spent_stones','0',
            'bound','0','locked','0','created_at',ARGV[6],'affixes','[]')
 redis.call('SADD',KEYS[4],ARGV[7+2*i])
end
local offset=8+2*items
if items>0 then
 redis.call('HSET',KEYS[5],'boss_id',ARGV[offset+1],'boss_name',ARGV[offset+2],
            'item_id',ARGV[offset+3],'item_name',ARGV[offset+4],'granted_at',ARGV[6],
            'recent_rewards',ARGV[offset+5])
 offset=offset+5
end
for i=1,tasks do
 local key=KEYS[base+i*2-1]
 local participants=KEYS[base+i*2]
 local target=ARGV[offset+2*i-1]
 local expiry=ARGV[offset+2*i]
 local progress=redis.call('HINCRBY',key,'progress',1)
 redis.call('HSET',key,'target_value',target)
 if redis.call('HGET',key,'status')~='claimed' then
  if tonumber(target)>0 and progress>=tonumber(target) then
   redis.call('HSET',key,'status','completed_unclaimed')
   if (redis.call('HGET',key,'completed_at') or '0')=='0' then
    redis.call('HSET',key,'completed_at',ARGV[6])
   end
  else redis.call('HSET',key,'status','in_progress') end
 end
 redis.call('SADD',participants,player)
 if expiry~='0' then
  redis.call('EXPIREAT',key,expiry)
  redis.call('EXPIREAT',participants,expiry)
 end
end
redis.call('HSET',KEYS[1],receipt,'1')
return 1`

var applyBossGrantScript = redis.NewScript(applyBossGrantLua)

func (s *Store) queueBossGrant(ctx context.Context, pipe redis.Pipeliner, key string, plan *bossSettlement, grant bossGrant) {
	nickname := grant.Nickname
	keys := []string{key, s.bossRewardLockKey(plan.BossID), s.resourceKey(nickname), s.playerInstancesKey(nickname), s.lastRewardKey(nickname)}
	args := []any{nickname, grant.Gold, grant.Stones, grant.InscriptionStones, grant.TalentPoints, plan.GrantedAt, len(grant.Rewards), len(plan.Tasks)}
	for i, reward := range grant.Rewards {
		instanceID := "inst-b-" + roomDigest(plan.RoomID, plan.BossID, nickname, strconv.Itoa(i))[:32]
		keys = append(keys, s.equipmentInstanceKey(instanceID))
		args = append(args, instanceID, reward.ItemID)
	}
	if len(grant.Rewards) > 0 {
		record := rewardRecordValues(grant.Rewards)
		args = append(args, record["boss_id"], record["boss_name"], record["item_id"], record["item_name"], record["recent_rewards"])
	}
	for _, task := range plan.Tasks {
		keys = append(keys, s.taskProgressKey(nickname, task.ID, task.Cycle), s.taskParticipantsKey(task.ID, task.Cycle))
		args = append(args, task.Target, task.ExpireAt)
	}
	// 同一管线首条 EVAL 预热脚本，其余按摘要执行，避免为每个获奖人重复传输整段 Lua。
	if pipe.Len() == 0 {
		applyBossGrantScript.Eval(ctx, pipe, keys, args...)
	} else {
		applyBossGrantScript.EvalSha(ctx, pipe, keys, args...)
	}
}

// 首次完成时增加一次全服计数。旧版永久锁不能证明资产是否已入账，保留原状等待核查。
func (s *Store) completeSettlement(ctx context.Context, boss *Boss, plan *bossSettlement) (bool, error) {
	marker := s.bossRewardLockKey(boss.ID)
	receipt := s.settlementKey(boss)
	total := s.totalBossKillsKey()
	granted := false
	err := s.client.Watch(ctx, func(tx *redis.Tx) error {
		exists, err := tx.Exists(ctx, marker).Result()
		if err != nil || exists != 0 {
			return err
		}
		count, err := tx.HLen(ctx, receipt).Result()
		if err != nil {
			return err
		}
		if count != int64(len(plan.Players)+1) {
			return errors.New("结算收据不完整")
		}
		value, err := tx.Get(ctx, total).Int64()
		if err != nil && !errors.Is(err, redis.Nil) {
			return err
		}
		if value >= 1<<63-1 {
			return errors.New("全服击杀数超出上限")
		}
		_, err = tx.TxPipelined(ctx, func(p redis.Pipeliner) error {
			p.Incr(ctx, total)
			p.Set(ctx, marker, roomRewardVersion+":"+boss.RoomID, 0)
			p.Expire(ctx, receipt, 72*time.Hour)
			s.MarkRoomSettled(ctx, p, boss)
			return nil
		})
		granted = err == nil
		return err
	}, marker, total)
	return granted, err
}

func (s *Store) finalizeBossKill(ctx context.Context, boss *Boss) (*Boss, error) {
	if boss == nil || strings.TrimSpace(boss.ID) == "" {
		return nil, nil
	}
	if s.roomLifecycle != nil {
		current, err := s.currentBossForRoom(ctx, boss.RoomID)
		if err != nil {
			return nil, err
		}
		if current == nil || current.ID != boss.ID || current.Status != bossStatusDefeated || current.CurrentHP > 0 {
			return current, nil
		}
		boss = current
		if err = s.BeginRoomIntermission(ctx, boss); err != nil {
			return nil, err
		}
	}
	marker := s.bossRewardLockKey(boss.ID)
	previous, err := s.client.Get(ctx, marker).Result()
	if err == nil {
		if s.roomLifecycle != nil && previous != roomRewardVersion+":"+boss.RoomID {
			return boss, s.settlementFailure(ctx, boss, nil, "legacy_lock", errors.New("旧版结算锁需要人工核查"))
		}
		return s.currentBossForRoom(ctx, boss.RoomID)
	}
	if !errors.Is(err, redis.Nil) {
		return boss, err
	}
	plan, err := s.planBossSettlement(ctx, boss)
	if err != nil {
		return boss, s.settlementFailure(ctx, boss, nil, "plan", err)
	}
	pipe := s.client.Pipeline()
	key := s.settlementKey(boss)
	for _, grant := range plan.Players {
		s.queueBossGrant(ctx, pipe, key, plan, grant)
		if pipe.Len() >= 64 {
			if _, err = pipe.Exec(ctx); err != nil {
				return boss, s.settlementFailure(ctx, boss, plan, "grant", err)
			}
		}
	}
	if _, err = pipe.Exec(ctx); err != nil {
		return boss, s.settlementFailure(ctx, boss, plan, "grant", err)
	}
	if err = s.SaveBossToHistory(ctx, boss); err != nil {
		return boss, s.settlementFailure(ctx, boss, plan, "history", err)
	}
	for attempt := 0; attempt < 4; attempt++ {
		granted, err := s.completeSettlement(ctx, boss, plan)
		if errors.Is(err, redis.TxFailedErr) {
			continue
		}
		if err != nil {
			return boss, s.settlementFailure(ctx, boss, plan, "finalize", err)
		}
		if s.roomLifecycle != nil {
			return boss, nil
		}
		if !granted {
			return s.currentBossForRoom(ctx, boss.RoomID)
		}
		enabled, err := s.bossCycleEnabledForRoom(ctx, boss.RoomID)
		if err != nil {
			return nil, err
		}
		if enabled {
			next, err := s.activateNextBossFromCycleForRoom(ctx, boss.RoomID, boss.TemplateID)
			if err != nil && !errors.Is(err, ErrBossPoolEmpty) && !errors.Is(err, ErrBossCycleQueueEmpty) {
				return nil, err
			}
			if next != nil {
				return next, nil
			}
		}
		return s.currentBossForRoom(ctx, boss.RoomID)
	}
	return boss, s.settlementFailure(ctx, boss, plan, "finalize", fmt.Errorf("房间 %s 结算并发冲突: %w", boss.RoomID, redis.TxFailedErr))
}

func newSettlementSeed() string { return rand.Text() }
