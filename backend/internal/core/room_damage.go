package core

import (
	"cmp"
	"context"
	"errors"
	"slices"
	"strconv"

	"github.com/redis/go-redis/v9"
)

// Redis ZSET 的分数是双精度浮点数。普通 Boss 仍然只使用原榜。
// 超过安全整数范围的 Boss 用 HASH 保存完整贡献，ZSET 只提供候选顺序和人数。
const largeBossHP = 1 << 53

func (s *Store) exactBossDamageKey(bossID string) string {
	return s.namespace + "room:damage:" + bossID
}

// Lua 数值同样会舍入，HINCRBY 后必须重新 HGET 字符串。
// 在任何写入前检查原值不超过当前累计扣血。旧榜只剩下舍入后的分数，
// 首击按玩家迁移。只有一名贡献者时可以用已扣总血量恢复最后几位。
const exactBossDamageLua = `
local function addDamage(rank,exact,nick,amount,spent)
 local base=redis.call('HGET',exact,nick)
 local function exceeds(n)
  return #n>#spent or (#n==#spent and n>spent)
 end
 if base then
  if not string.match(base,'^%d+$') or (#base>1 and string.sub(base,1,1)=='0') or exceeds(base) then
   error('玩家贡献数值异常')
  end
 else
  local old=redis.call('ZSCORE',rank,nick)
  if old then
   local score=tonumber(old)
   if not score or score<0 or score>tonumber(spent) or score~=math.floor(score) then error('旧贡献数值异常') end
   base=string.format('%.0f',score)
   if exceeds(base) or (score>=9007199254740992 and score==tonumber(spent) and redis.call('ZCARD',rank)==1) then base=spent end
   redis.call('HSET',exact,nick,base)
  end
 end
 if amount=='0' then return base or '0' end
 redis.call('HINCRBY',exact,nick,amount)
 local damage=redis.call('HGET',exact,nick)
 redis.call('ZADD',rank,damage,nick)
 return damage
end
`

// 本机纯 Go 回归路径和生产提交使用完全相同的整数累计规则。
func (s *Store) queueBossDamage(ctx context.Context, pipe redis.Pipeliner, boss *Boss, nickname string, damage int64) {
	if damage <= 0 {
		return
	}
	rank := s.bossDamageKey(boss.ID)
	if boss.MaxHP < largeBossHP {
		pipe.ZIncrBy(ctx, rank, float64(damage), nickname)
		return
	}
	pipe.Eval(ctx, exactBossDamageLua+`return addDamage(KEYS[1],KEYS[2],ARGV[1],ARGV[2],ARGV[3])`,
		[]string{rank, s.exactBossDamageKey(boss.ID)}, nickname, damage, boss.MaxHP-boss.CurrentHP-damage)
}

// 只在分数可能舍入时读取。榜尾落在超大分数区间时需取全并列候选，
// int64 总血量最多容纳 1023 名贡献达到 2^53 的玩家。一次脚本保证两个索引版本一致。
var exactBossRanking = redis.NewScript(`
local limit=tonumber(ARGV[1])
local min='9007199254740992'
local rows={}
if limit~=0 then rows=redis.call('ZREVRANGE',KEYS[1],0,math.max(-1,limit-1),'WITHSCORES') end
if limit==0 or (limit>0 and #rows==limit*2 and tonumber(rows[#rows])>=tonumber(min)) then
 rows=redis.call('ZREVRANGEBYSCORE',KEYS[1],'+inf',min,'WITHSCORES')
end
for i=1,#rows,2 do
 if tonumber(rows[i+1])<tonumber(min) then break end
 local exact=redis.call('HGET',KEYS[2],rows[i])
 if exact then rows[i+1]=exact else
  local old=string.format('%.0f',tonumber(rows[i+1]))
  if old=='9223372036854775808' then old='9223372036854775807' end
  rows[i+1]=old
 end
end
return rows
`)

// limit 为零只需要大额区间的精确个人名次，负数取全榜。
func (s *Store) exactDamageRanking(ctx context.Context, bossID string, limit int64) ([]BossLeaderboardEntry, error) {
	rows, err := exactBossRanking.Run(ctx, s.client, []string{s.bossDamageKey(bossID), s.exactBossDamageKey(bossID)}, limit).StringSlice()
	if err != nil {
		return nil, err
	}
	if len(rows)%2 != 0 {
		return nil, errors.New("贡献榜返回格式异常")
	}
	entries := make([]BossLeaderboardEntry, 0, len(rows)/2)
	for i := 0; i < len(rows); i += 2 {
		damage, err := strconv.ParseInt(rows[i+1], 10, 64)
		if err != nil || damage < 0 {
			return nil, errors.New("贡献榜数值异常")
		}
		entries = append(entries, BossLeaderboardEntry{Nickname: rows[i], Damage: damage})
	}
	slices.SortStableFunc(entries, func(a, b BossLeaderboardEntry) int { return cmp.Compare(b.Damage, a.Damage) })
	if limit > 0 && int64(len(entries)) > limit {
		entries = entries[:limit]
	}
	for i := range entries {
		entries[i].Rank = i + 1
	}
	return entries, nil
}

func (s *Store) damageRanking(ctx context.Context, bossID string, scores []redis.Z, limit int64) ([]BossLeaderboardEntry, error) {
	if len(scores) > 0 && scores[0].Score >= largeBossHP {
		return s.exactDamageRanking(ctx, bossID, limit)
	}
	return bossLeaderboardEntries(scores), nil
}

func (s *Store) allBossDamage(ctx context.Context, bossID string) ([]BossLeaderboardEntry, error) {
	scores, err := s.client.ZRevRangeWithScores(ctx, s.bossDamageKey(bossID), 0, -1).Result()
	if err != nil {
		return nil, err
	}
	return s.damageRanking(ctx, bossID, scores, -1)
}

func bossKillThreshold(maxHP int64) int64 {
	return (maxInt64(1, maxHP)-1)/100 + 1
}

// 新结算完成时会永久保存带版本和房间号的标记。旧归档沿用有贡献即计数的回填规则。
func (s *Store) historyKillThresholds(ctx context.Context, pipe redis.Pipeliner, entries []BossHistoryEntry) ([]int64, error) {
	markers := make([]*redis.StringCmd, len(entries))
	for i, entry := range entries {
		markers[i] = pipe.Get(ctx, s.bossRewardLockKey(entry.ID))
	}
	if _, err := pipe.Exec(ctx); err != nil && !errors.Is(err, redis.Nil) {
		return nil, err
	}
	thresholds := make([]int64, len(entries))
	for i, cmd := range markers {
		marker, err := cmd.Result()
		if err != nil && !errors.Is(err, redis.Nil) {
			return nil, err
		}
		thresholds[i] = 1
		if marker == roomRewardVersion+":"+entries[i].RoomID {
			thresholds[i] = bossKillThreshold(entries[i].MaxHP)
		}
	}
	return thresholds, nil
}
