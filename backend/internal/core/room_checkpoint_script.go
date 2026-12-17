package core

import "github.com/redis/go-redis/v9"

// KEYS 前 12 项是全房共享键，之后每玩家 4 项、每任务进度 2 项。
// ARGV 前 19 项为批头，之后依次为玩家及流血事件、任务增量、回执。
// Lua 脚本出错不会回滚已执行的命令，写入之前必须通过全部类型、范围和会话检查。
var checkpointScript = redis.NewScript(`
local room,owner,epoch,prev,seq,boss,before,after,oldParts,parts,maxHP,kill,stamp,digest=unpack(ARGV,1,14)
local players,clicks,tasks,exact,spent=tonumber(ARGV[15]),tonumber(ARGV[16]),tonumber(ARGV[17]),ARGV[18]=='1',ARGV[19]
local ctrl=redis.call('HMGET',KEYS[1],'desired','instance','epoch','seq','lease_until','phase','boss_id','generation','checkpoint_digest','battle_shift_ms','hot_receipt_bytes')
if ctrl[2]~=owner or ctrl[3]~=epoch or ctrl[7]~=boss then return 'stale' end
if ctrl[4]==seq and ctrl[9]==digest then return 'replay' end
local t=redis.call('TIME')
local now=t[1]*1000+math.floor(t[2]/1000)
local lease=tonumber(ctrl[5] or '0')
if ctrl[1]~='1' or (ctrl[4] or '0')~=prev or not lease or lease<=now or ctrl[6]~='fighting' or not ctrl[8] or ctrl[8]=='' then return 'stale' end
if tonumber(stamp)>now+10000 or tonumber(stamp)>lease or tonumber(stamp)<now-60000 then return 'conflict' end
local live=redis.call('HMGET',KEYS[3],'id','current_hp','status','parts','max_hp')
if live[1]~=boss or live[2]~=before or live[3]~='active' or live[4]~=oldParts or live[5]~=maxHP then return 'stale' end

local function check(key,kind)
 local ty=redis.call('TYPE',key).ok
 if ty~='none' and ty~=kind then error('检查点存储类型异常') end
end
local function exceeds(value,limit)
 return #value>#limit or (#value==#limit and value>limit)
end
local function verify(value,limit)
 if value and (not string.match(value,'^%d+$') or (#value>1 and string.sub(value,1,1)=='0') or exceeds(value,limit)) then
  error('检查点计数异常')
 end
end
local function counter(value,inc)
 -- 批次至多 4096 次，直接计算 MaxInt64 后五位能避免浮点数舍入。
 verify(value,'92233720368547'..(75807-tonumber(inc)))
end
check(KEYS[4],'set')
check(KEYS[5],'zset')
if exact then check(KEYS[6],'hash') end
check(KEYS[7],'zset')
if clicks>0 then
 counter(redis.call('GET',KEYS[8]),clicks)
 check(KEYS[9],'zset')
 check(KEYS[10],'zset')
end
local count=redis.call('LLEN',KEYS[11])
local bytes=0
if count>0 then bytes=tonumber(ctrl[11]) end
if count>4096 or not bytes or bytes<0 or bytes>2097152 then error('房间热回执容量异常') end
-- Redis 7.4+ 才有哈希字段过期。使用从未分配的空字段在真正写入前检查命令和存储类型。
redis.call('HEXPIREAT',KEYS[12],math.ceil(now/1000)+75,'XX','FIELDS',1,'')

-- 旧榜迁移必须在任何玩家更新之前读取人数，避免单人旧榜被新玩家挤成多人榜而丢失精度。
local members=redis.call('ZCARD',KEYS[5])
local function damageBase(nick)
 local value
 if exact then value=redis.call('HGET',KEYS[6],nick) end
 if value then verify(value,spent) return value end
 local score=redis.call('ZSCORE',KEYS[5],nick)
 if not score then return '0' end
 score=tonumber(score)
 if not score or score<0 or score>tonumber(spent) or score~=math.floor(score) then error('检查点旧贡献异常') end
 value=string.format('%.0f',score)
 if exceeds(value,spent) or (score>=9007199254740992 and score==tonumber(spent) and members==1) then return spent end
 return value
end
local bases={}
local a=20
for n=1,players do
 local k=13+(n-1)*4
 local nick,sid,version,damage,delta=unpack(ARGV,a,a+4)
 local session=redis.call('HMGET',KEYS[k],'id','room_id','generation','version')
 if session[1]~=sid or session[2]~=room or session[3]~=ctrl[8] or session[4]~=version or redis.call('HGET',KEYS[2],nick)~=sid then
  return 'locked'
 end
 check(KEYS[k+1],'hash')
 check(KEYS[k+2],'list')
 if delta~='0' then counter(redis.call('HGET',KEYS[k+3],'click_count'),delta) end
 bases[n]=damageBase(nick)
 a=a+10+tonumber(ARGV[a+9])
end
local taskKeys=13+players*4
local seen={}
for n=1,tasks do
 local k=taskKeys+(n-1)*2
 if seen[KEYS[k]] then return 'conflict' end
 seen[KEYS[k]]=true
 counter(redis.call('HGET',KEYS[k],'progress'),ARGV[a+1])
 check(KEYS[k+1],'set')
 a=a+5
end
-- 按 128 份分段读写，避免同一批的每个回执都触发单独的 Redis 命令。
for i=a,#ARGV,512 do
 local ids={}
 for j=i,math.min(i+508,#ARGV),4 do ids[#ids+1]=ARGV[j] end
 for _,value in ipairs(redis.call('HMGET',KEYS[12],unpack(ids))) do
  if value then return 'conflict' end
 end
end

-- 至此完成预检。所有整数贡献、总计、任务进度在 Redis 中按十进制 64 位整数累计。
redis.call('HSET',KEYS[1],'seq',seq,'checkpoint_boss',boss,'checkpoint_ms',stamp,'checkpoint_digest',digest,'battle_clock_ms',stamp)
redis.call('HSET',KEYS[3],'current_hp',after,'parts',parts)
if kill~='0' then
 redis.call('HSET',KEYS[3],'status','defeated','defeated_at',math.floor(tonumber(kill)/1000))
 redis.call('HSET',KEYS[1],'phase','intermission','window_id',boss,'started_at',kill,'deadline_at',tonumber(kill)+30000)
end
if clicks>0 then redis.call('INCRBY',KEYS[8],clicks) end
a=20
for n=1,players do
 local k=13+(n-1)*4
 local nick,sid,version,damage,delta,ms,combo,state,due,events=unpack(ARGV,a,a+9)
 if damage~='0' then
  if exact then
   redis.call('HSET',KEYS[6],nick,bases[n])
   redis.call('HINCRBY',KEYS[6],nick,damage)
   redis.call('ZADD',KEYS[5],redis.call('HGET',KEYS[6],nick),nick)
  else
   redis.call('ZINCRBY',KEYS[5],damage,nick)
  end
 end
 redis.call('HSET',KEYS[k+1],'state',state,'last_session',sid,'last_click_ms',ms,'last_combo',combo,'clock_shift',ctrl[10] or '0')
 redis.call('SADD',KEYS[4],nick)
 if due=='0' then redis.call('ZREM',KEYS[7],nick) else redis.call('ZADD',KEYS[7],due,nick) end
 if delta~='0' then
  local sec=math.floor(tonumber(ms)/1000)
  redis.call('HINCRBY',KEYS[k+3],'click_count',delta)
  redis.call('HSET',KEYS[k+3],'nickname',nick,'updated_at',sec)
  redis.call('ZINCRBY',KEYS[9],delta,nick)
  redis.call('ZADD',KEYS[10],sec,nick)
 end
 a=a+10
 for i=a,a+tonumber(events)-1 do redis.call('RPUSH',KEYS[k+2],ARGV[i]) end
 a=a+tonumber(events)
end
for n=1,tasks do
 local k=taskKeys+(n-1)*2
 local key,participants=KEYS[k],KEYS[k+1]
 local nick,delta,target,expiry,at=unpack(ARGV,a,a+4)
 redis.call('HINCRBY',key,'progress',delta)
 redis.call('HSET',key,'target_value',target)
 local f=redis.call('HMGET',key,'progress','status','claimed_at','completed_at')
 if f[2]~='claimed' and (f[3] or '0')=='0' then
  if tonumber(target)>0 and not exceeds(target,f[1]) then
   redis.call('HSET',key,'status','completed_unclaimed')
   if (f[4] or '0')=='0' then redis.call('HSET',key,'completed_at',at) end
  else redis.call('HSET',key,'status','in_progress') end
 end
 redis.call('SADD',participants,nick)
 if expiry~='0' then redis.call('EXPIREAT',key,expiry) redis.call('EXPIREAT',participants,expiry) end
 a=a+5
end

-- 冷摘要按受理时间分秒批量过期，避免在 Lua 中扫描过去 75 秒的历史。
local latest=0
while a<=#ARGV do
 local second=math.ceil(tonumber(ARGV[a+1])/1000)
 local ids,values,hot={},{},{}
 while a<=#ARGV and #ids<128 and math.ceil(tonumber(ARGV[a+1])/1000)==second do
  local id,ms,summary,ack=unpack(ARGV,a,a+3)
  ids[#ids+1]=id
  values[#values+1]=id
  values[#values+1]=summary
  if tonumber(ms)>now-8000 then
   hot[#hot+1]=id..ack
   bytes=bytes+#id+#ack
   latest=tonumber(ms)
  end
  a=a+4
 end
 redis.call('HSET',KEYS[12],unpack(values))
 redis.call('HEXPIREAT',KEYS[12],second+75,'FIELDS',#ids,unpack(ids))
 if #hot>0 then
  redis.call('RPUSH',KEYS[11],unpack(hot))
  count=count+#hot
 end
end
-- 完整回显只用于短时重连，淘汰不会影响去重。按实际字节数确定边界，保留最新回执。
if latest>0 then
 local drop=0
 while drop<count and (count-drop>4096 or bytes>2097152) do
  local expired=redis.call('LRANGE',KEYS[11],drop,drop+255)
  for _,value in ipairs(expired) do
   drop=drop+1
   bytes=bytes-#value
   if count-drop<=4096 and bytes<=2097152 then break end
  end
 end
 if drop>0 then redis.call('LTRIM',KEYS[11],drop,-1) end
 redis.call('HSET',KEYS[1],'hot_receipt_bytes',bytes)
 redis.call('PEXPIREAT',KEYS[11],latest+8000)
end
return 'ok'
`)
