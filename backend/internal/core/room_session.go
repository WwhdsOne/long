package core

import (
	"context"
	"crypto/rand"
	"errors"
	"math"
	"slices"
	"strconv"
	"strings"
	"time"

	"github.com/redis/go-redis/v9"
	"github.com/vmihailenco/msgpack/v5"
)

const (
	phaseIdle         = "idle"
	phaseFighting     = "fighting"
	phaseSettling     = "settling"
	phaseIntermission = "intermission"
	phaseAwaiting     = "awaiting_settlement"
)

type RoomSession struct {
	SessionID           string `json:"sessionId"`
	MembershipVersion   string `json:"membershipVersion"`
	RoomID              string `json:"roomId"`
	BossID              string `json:"bossId"`
	Phase               string `json:"phase"`
	WindowID            string `json:"windowId,omitempty"`
	StartedAt           int64  `json:"startedAt,omitempty"`
	DeadlineAt          int64  `json:"deadlineAt,omitempty"`
	Choice              string `json:"choice"`
	ExitCooldownSeconds int64  `json:"exitCooldownSeconds,omitempty"`
	SettlementPending   bool   `json:"settlementPending"`
}

type RoomSessionView struct {
	CurrentRoomID string       `json:"currentRoomId"`
	Session       *RoomSession `json:"session"`
	ServerTime    int64        `json:"serverTime"`
}

type frozenRoomStats struct {
	Stats   CombatStats
	Talents *TalentState
}
type cachedRoomStats struct {
	nickname string
	stats    CombatStats
	talents  *CompiledTalentSet
}

var ErrAssetChanged = errors.New("玩家资产已变化，请刷新后重试")

// 先取版本再读取资产，避免在 WATCH 之前已被另一请求提交的旧方案重复扣费或发奖。
type assetWrite struct {
	version     string
	cosmetic    bool
	salvage     []string
	claimKey    string
	claimTarget int64
	shopItem    string
}

func (s *Store) beginAssetWrite(ctx context.Context, nickname string) (assetWrite, error) {
	version, err := s.client.Get(ctx, s.roomRevisionKey(nickname)).Result()
	if errors.Is(err, redis.Nil) {
		return assetWrite{}, nil
	}
	if err != nil {
		return assetWrite{}, err
	}
	n, err := strconv.ParseInt(version, 10, 64)
	if err != nil || n < 0 || n == 1<<63-1 || strconv.FormatInt(n, 10) != version {
		return assetWrite{}, errors.New("玩家资产版本异常")
	}
	return assetWrite{version: version}, nil
}

func (s *Store) execBattleWrite(ctx context.Context, nickname string, pipe redis.Pipeliner, change assetWrite) error {
	session := s.roomSessionKey(nickname)
	revision := s.roomRevisionKey(nickname)
	watched := []string{revision, s.resourceKey(nickname)}
	// MULTI 遇到计数器溢出仍会执行后续命令。先在同一 WATCH 下验证余额及装备计数。
	type counter struct {
		key, field string
		delta      int64
	}
	var counters []counter
	for _, command := range pipe.Cmds() {
		if command.Name() != "hincrby" {
			continue
		}
		args := command.Args()
		key, field, delta := args[1].(string), args[2].(string), args[3].(int64)
		counters = append(counters, counter{key, field, delta})
		if !slices.Contains(watched, key) {
			watched = append(watched, key)
		}
	}
	if !change.cosmetic {
		watched = append(watched, session, s.loadoutKey(nickname))
	}
	if change.claimKey != "" {
		watched = append(watched, change.claimKey)
	}
	if change.shopItem != "" {
		watched = append(watched, s.ownedBattleClickSkinsKey(nickname))
	}
	err := s.client.Watch(ctx, func(tx *redis.Tx) error {
		check := tx.Pipeline()
		var locked *redis.IntCmd
		if !change.cosmetic {
			locked = check.Exists(ctx, session)
		}
		var claim *redis.SliceCmd
		if change.claimKey != "" {
			claim = check.HMGet(ctx, change.claimKey, "status", "claimed_at", "progress")
		}
		var owned *redis.BoolCmd
		if change.shopItem != "" {
			owned = check.SIsMember(ctx, s.ownedBattleClickSkinsKey(nickname), change.shopItem)
		}
		before := make([]*redis.SliceCmd, len(counters))
		for i, c := range counters {
			before[i] = check.HMGet(ctx, c.key, c.field)
		}
		// 版本不存在是合法初始值，放在管线最后，避免遮盖其他命令的错误。
		actual := check.Get(ctx, revision)
		if _, err := check.Exec(ctx); err != nil && !errors.Is(err, redis.Nil) {
			return err
		}
		if claim != nil {
			values := claim.Val()
			if stringValue(values, 0) == string(TaskPlayerStatusClaimed) || int64Value(values, 1) > 0 {
				return ErrTaskAlreadyClaimed
			}
			if int64Value(values, 2) < change.claimTarget {
				return ErrTaskNotClaimable
			}
		}
		if owned != nil && owned.Val() {
			return ErrShopItemAlreadyOwned
		}
		if actual.Val() != change.version {
			return ErrAssetChanged
		}
		for i, c := range counters {
			var balance int64
			if values := before[i].Val(); values[0] != nil {
				raw := stringValue(values, 0)
				n, parseErr := strconv.ParseInt(raw, 10, 64)
				if parseErr != nil || strconv.FormatInt(n, 10) != raw {
					return errors.New("资产计数异常")
				}
				balance = n
			}
			if c.delta < 0 && (balance < 0 || c.delta < -balance) || c.delta > 0 && balance > math.MaxInt64-c.delta {
				return ErrAssetChanged
			}
		}
		if locked != nil && locked.Val() != 0 {
			if len(change.salvage) == 0 {
				return ErrBattleLocked
			}
			equipped, err := tx.HVals(ctx, s.loadoutKey(nickname)).Result()
			if err != nil {
				return err
			}
			for _, id := range equipped {
				if slices.Contains(change.salvage, id) {
					return ErrBattleLocked
				}
			}
			// 分解方案生成后可能已换装并进房。旧方案里的卸装命令不能删除新装备。
			for _, command := range pipe.Cmds() {
				if command.Name() == "hdel" {
					return ErrBattleLocked
				}
			}
		}
		_, err := tx.TxPipelined(ctx, func(batch redis.Pipeliner) error {
			if err := batch.BatchProcess(ctx, pipe.Cmds()...); err != nil {
				return err
			}
			batch.Incr(ctx, revision)
			return nil
		})
		return err
	}, watched...)
	if errors.Is(err, redis.TxFailedErr) {
		if !change.cosmetic && len(change.salvage) == 0 {
			locked, readErr := s.client.Exists(ctx, session).Result()
			if readErr != nil {
				return readErr
			}
			if locked != 0 {
				return ErrBattleLocked
			}
		}
		return ErrAssetChanged
	}
	return err
}

var roomSessionFields = []string{"id", "room_id", "version", "generation", "choice_window"}

func (s *Store) GetRoomSession(ctx context.Context, nickname string) (RoomSessionView, error) {
	view := RoomSessionView{CurrentRoomID: hallRoomID, ServerTime: s.now().UnixMilli()}
	nickname = strings.TrimSpace(nickname)
	if nickname == "" {
		return view, nil
	}
	if s.roomLifecycle == nil {
		room, err := s.ResolvePlayerRoom(ctx, nickname)
		view.CurrentRoomID = room
		return view, err
	}
	values, err := s.client.HMGet(ctx, s.roomSessionKey(nickname), roomSessionFields...).Result()
	if err != nil {
		return view, err
	}
	room := stringValue(values, 1)
	if !s.isKnownRoom(room) || stringValue(values, 0) == "" {
		return view, nil
	}
	control, err := s.client.HGetAll(ctx, s.roomControlKey(room)).Result()
	if err != nil {
		return view, err
	}
	view.CurrentRoomID = room
	view.Session = s.roomSessionFromValues(values, control)
	return view, nil
}

func (s *Store) roomSessionFromValues(values []any, control map[string]string) *RoomSession {
	session := &RoomSession{SessionID: stringValue(values, 0), RoomID: stringValue(values, 1), MembershipVersion: stringValue(values, 2),
		BossID: control["boss_id"], Phase: control["phase"], WindowID: control["window_id"],
		StartedAt: int64FromString(control["started_at"]), DeadlineAt: int64FromString(control["deadline_at"])}
	if control["generation"] != stringValue(values, 3) || control["desired"] != "1" {
		// 仍有写入屏障时不能对玩家虚报已安全离房。
		session.Phase = phaseSettling
		session.WindowID = ""
		session.DeadlineAt = 0
		return session
	}
	session.SettlementPending = control["phase"] == phaseSettling || session.WindowID != "" && control["settled_boss"] != session.BossID
	if session.WindowID != "" && stringValue(values, 4) == session.WindowID {
		session.Choice = "continue"
	}
	if session.Phase == phaseIntermission || session.Phase == phaseAwaiting {
		session.ExitCooldownSeconds = int64(s.roomConfig.SwitchCooldown / time.Second)
	}
	return session
}

func (s *Store) enterBattleRoom(ctx context.Context, nickname, roomID string) (RoomSwitchResult, error) {
	if err := s.initRoomRegistry(ctx); err != nil {
		return RoomSwitchResult{}, err
	}
	if isHallRoomID(roomID) {
		roomID = hallRoomID
	}
	view, err := s.GetRoomSession(ctx, nickname)
	if err != nil {
		return RoomSwitchResult{}, err
	}
	if view.CurrentRoomID != roomID {
		if view.Session != nil {
			return RoomSwitchResult{}, ErrBattleLocked
		}
		if err := s.admitRoomMember(ctx, nickname, roomID); err != nil {
			return RoomSwitchResult{}, err
		}
	}
	list, err := s.ListRooms(ctx, nickname)
	if err != nil {
		return RoomSwitchResult{}, err
	}
	var untilMS int64
	if list.SwitchCooldownRemainingSeconds > 0 {
		untilMS, err = s.roomSwitchCooldownUntilMS(ctx, nickname)
		if err != nil {
			return RoomSwitchResult{}, err
		}
	}
	return RoomSwitchResult{CurrentRoomID: list.CurrentRoomID, Session: list.Session, ServerTime: list.ServerTime,
		CooldownUntil: untilMS / 1000, CooldownRemainingSeconds: list.SwitchCooldownRemainingSeconds, Rooms: list.Rooms}, nil
}

// 检查实际身份、代次、租约和场次，续租只修改到期时间，不能让正在排队的合法玩家误判为已入房。
var admitMemberScript = redis.NewScript(`
local room,nick,sid,version,generation,phase,boss,status,revision,epoch,instance=unpack(ARGV,1,11)
local control=redis.call('HMGET',KEYS[1],'desired','generation','phase','boss_id','epoch','instance','lease_until','deadline_at','window_id')
if control[1]~='1' or control[2]~=generation or control[3]~=phase or (phase~='idle' and control[4]~=boss) or
   (control[5] or '')~=epoch or (control[6] or '')~=instance then return 'stale' end
if epoch~='' then
 local clock=redis.call('TIME')
 if tonumber(control[7] or 0)<=clock[1]*1000+math.floor(clock[2]/1000) then return 'stale' end
end
local current=redis.call('HMGET',KEYS[2],'id','status')
if current[1]~=boss or current[2]~=status then return 'stale' end
if phase=='intermission' then
 if status~='defeated' or control[9]~=ARGV[14] or redis.call('HGET',KEYS[8],'enabled')~='1' then return 'stale' end
 if tonumber(control[8] or 0)<=tonumber(ARGV[12]) then return 'expired' end
elseif status~='active' then return 'stale' end
local active=redis.call('HMGET',KEYS[3],'id','room_id','generation')
local member=redis.call('HGET',KEYS[4],nick)
if active[1] and active[2]==room and active[3]==generation and member==active[1] then
 if active[1]==sid then return 'joined' end
 return 'duplicate'
end
if member or redis.call('EXISTS',KEYS[3])~=0 then return 'locked' end
if redis.call('HLEN',KEYS[4])>=` + strconv.Itoa(checkpointMaxPlayers) + ` then return 'full' end
if (redis.call('GET',KEYS[5]) or '')~=revision then return 'revision' end
if tonumber(redis.call('GET',KEYS[6]) or 0)>tonumber(ARGV[12]) then return 'cooldown' end
if tonumber(ARGV[15])>0 then redis.call('ZADD',KEYS[9],'NX',ARGV[15],nick) end
redis.call('HSET',KEYS[3],'id',sid,'version',version,'room_id',room,'generation',generation,'stats',ARGV[13])
redis.call('HSET',KEYS[4],nick,sid)
if phase=='idle' then redis.call('HSET',KEYS[1],'phase','fighting','boss_id',boss) end
redis.call('SET',KEYS[7],room)
return 'joined'`)

func (s *Store) admitRoomMember(ctx context.Context, nickname, room string) error {
	defer s.lockRoom(room)()
	key := s.roomControlKey(room)
	control, err := s.client.HGetAll(ctx, key).Result()
	if err != nil {
		return err
	}
	if control["desired"] != "1" || control["duplicate_boss"] != "" || !s.roomLifecycle.Ready(ctx, room) {
		return ErrRoomNotJoinable
	}
	phase := control["phase"]
	if phase != phaseFighting && phase != phaseIdle && phase != phaseIntermission {
		return ErrRoomNotJoinable
	}
	session := s.roomSessionKey(nickname)
	active, err := s.client.HGet(ctx, session, "room_id").Result()
	if err != nil && !errors.Is(err, redis.Nil) {
		return err
	}
	if active == room {
		return nil
	}
	if active != "" {
		return ErrBattleLocked
	}
	if remaining, err := s.roomSwitchCooldownRemaining(ctx, nickname); err != nil {
		return err
	} else if remaining > 0 {
		return ErrRoomSwitchCooldown
	}
	boss, err := s.currentBossForRoom(ctx, room)
	if err != nil {
		return err
	}
	if phase == phaseIntermission {
		if boss == nil || control["boss_id"] != boss.ID || int64FromString(control["deadline_at"]) <= s.now().UnixMilli() {
			return ErrRoomNotJoinable
		}
		enabled, err := s.bossCycleEnabledForRoom(ctx, room)
		if err != nil {
			return err
		}
		if !enabled {
			return ErrRoomNotJoinable
		}
	} else if boss == nil || boss.Status != bossStatusActive {
		if phase != phaseIdle {
			return ErrRoomNotJoinable
		}
		enabled, err := s.bossCycleEnabledForRoom(ctx, room)
		if err != nil {
			return err
		}
		if !enabled {
			return ErrRoomNotJoinable
		}
		previous := ""
		if boss != nil {
			previous = boss.TemplateID
		}
		boss, err = s.activateNextBossFromCycleForRoom(ctx, room, previous)
		if err != nil {
			return err
		}
		if boss == nil {
			return ErrRoomNotJoinable
		}
	}
	sid := rand.Text()
	pipe := s.client.Pipeline()
	version := pipe.Incr(ctx, s.namespace+"room:membership:seq")
	var combat *redis.SliceCmd
	if phase != phaseIntermission {
		combat = pipe.HMGet(ctx, s.talentCombatStateKey(nickname, boss.ID), "state", "last_session")
	}
	if _, err = pipe.Exec(ctx); err != nil {
		return err
	}
	// 旧版没有房间队列。只接续同一首领尚未绑定会话的流血，保留原始到期时间。
	var due int64
	if combat != nil && stringValue(combat.Val(), 1) == "" && stringValue(combat.Val(), 0) != "" {
		state, err := decodeTalentCombatState([]byte(stringValue(combat.Val(), 0)))
		if err != nil {
			return err
		}
		due = nextRoomBleed(state)
	}
	revision := s.roomRevisionKey(nickname)
	keys := []string{key, s.bossCurrentKeyForRoom(room), session, s.roomMembersKey(room), revision,
		s.playerRoomCooldownKey(nickname), s.playerRoomKey(nickname), s.bossCycleKeyForRoom(room), s.namespace + "room:bleeds:" + room}
	for range 4 {
		before, err := s.client.Get(ctx, revision).Result()
		if err != nil && !errors.Is(err, redis.Nil) {
			return err
		}
		loadout, _, err := s.loadoutForNickname(ctx, nickname)
		if err != nil {
			return err
		}
		state, err := s.GetTalentState(ctx, nickname)
		if err != nil {
			return err
		}
		talents := compileTalentSet(state)
		stats := s.combatStatsWithTalents(loadout, talents)
		raw, err := msgpack.Marshal(frozenRoomStats{Stats: stats, Talents: state})
		if err != nil {
			return err
		}
		if !s.roomLifecycle.Ready(ctx, room) {
			return ErrRoomNotJoinable
		}
		if owner, ok := s.roomLifecycle.(interface {
			RoomEpoch(context.Context, string) uint64
		}); ok &&
			strconv.FormatUint(owner.RoomEpoch(ctx, room), 10) != control["epoch"] {
			return ErrRoomNotJoinable
		}
		result, err := admitMemberScript.Run(ctx, s.client, keys, room, nickname, sid, version.Val(),
			control["generation"], phase, boss.ID, boss.Status, before, control["epoch"], control["instance"],
			s.now().UnixMilli(), raw, control["window_id"], due).Text()
		if err != nil {
			return err
		}
		switch result {
		case "joined":
			s.frozenStats.Store(sid, cachedRoomStats{nickname: nickname, stats: stats, talents: talents})
			return nil
		case "duplicate":
			return nil
		case "revision":
			// 换装先提交，旧快照必须作废，重新读取新版本后才能入房。
			continue
		case "locked":
			return ErrBattleLocked
		case "expired":
			return ErrRoomWindowClosed
		case "cooldown":
			return ErrRoomSwitchCooldown
		default:
			return ErrRoomNotJoinable
		}
	}
	return ErrBattleLocked
}

// ValidateRoomAttack 在房间串行区内执行，提交时需再次校验会话和场次。
func (s *Store) ValidateRoomAttack(ctx context.Context, nickname, roomID, bossID string) (string, error) {
	if !s.isKnownRoom(roomID) || s.roomLifecycle == nil || !s.roomLifecycle.Ready(ctx, roomID) {
		return "", ErrRoomNotJoinable
	}
	pipe := s.client.Pipeline()
	session := pipe.HMGet(ctx, s.roomSessionKey(nickname), "id", "room_id", "generation")
	control := pipe.HMGet(ctx, s.roomControlKey(roomID), "desired", "phase", "generation", "boss_id")
	member := pipe.HGet(ctx, s.roomMembersKey(roomID), nickname)
	if _, err := pipe.Exec(ctx); err != nil && !errors.Is(err, redis.Nil) {
		return "", err
	}
	sid := stringValue(session.Val(), 0)
	if sid == "" || member.Val() != sid || stringValue(session.Val(), 1) != roomID ||
		stringValue(control.Val(), 0) != "1" || stringValue(control.Val(), 1) != phaseFighting ||
		stringValue(control.Val(), 2) != stringValue(session.Val(), 2) || stringValue(control.Val(), 3) != bossID {
		return "", ErrBattleLocked
	}
	return sid, nil
}

// FrozenStats 只在已校验会话内调用。重启后按入房时的值恢复，避免重新读取装备。
func (s *Store) FrozenStats(ctx context.Context, nickname, sessionID string) (CombatStats, *CompiledTalentSet, error) {
	if sessionID == "" {
		return CombatStats{}, nil, ErrBattleLocked
	}
	if cached, ok := s.frozenStats.Load(sessionID); ok {
		frozen := cached.(cachedRoomStats)
		if frozen.nickname != nickname {
			return CombatStats{}, nil, ErrBattleLocked
		}
		return frozen.stats, frozen.talents, nil
	}
	fields, err := s.client.HMGet(ctx, s.roomSessionKey(nickname), "id", "stats").Result()
	if err != nil {
		return CombatStats{}, nil, err
	}
	if stringValue(fields, 0) != sessionID {
		return CombatStats{}, nil, ErrBattleLocked
	}
	var frozen frozenRoomStats
	if err := msgpack.Unmarshal([]byte(stringValue(fields, 1)), &frozen); err != nil {
		return CombatStats{}, nil, err
	}
	if frozen.Talents == nil {
		return CombatStats{}, nil, ErrBattleLocked
	}
	talents := compileTalentSet(frozen.Talents)
	s.frozenStats.Store(sessionID, cachedRoomStats{nickname: nickname, stats: frozen.Stats, talents: talents})
	return frozen.Stats, talents, nil
}
