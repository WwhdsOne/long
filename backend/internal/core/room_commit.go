package core

import (
	"context"
	"errors"
	"strconv"
	"sync"

	"github.com/redis/go-redis/v9"
)

// 单房命令在确认回复之前核对归属、快照、会话与场次。大整数血量作为十进制字符串传递。
// Redis 脚本运行错误不会自动撤销早先写入，所有可能出现类型或非数字错误的键先校验。
var commitBattleScript = redis.NewScript(exactBossDamageLua + `
local room,owner,epoch,seq,boss,nick,sid=unpack(ARGV,1,7)
local old=redis.call('GET',KEYS[12])
if old then return {'replay',old} end
local t=redis.call('TIME')
local now=t[1]*1000+math.floor(t[2]/1000)
local issued=tonumber(ARGV[21])
if issued~=0 and (issued<now-60000 or issued>now+10000) then return {'expired'} end
local control=redis.call('HMGET',KEYS[1],'desired','instance','epoch','seq','lease_until','phase','boss_id','generation')
if control[1]~='1' or control[2]~=owner or control[3]~=epoch or (control[4] or '0')~=seq or
   tonumber(control[5] or '0')<=now or control[6]~='fighting' or control[7]~=boss then return {'stale'} end
local session=redis.call('HMGET',KEYS[2],'id','room_id','generation')
if session[1]~=sid or session[2]~=room or session[3]~=control[8] or redis.call('HGET',KEYS[3],nick)~=sid then return {'locked'} end
local live=redis.call('HMGET',KEYS[4],'id','current_hp','status')
if live[1]~=boss or live[2]~=ARGV[8] or live[3]~='active' then return {'stale'} end
local click=ARGV[16]=='1'
if click and tonumber(redis.call('GET',KEYS[15]) or 0)>tonumber(ARGV[15]) then return {'banned'} end
if ARGV[23]~='' then
 local last=redis.call('HMGET',KEYS[5],'state','last_session','last_click_ms','last_combo')
 if last[1]~=ARGV[23] or last[2]~=sid or last[3]~=ARGV[24] or last[4]~=ARGV[25] or redis.call('EXISTS',KEYS[16])~=0 then return {'reload'} end
end
local function check(index,kind)
 local ty=redis.call('TYPE',KEYS[index]).ok
 if ty~='none' and ty~=kind then error('非法战斗存储类型 '..index) end
end
local function counter(value)
 if value and (not string.match(value,'^%d+$') or (#value>1 and string.sub(value,1,1)=='0') or #value>19 or (#value==19 and value>='9223372036854775807')) then error('战斗计数异常') end
end
check(5,'hash')
check(6,'set')
check(7,'zset')
check(13,'zset')
check(14,'list')
counter(seq)
local tasks=tonumber(ARGV[22])
if click then
 counter(redis.call('HGET',KEYS[8],'click_count'))
 counter(redis.call('GET',KEYS[11]))
 check(9,'zset')
 check(10,'zset')
 for i=1,tasks do
  counter(redis.call('HGET',KEYS[15+2*i],'progress'))
  check(16+2*i,'set')
 end
end

local damage
local eventsEnd=#ARGV
if #KEYS==17+2*tasks then
 damage=addDamage(KEYS[7],KEYS[#KEYS],nick,ARGV[12],ARGV[#ARGV])
 eventsEnd=eventsEnd-1
elseif ARGV[12]~='0' then damage=redis.call('ZINCRBY',KEYS[7],ARGV[12],nick)
else damage=redis.call('ZSCORE',KEYS[7],nick) or '0' end
redis.call('HINCRBY',KEYS[1],'seq',1)
redis.call('HSET',KEYS[4],'current_hp',ARGV[9],'parts',ARGV[10],'status',ARGV[13])
redis.call('HSET',KEYS[5],'state',ARGV[11],'last_session',sid)
redis.call('SADD',KEYS[6],nick)
if ARGV[20]=='0' then redis.call('ZREM',KEYS[13],nick)
else redis.call('ZADD',KEYS[13],ARGV[20],nick) end
local members=redis.call('ZCARD',KEYS[7])
local count='0'
if click then
 redis.call('HSET',KEYS[5],'last_click_ms',ARGV[14],'last_combo',ARGV[17])
 redis.call('HINCRBY',KEYS[8],'click_count',1)
 count=redis.call('HGET',KEYS[8],'click_count')
 redis.call('HSET',KEYS[8],'nickname',nick,'updated_at',ARGV[15])
 redis.call('ZINCRBY',KEYS[9],1,nick)
 redis.call('ZADD',KEYS[10],ARGV[15],nick)
 redis.call('INCR',KEYS[11])
 for i=1,tasks do
  local key,players=KEYS[15+2*i],KEYS[16+2*i]
  local target,expiry=ARGV[24+2*i],ARGV[25+2*i]
  local progress=redis.call('HINCRBY',key,'progress',1)
  redis.call('HSET',key,'target_value',target)
  if redis.call('HGET',key,'status')~='claimed' then
   if tonumber(target)>0 and progress>=tonumber(target) then
    redis.call('HSET',key,'status','completed_unclaimed')
    if (redis.call('HGET',key,'completed_at') or '0')=='0' then redis.call('HSET',key,'completed_at',ARGV[15]) end
   else redis.call('HSET',key,'status','in_progress') end
  end
  redis.call('SADD',players,nick)
  if expiry~='0' then redis.call('EXPIREAT',key,expiry) redis.call('EXPIREAT',players,expiry) end
 end
else
 for i=26,eventsEnd do redis.call('RPUSH',KEYS[14],ARGV[i]) end
end
if ARGV[13]=='defeated' then
 redis.call('HSET',KEYS[4],'defeated_at',ARGV[15])
 redis.call('HSET',KEYS[1],'phase','intermission','window_id',boss,'started_at',ARGV[14],'deadline_at',tonumber(ARGV[14])+30000)
end
if click then
 -- 旧客户端每次由服务端生成独立编号，只需覆盖本次 Redis 调用的重试。
 local ttl=issued==0 and 15000 or issued+75000-now
 redis.call('SET',KEYS[12],ARGV[18]..'|'..count..'|'..damage..'|'..members..'|'..ARGV[19],'PX',ttl)
end
return {'ok',count,damage,members}
`)

// 只扫描到期的流血记录。房间异常继续处理其他房间，未提交的定时伤害保留原时间。
func (s *Store) tickRoomBleeds(ctx context.Context) ([]StateChange, error) {
	now := s.now()
	rooms := s.configuredRoomIDs()
	pipe := s.client.Pipeline()
	due := make([]*redis.ZSliceCmd, len(rooms))
	cutoff := redis.ZRangeBy{Min: "-inf", Max: strconv.FormatInt(now.UnixMilli(), 10), Count: 512}
	for i, id := range rooms {
		if s.roomLifecycle.Ready(ctx, id) {
			due[i] = pipe.ZRangeByScoreWithScores(ctx, s.namespace+"room:bleeds:"+id, &cutoff)
		}
	}
	_, batchErr := pipe.Exec(ctx)
	// 不让某个进程的积压占用全服限额，每个房间只处理自己的到期队列。
	var wg sync.WaitGroup
	results := make([][]StateChange, len(rooms))
	failures := make([]error, len(rooms))
	for i, cmd := range due {
		if cmd == nil || cmd.Err() != nil || len(cmd.Val()) == 0 {
			continue
		}
		wg.Go(func() {
			id := rooms[i]
			key := s.namespace + "room:bleeds:" + id
			for _, v := range cmd.Val() {
				nick, ok := v.Member.(string)
				if !ok || nick == "" {
					continue
				}
				result, e := s.roomAttack(ctx, nick, "", RoomClick{RoomID: id}, true)
				if errors.Is(e, ErrBattleLocked) || errors.Is(e, ErrBossPartNotFound) || e == nil && result.Boss == nil {
					e = removeExpiredBleed.Run(ctx, s.client, []string{key}, nick, int64(v.Score)).Err()
				}
				if e != nil {
					failures[i] = e
					if errors.Is(e, ErrRoomStartFailed) || ctx.Err() != nil {
						break
					}
					continue
				}
				if result.Boss != nil {
					results[i] = append(results[i], StateChange{Type: StateChangeBossChanged, Nickname: nick, RoomID: id, Timestamp: now.Unix(), BroadcastUserAll: result.BroadcastUserAll})
					if result.BroadcastUserAll {
						break
					}
				}
			}
		})
	}
	wg.Wait()
	var changes []StateChange
	for _, group := range results {
		changes = append(changes, group...)
	}
	return changes, errors.Join(append(failures, batchErr)...)
}

var removeExpiredBleed = redis.NewScript(`
if tonumber(redis.call('ZSCORE',KEYS[1],ARGV[1]) or -1)==tonumber(ARGV[2]) then return redis.call('ZREM',KEYS[1],ARGV[1]) end
return 0`)
