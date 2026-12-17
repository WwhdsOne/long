package core

// 兼容旧版含分隔符的实例，但不能推断这些键的唯一归属。没有全局归属与最终收据时保留数据。
const retiredBossLua = `
local function retiredBoss(control,instances,old)
 local prefix,room=string.match(control,'^(.*)room:control:(%d+)$')
 if not room or not old or old=='' or old=='pool' or old=='history' or string.find(old,':',1,true) then return end
 local r=redis.call('HMGET',control,'reward_boss','reward_state','duplicate_boss')
 local lock=prefix..'boss:'..old..':reward-lock'
 if r[1]~=old or r[2]~='granted' or r[3] or redis.call('TYPE',instances).ok~='hash' or
    redis.call('HGET',instances,old)~=room or redis.call('TYPE',lock).ok~='string' or
    redis.call('GET',lock)~='` + roomRewardVersion + `:'..room then return end
 return prefix,room
end
`

// 仅在切换脚本已核对窗口、代次和继续名单后运行。剩余索引是可重试的进度。
const retireCombatLua = `
local function retireCombat(old)
 local prefix=retiredBoss(KEYS[1],KEYS[5],old)
 if not prefix then return false end
 if redis.call('TYPE',KEYS[6]).ok=='set' then
  local names=redis.call('SRANDMEMBER',KEYS[6],32)
  for _,name in ipairs(names) do
   if name~='' and not string.find(name,':',1,true) then
    local id=name..':'..old
    local state,events=prefix..'player:talent_state:'..id,prefix..'player:talent_events:'..id
    if redis.call('TYPE',state).ok=='hash' then redis.call('UNLINK',state) end
    if redis.call('TYPE',events).ok=='list' then redis.call('UNLINK',events) end
   end
  end
  if #names>0 then redis.call('SREM',KEYS[6],unpack(names)) end
  if redis.call('SCARD',KEYS[6])>0 then return true end
 end
 if redis.call('TYPE',KEYS[7]).ok=='zset' then redis.call('UNLINK',KEYS[7]) end
 return false
end
`

// 换场成功才删除已同步归档的旧掉落，无人续场时原 Boss 仍是当前实例。
// 复用房间控制记录区分同步持久化和仅靠 Redis 展示历史的场次。
const retireLootLua = retiredBossLua + `
local function retireLoot(control,current,instances)
 local old=redis.call('HGET',control,'archived_boss')
 local prefix,room=retiredBoss(control,instances,old)
 if not room then return end
 local active=redis.call('HMGET',current,'id','status','room_id')
 if not active[1] or active[1]==old or active[2]~='active' or active[3]~=room then return end
 local loot=prefix..'boss:'..old..':loot'
 if redis.call('TYPE',loot).ok=='zset' then redis.call('UNLINK',loot) end
 redis.call('HDEL',control,'archived_boss')
end
`
