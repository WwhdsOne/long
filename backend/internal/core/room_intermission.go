package core

import (
	"context"
	"errors"
	"fmt"
	"strconv"
	"strings"
	"time"

	"github.com/redis/go-redis/v9"
)

const roomChoicePeriod = 30 * time.Second

type roomAdvance struct {
	generation, window, previous, epoch, instance string
}

// 旧 owner 即使已经算出下一只 Boss，也不能越过已失效的租约提交。
// 结算引用、旧场次、继续名单、Boss 快照和房间阶段在同一条脚本里切换。
var advanceRoomScript = redis.NewScript(retireLootLua + retireCombatLua + `
local generation,window,old,epoch,instance,nextID=unpack(ARGV,1,6)
local room=redis.call('HMGET',KEYS[1],'desired','generation','window_id','phase','boss_id','settled_boss','epoch','instance')
if room[1]~='1' or room[2]~=generation or room[3]~=window or room[4]~='awaiting_settlement' or
   room[5]~=old or room[6]~=old then return 0 end
local count=redis.call('HLEN',KEYS[2])
local current=redis.call('HMGET',KEYS[3],'id','status','current_hp')
local fields=tonumber(ARGV[7])
if nextID=='' then
 if count~=0 or current[1]~=old then return 0 end
else
 if count==0 or (room[7] or '')~=epoch or (room[8] or '')~=instance then return 0 end
 if epoch~='' then
  local time=redis.call('TIME')
  if tonumber(redis.call('HGET',KEYS[1],'lease_until') or 0)<=time[1]*1000+math.floor(time[2]/1000) then return 0 end
 end
 if fields>0 then
  if current[1]~=old or current[2]~='defeated' then return 0 end
  for i=8+fields,#ARGV,2 do if not tonumber(ARGV[i]) then return 0 end end
 elseif current[1]~=nextID or current[2]~='active' then return 0 end
end
if current[1]==old and current[2]=='defeated' and current[3]=='0' and window==old and retireCombat(old) then return 2 end
if nextID=='' then
 redis.call('HSET',KEYS[1],'phase','idle')
else
 if fields>0 then
  redis.call('DEL',KEYS[3],KEYS[4])
  redis.call('HSET',KEYS[3],unpack(ARGV,8,7+fields))
  for i=8+fields,#ARGV,2 do redis.call('ZADD',KEYS[4],ARGV[i],ARGV[i+1]) end
 end
 redis.call('HSET',KEYS[1],'phase','fighting','boss_id',nextID)
end
redis.call('HDEL',KEYS[1],'window_id','started_at','deadline_at','settled_boss')
if nextID~='' then retireLoot(KEYS[1],KEYS[3],KEYS[5]) end
return 1`)

func (s *Store) commitRoomAdvance(ctx context.Context, room string, a roomAdvance, nextID string, values map[string]any, loot []redis.Z) error {
	keys := []string{s.roomControlKey(room), s.roomMembersKey(room), s.bossCurrentKeyForRoom(room), s.bossLootKey(nextID)}
	args := []any{a.generation, a.window, a.previous, a.epoch, a.instance, nextID, 2 * len(values)}
	for field, value := range values {
		args = append(args, field, value)
	}
	for _, item := range loot {
		args = append(args, item.Score, item.Member)
	}
	keys = append(keys, s.bossInstanceDirectory(), s.talentCombatStateIndexKey(a.previous), s.namespace+"room:bleeds:"+room)
	for {
		accepted, err := advanceRoomScript.Run(ctx, s.client, keys, args...).Int()
		if err != nil {
			return err
		}
		switch accepted {
		case 2:
			continue
		case 1:
			s.serialRoom(room).battle = nil
			return nil
		default:
			return ErrRoomGenerationConflict
		}
	}
}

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
if ARGV[4]=='1' then
 local n=math.max(0,redis.call('HLEN',KEYS[3])-1)
 redis.call('HSET',KEYS[1],'settled_boss',ARGV[1],'reward_boss',ARGV[1],
  'reward_state','granted','reward_total',n,'reward_granted',n)
 redis.call('HDEL',KEYS[1],'reward_failure')
 if ARGV[5]=='1' then redis.call('HSET',KEYS[1],'archived_boss',ARGV[1]) end
end
return 1`

func (s *Store) MarkRoomSettled(ctx context.Context, pipe redis.Pipeliner, boss *Boss) {
	if s.roomLifecycle == nil || boss == nil {
		return
	}
	now := s.now()
	pipe.Eval(ctx, roomSettlementLua, []string{s.roomControlKey(boss.RoomID), s.bossCurrentKeyForRoom(boss.RoomID), s.settlementKey(boss)},
		boss.ID, now.UnixMilli(), now.Add(roomChoicePeriod).UnixMilli(), "1", boolToRedis(s.bossHistoryStore != nil))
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
local state=redis.call('HMGET',KEYS[2],'desired','phase','generation','window_id','deadline_at','epoch')
if session[1]~=ARGV[2] or session[2]~=ARGV[3] or session[3]~=state[3] or
   state[1]~='1' or state[4]~=ARGV[4] or redis.call('HGET',KEYS[3],ARGV[1])~=ARGV[2] then return 0 end
local now=tonumber(ARGV[6])
if state[6] then
 local clock=redis.call('TIME')
 now=math.max(now,clock[1]*1000+math.floor(clock[2]/1000))
end
if state[2]=='intermission' then
 if now>=tonumber(state[5] or 0) then return 0 end
elseif state[2]~='awaiting_settlement' or ARGV[5]~='exit' or session[4]~=ARGV[4] then
 return 0
end
if ARGV[5]=='continue' then
 if redis.call('HGET',KEYS[6],'enabled')~='1' then return 0 end
 redis.call('HSET',KEYS[1],'choice_window',ARGV[4])
else
 local delay=tonumber(ARGV[8])
 if delay>0 then redis.call('SET',KEYS[7],now+delay,'PX',delay) end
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
	// 场间选择与清退、推进在 Redis 原子排序。等待发奖所持的房间锁会占用玩家的选择时间。
	result, err := s.client.Eval(ctx, roomChoiceLua, []string{s.roomSessionKey(nickname), s.roomControlKey(room),
		s.roomMembersKey(room), s.playerRoomKey(nickname), receipt, s.bossCycleKeyForRoom(room), s.playerRoomCooldownKey(nickname)},
		nickname, choice.SessionID, choice.MembershipVersion, choice.WindowID, choice.Choice, s.now().UnixMilli(), input,
		s.roomConfig.SwitchCooldown.Milliseconds()).Int()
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

// 清退按小批次核对房间代次、窗口和会话。旧回调不能从下一场或重开的房间中踢人。
var releaseMemberScript = redis.NewScript(`
local generation,window,keep=unpack(ARGV,1,3)
local room=redis.call('HMGET',KEYS[1],'desired','generation','phase','window_id')
if room[2]~=generation then return {'stale'} end
if window=='' then
 if room[1]~='0' then return {'stale'} end
elseif room[1]~='1' or room[3]~='intermission' or room[4]~=window then
 return {'stale'}
end
local released={'ok'}
for i=3,#KEYS,2 do
 local name,id=ARGV[i+1],ARGV[i+2]
 if redis.call('HGET',KEYS[2],name)==id then
  local session=redis.call('HMGET',KEYS[i],'id','choice_window','generation')
  if session[1]~=id then
   redis.call('HDEL',KEYS[2],name)
  elseif keep=='' or session[2]~=keep or session[3]~=generation then
   redis.call('HDEL',KEYS[2],name)
   redis.call('DEL',KEYS[i])
   redis.call('SET',KEYS[i+1],'hall')
   table.insert(released,name)
  end
 end
end
return released`)

func (s *Store) releaseMembers(ctx context.Context, room, generation, window, keepWindow string) ([]string, error) {
	key := s.roomMembersKey(room)
	members, err := s.client.HGetAll(ctx, key).Result()
	if err != nil {
		return nil, err
	}
	var released []string
	keys := []string{s.roomControlKey(room), key}
	args := []any{generation, window, keepWindow}
	flush := func() error {
		result, err := releaseMemberScript.Run(ctx, s.client, keys, args...).StringSlice()
		if err != nil {
			return err
		}
		if len(result) == 0 || result[0] != "ok" {
			return ErrRoomGenerationConflict
		}
		for _, name := range result[1:] {
			released = append(released, name)
			s.frozenStats.Delete(members[name])
		}
		keys, args = keys[:2], args[:3]
		return nil
	}
	for nickname, id := range members {
		keys = append(keys, s.roomSessionKey(nickname), s.playerRoomKey(nickname))
		args = append(args, nickname, id)
		if len(keys) == 2+2*64 {
			if err = flush(); err != nil {
				return released, err
			}
		}
	}
	if len(keys) > 2 {
		err = flush()
	}
	return released, err
}

var finishRosterScript = redis.NewScript(`
local room=redis.call('HMGET',KEYS[1],'desired','generation','phase','window_id','deadline_at')
if room[1]~='1' or room[2]~=ARGV[1] or room[3]~='intermission' or room[4]~=ARGV[2] or
   tonumber(room[5] or 0)>tonumber(ARGV[3]) then return 0 end
redis.call('HSET',KEYS[1],'phase','awaiting_settlement')
return 1`)

// TickRoomSessions 同步完成一次扫描及本轮结算，通知由调用线程依次发出。
func (s *Store) TickRoomSessions(ctx context.Context, notify ...func(StateChange)) error {
	ticks := make(chan time.Time, 1)
	ticks <- time.Time{}
	close(ticks)
	var problems []error
	s.RunRoomSessions(ctx, ticks, func(change StateChange) {
		for _, send := range notify {
			if send != nil {
				send(change)
			}
		}
	}, func(err error) { problems = append(problems, err) })
	if ctx.Err() != nil {
		problems = append(problems, ctx.Err())
	}
	return errors.Join(problems...)
}

// RunRoomSessions 每次扫描只为未处理的房间启动任务。单房慢结算不能阻塞其他房间
// 本轮或下轮的清退。回调保持串行，关闭时先停止调度，再等在途任务返回。
func (s *Store) RunRoomSessions(ctx context.Context, ticks <-chan time.Time, notify func(StateChange), report func(error)) {
	if s.roomLifecycle == nil {
		return
	}
	type result struct {
		room, nextBoss string
		changed        bool
		err            error
	}
	active := make(map[string]bool)
	completed := make(chan result)
	schedule := func(room, bossID string) {
		if active[room] {
			return
		}
		active[room] = true
		go func() {
			if bossID != "" {
				changed, again, err := s.syncBattle(ctx, room, bossID)
				if !again {
					bossID = ""
				}
				completed <- result{room, bossID, changed, err}
				return
			}
			released, changed, err := s.advanceIntermission(ctx, room)
			completed <- result{room, "", changed || len(released) > 0, err}
		}()
	}
	publish := func(room string) {
		if notify != nil {
			notify(StateChange{Type: StateChangeBossChanged, RoomID: room, BroadcastUserAll: true})
		}
	}
	stopping := ctx.Done()
	for ticks != nil || len(active) > 0 {
		select {
		case <-stopping:
			ticks, stopping = nil, nil
		case _, ok := <-ticks:
			if !ok {
				ticks = nil
				continue
			}
			if err := s.scanRoomWindows(ctx, schedule, publish); err != nil && report != nil {
				report(err)
			}
		case task := <-completed:
			delete(active, task.room)
			if task.nextBoss != "" && ticks != nil && ctx.Err() == nil {
				schedule(task.room, task.nextBoss)
			}
			if task.err != nil && report != nil {
				report(fmt.Errorf("房间 %s 同步战斗或推进窗口失败 %w", task.room, task.err))
			}
			if task.changed {
				publish(task.room)
			}
		}
	}
}

func (s *Store) scanRoomWindows(ctx context.Context, schedule func(string, string), publish func(string)) error {
	ids := s.configuredRoomIDs()
	pipe := s.client.Pipeline()
	times := make([]*redis.SliceCmd, len(ids))
	for i, room := range ids {
		times[i] = pipe.HMGet(ctx, s.roomControlKey(room), "deadline_at", "phase", "settled_boss", "boss_id", "desired", "state", "generation")
	}
	_, batchErr := pipe.Exec(ctx)
	var problems []error
	for i, room := range ids {
		fields, readErr := times[i].Result()
		if readErr != nil {
			problems = append(problems, fmt.Errorf("读取房间 %s 窗口失败 %w", room, readErr))
			continue
		}
		if stringValue(fields, 1) == phaseReview {
			continue
		}
		if stringValue(fields, 4) == "0" {
			if state := stringValue(fields, 5); state == "draining" || state == "failed" {
				s.scheduleRoomClose(ctx, room, stringValue(fields, 6))
			}
			continue
		}
		deadline := int64Value(fields, 0)
		phase := stringValue(fields, 1)
		if phase == phaseFighting && s.direct != nil && !s.direct.stopping.Load() && s.roomLifecycle.Ready(ctx, room) {
			schedule(room, stringValue(fields, 3))
			continue
		}
		pending := phase == phaseSettling || (phase == phaseIntermission || phase == phaseAwaiting) && stringValue(fields, 2) != stringValue(fields, 3)
		if !pending && (deadline == 0 || deadline > s.now().UnixMilli()) {
			continue
		}
		schedule(room, "")
	}
	// 先完成本轮调度再移除已结束的任务，避免使用过时的目录再次关房。
	s.roomRegistry.closing.Range(func(key, value any) bool {
		select {
		case err := <-value.(chan error):
			s.roomRegistry.closing.CompareAndDelete(key, value)
			room := key.(string)
			if err != nil {
				problems = append(problems, fmt.Errorf("恢复房间 %s 关闭失败 %w", room, err))
			} else {
				publish(room)
			}
		default:
		}
		return true
	})
	if len(problems) == 0 {
		return batchErr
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
	var released []string
	if r["phase"] == phaseIntermission {
		cycle, err := s.bossCycleEnabledForRoom(ctx, room)
		if err != nil {
			return nil, false, err
		}
		keep := r["window_id"]
		if !cycle {
			keep = ""
		}
		released, err = s.releaseMembers(ctx, room, r["generation"], r["window_id"], keep)
		if err != nil {
			return released, false, err
		}
		ok, err := finishRosterScript.Run(ctx, s.client, []string{key}, r["generation"], r["window_id"], s.now().UnixMilli()).Int()
		if err != nil {
			return released, false, err
		}
		if ok != 1 {
			return released, false, ErrRoomGenerationConflict
		}
	}
	count, err := s.client.HLen(ctx, s.roomMembersKey(room)).Result()
	if err != nil {
		return released, false, err
	}
	changed := r["phase"] == phaseIntermission || len(released) > 0
	if r["settled_boss"] != r["boss_id"] {
		if err = s.recoverRoomSettlement(ctx, room, r["boss_id"]); err != nil {
			return released, changed, err
		}
		changed = true
	}
	a := roomAdvance{generation: r["generation"], window: r["window_id"], previous: r["boss_id"], epoch: r["epoch"], instance: r["instance"]}
	if count > 0 {
		if !s.roomLifecycle.Ready(ctx, room) || a.epoch != "" && strconv.FormatUint(s.RoomEpoch(ctx, room), 10) != a.epoch {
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
		if boss.ID == a.previous {
			boss, err = s.activateNextBossFromCycleForRoom(ctx, room, boss.TemplateID, a)
			if err != nil {
				return released, changed, err
			}
			if boss != nil {
				return released, true, nil
			}
		}
		if boss == nil || boss.Status != bossStatusActive || strings.TrimSpace(boss.ID) == "" {
			return released, changed, ErrRoomNotJoinable
		}
		err = s.commitRoomAdvance(ctx, room, a, boss.ID, nil, nil)
		return released, changed || err == nil, err
	}
	err = s.commitRoomAdvance(ctx, room, a, "", nil, nil)
	return released, changed || err == nil, err
}
