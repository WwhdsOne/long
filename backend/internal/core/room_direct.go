package core

import (
	"context"
	"crypto/rand"
	"errors"
	"fmt"
	"strconv"
	"strings"
	"sync/atomic"
	"time"

	"github.com/redis/go-redis/v9"
	"github.com/vmihailenco/msgpack/v5"
	"google.golang.org/grpc"

	"long/internal/roompb"
)

type battleManager interface {
	BattleClient(string) (*roompb.Owner, roompb.DirectClient, error)
	Invalidate(string, uint64)
}

type directBattles struct {
	manager  battleManager
	static   func(*Boss) ([]byte, error)
	exempt   map[string]bool
	stopping atomic.Bool
}

// 仅在持有对应的房间锁时安装或替换。长轮询在锁外执行。
type battleStream struct {
	owner       *roompb.Owner
	client      roompb.DirectClient
	boss        *Boss
	generation  string
	shift       int64
	seq         int64
	members     map[string]string
	priorDamage map[string]int64
}

func (s *Store) EnableDirectBattles(manager battleManager, static func(*Boss) ([]byte, error), whitelist []string) {
	d := &directBattles{manager: manager, static: static, exempt: make(map[string]bool, len(whitelist))}
	for _, nickname := range whitelist {
		d.exempt[strings.TrimSpace(nickname)] = true
	}
	s.direct = d
}

func (s *Store) DirectBattles() bool { return s.direct != nil }

type BattleTicket struct {
	URL        string `json:"url"`
	Ticket     string `json:"ticket"`
	RoomID     string `json:"roomId"`
	BossID     string `json:"bossId"`
	SessionID  string `json:"sessionId"`
	Epoch      uint64 `json:"epoch,string"`
	ServerTime int64  `json:"serverTime"`
}

func (s *Store) IssueBattleTicket(ctx context.Context, nickname, clientID string) (BattleTicket, error) {
	if s.direct == nil || s.direct.stopping.Load() {
		return BattleTicket{}, ErrRoomNotJoinable
	}
	view, err := s.GetRoomSession(ctx, nickname)
	if err != nil {
		return BattleTicket{}, err
	}
	session := view.Session
	if session == nil || session.Phase != phaseFighting {
		return BattleTicket{}, ErrBattleLocked
	}
	room := session.RoomID
	defer s.lockRoom(room)()
	sid, err := s.ValidateRoomAttack(ctx, nickname, room, session.BossID)
	if err != nil {
		return BattleTicket{}, err
	}
	if sid != session.SessionID {
		return BattleTicket{}, ErrBattleLocked
	}
	b, err := s.ensureBattle(ctx, room, session.BossID)
	if err != nil {
		return BattleTicket{}, err
	}
	ban, blocked, err := s.GetAccountRiskBanStatus(ctx, nickname)
	if err != nil {
		return BattleTicket{}, err
	}
	member := &roompb.BattleMember{Nickname: nickname, SessionId: sid, MembershipVersion: session.MembershipVersion}
	if b.members[nickname] != sid {
		players, err := s.battleMembers(ctx, b, map[string]string{nickname: sid}, b.priorDamage, nil)
		if err != nil {
			return BattleTicket{}, err
		}
		member = players[0]
	}
	member.BannedUntilMs, member.RateExempt = ban*1000, s.direct.exempt[nickname]
	now := s.now().UnixMilli()
	ticket := rand.Text()
	if blocked {
		ticket = ""
	}
	ctx, cancel := context.WithTimeout(ctx, 2*time.Second)
	defer cancel()
	progress, err := b.client.Invite(ctx, &roompb.BattleInvite{
		Owner: b.owner, BossId: session.BossID, Member: member, Ticket: ticket, ExpiresMs: now + 15000, ClientId: roomDigest(clientID),
	})
	if err != nil || progress.Frozen {
		return BattleTicket{}, ErrRoomNotJoinable
	}
	b.members[nickname] = sid
	if blocked {
		return BattleTicket{}, ErrBattleLocked
	}
	return BattleTicket{URL: "/battle/" + room + "/realtime.Battle/Play", Ticket: ticket, RoomID: room, BossID: session.BossID,
		SessionID: sid, Epoch: b.owner.Epoch, ServerTime: now}, nil
}

func (s *Store) ensureBattle(ctx context.Context, room, bossID string) (*battleStream, error) {
	if s.direct.stopping.Load() || !s.roomLifecycle.Ready(ctx, room) {
		return nil, ErrRoomNotJoinable
	}
	serial := s.serialRoom(room)
	if b := serial.battle; b != nil && b.boss.ID == bossID && b.owner.Epoch == s.RoomEpoch(ctx, room) {
		return b, nil
	}
	owner, client, err := s.direct.manager.BattleClient(room)
	if err != nil {
		return nil, ErrRoomStartFailed
	}
	ctrl, err := s.client.HGetAll(ctx, s.roomControlKey(room)).Result()
	if err != nil {
		return nil, err
	}
	if ctrl["desired"] != "1" || ctrl["phase"] != phaseFighting || ctrl["boss_id"] != bossID ||
		ctrl["instance"] != owner.InstanceId || ctrl["epoch"] != strconv.FormatUint(owner.Epoch, 10) {
		return nil, ErrRoomGenerationConflict
	}
	boss, err := s.currentBossForRoom(ctx, room)
	if err != nil {
		return nil, err
	}
	if boss == nil || boss.ID != bossID || boss.Status != bossStatusActive || boss.CurrentHP <= 0 {
		return nil, ErrRoomGenerationConflict
	}
	static, err := s.direct.static(boss)
	if err != nil {
		return nil, err
	}
	members, err := s.client.HGetAll(ctx, s.roomMembersKey(room)).Result()
	if err != nil {
		return nil, err
	}
	if len(members) > checkpointMaxPlayers {
		return nil, ErrRoomNotJoinable
	}
	rank, err := s.allBossDamage(ctx, bossID)
	if err != nil {
		return nil, err
	}
	damage := make(map[string]int64, len(rank))
	top := make(map[string]int64)
	for i, p := range rank {
		damage[p.Nickname] = p.Damage
		if i < 10 {
			top[p.Nickname] = p.Damage
		}
	}
	receipts, err := s.recentRoomReceipts(ctx, room, bossID)
	if err != nil {
		return nil, err
	}
	b := &battleStream{owner: owner, client: client, boss: boss, generation: ctrl["generation"], seq: int64FromString(ctrl["seq"]), members: members, priorDamage: damage}
	now := s.now().UnixMilli()
	if ctrl["clock_boss"] == bossID {
		b.shift = int64FromString(ctrl["battle_shift_ms"])
		if clock := int64FromString(ctrl["battle_clock_ms"]); clock > 0 {
			b.shift += max(0, now-clock)
		}
	}
	players, err := s.battleMembers(ctx, b, members, damage, receipts)
	if err != nil {
		return nil, err
	}
	if err = s.recordBattleClock(ctx, b, now); err != nil {
		return nil, err
	}
	ctx, cancel := context.WithTimeout(ctx, 3*time.Second)
	defer cancel()
	res, err := client.Install(ctx, &roompb.BattleInstall{
		Owner: owner, BossId: bossID, CommittedSeq: b.seq, CurrentHp: boss.CurrentHP, MaxHp: boss.MaxHP,
		Parts: combatSnapshot(boss, NewTalentCombatState(), now).Parts, BossStatic: static, Members: players,
		LeaderboardCount: int64(len(rank)), TopDamage: top, CheckpointMs: now,
	}, grpc.MaxCallSendMsgSize(16<<20))
	if err != nil {
		return nil, fmt.Errorf("安装房间 %s 失败 %w", room, err)
	}
	if res.BossId != bossID || res.CommittedSeq != b.seq || res.Frozen {
		return nil, ErrRoomGenerationConflict
	}
	serial.battle = b
	return b, nil
}

// 同一房间共用一个逻辑时钟。空批也推进水位，避免长时间无人点击后重启复活已消失的效果。
var battleClockScript = redis.NewScript(`
local c=redis.call('HMGET',KEYS[1],'instance','epoch','boss_id','seq','desired','phase','lease_until')
local t=redis.call('TIME')
if c[1]~=ARGV[1] or c[2]~=ARGV[2] or c[3]~=ARGV[3] or (c[4] or '0')~=ARGV[4] or
 c[5]~='1' or c[6]~='fighting' or tonumber(c[7] or 0)<=t[1]*1000+math.floor(t[2]/1000) then return 0 end
redis.call('HSET',KEYS[1],'clock_boss',ARGV[3],'battle_clock_ms',ARGV[5],'battle_shift_ms',ARGV[6])
return 1`)

func (s *Store) recordBattleClock(ctx context.Context, b *battleStream, now int64) error {
	ok, err := battleClockScript.Run(ctx, s.client, []string{s.roomControlKey(b.owner.RoomId)}, b.owner.InstanceId, b.owner.Epoch, b.boss.ID, b.seq, now, b.shift).Int()
	if err != nil {
		return err
	}
	if ok != 1 {
		return ErrRoomGenerationConflict
	}
	return nil
}

func (s *Store) battleMembers(ctx context.Context, b *battleStream, members map[string]string, damage map[string]int64, receipts map[string][]*roompb.Receipt) ([]*roompb.BattleMember, error) {
	type entry struct {
		nick, sid       string
		session, combat *redis.SliceCmd
		count, ban      *redis.StringCmd
	}
	pipe := s.client.Pipeline()
	queries := make([]entry, 0, len(members))
	for nick, sid := range members {
		queries = append(queries, entry{nick, sid,
			pipe.HMGet(ctx, s.roomSessionKey(nick), "id", "room_id", "generation", "version", "stats"),
			pipe.HMGet(ctx, s.talentCombatStateKey(nick, b.boss.ID), "state", "last_session", "last_click_ms", "last_combo", "clock_shift"),
			pipe.HGet(ctx, s.userPrefix+nick, "click_count"), pipe.Get(ctx, s.accountRiskBanKey(nick))})
	}
	if _, err := pipe.Exec(ctx); err != nil && !errors.Is(err, redis.Nil) {
		return nil, err
	}
	players := make([]*roompb.BattleMember, 0, len(queries))
	for _, q := range queries {
		for _, cmd := range []redis.Cmder{q.session, q.combat, q.count, q.ban} {
			if err := cmd.Err(); err != nil && !errors.Is(err, redis.Nil) {
				return nil, err
			}
		}
		fields := q.session.Val()
		if q.sid == "" || stringValue(fields, 0) != q.sid || stringValue(fields, 1) != b.owner.RoomId || stringValue(fields, 2) != b.generation {
			return nil, ErrBattleLocked
		}
		var frozen frozenRoomStats
		if err := msgpack.Unmarshal([]byte(stringValue(fields, 4)), &frozen); err != nil {
			return nil, err
		}
		if frozen.Talents == nil {
			return nil, ErrBattleLocked
		}
		state := NewTalentCombatState()
		history := q.combat.Val()
		var click, combo, shift int64
		if last := stringValue(history, 1); last == q.sid || last == "" {
			if raw := stringValue(history, 0); raw != "" {
				decoded, err := decodeTalentCombatState([]byte(raw))
				if err != nil {
					return nil, err
				}
				state = decoded
			}
			click, combo = int64Value(history, 2), int64Value(history, 3)
			shift = max(0, b.shift-int64Value(history, 4))
		}
		input := makeCombatInput(b.boss, 0, 0, 1, false, frozen.Stats, compileTalentSet(frozen.Talents), state, s.now().UnixMilli(), 0)
		m := &roompb.BattleMember{Nickname: q.nick, SessionId: q.sid, MembershipVersion: stringValue(fields, 3), Stats: input.Stats,
			Rules: input.Rules, CriticalRate: input.CriticalRate, State: input.State, LastClickMs: click, LastCombo: combo,
			ClickCount: int64FromString(q.count.Val()), Damage: damage[q.nick], Receipts: receipts[q.sid],
			BannedUntilMs: int64FromString(q.ban.Val()) * 1000, RateExempt: s.direct.exempt[q.nick]}
		shiftBattleTimers(m, shift)
		players = append(players, m)
	}
	return players, nil
}

// 仅暂停战斗内的绝对时间。持续时长、触发次数、惩罚及防重时间均保持不变。
func shiftBattleTimers(member *roompb.BattleMember, milliseconds int64) {
	if milliseconds <= 0 {
		return
	}
	move := func(stamp *int64, by int64) {
		if *stamp > 0 {
			*stamp += by
		}
	}
	move(&member.LastClickMs, milliseconds)
	t := member.State
	for _, bleed := range t.Bleeds {
		move(&bleed.StartedAtMs, milliseconds)
		move(&bleed.NextTickAtMs, milliseconds)
		move(&bleed.EndsAtMs, milliseconds)
	}
	seconds := milliseconds / 1000
	for _, stamp := range []*int64{&t.CollapseEndsAt, &t.SilverStormEndsAt, &t.AutoStrikeExpiresAt, &t.LastFinalCutAt,
		&t.SkinnerCooldownEndsAt, &t.MagicEchoExpiresAt, &t.MagicEchoCooldownEndsAt, &t.MagicUltimateCooldownAt} {
		move(stamp, seconds)
	}
	for _, timers := range []map[string]int64{t.JudgmentDayUsed, t.SkinnerParts} {
		for key, v := range timers {
			if v > 0 {
				timers[key] = v + seconds
			}
		}
	}
}
