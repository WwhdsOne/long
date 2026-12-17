package core

import (
	"context"
	"crypto/rand"
	"encoding/binary"
	"errors"
	"fmt"
	"log/slog"
	"slices"
	"strconv"
	"strings"
	"sync"
	"time"

	"github.com/bytedance/sonic"
	"github.com/google/uuid"
	"github.com/redis/go-redis/v9"
	"google.golang.org/protobuf/proto"

	"long/internal/roompb"
)

type RoomClick struct {
	CommandID, RoomID, BossID, SessionID string
}

type combatExecutor interface {
	Execute(context.Context, string, *roompb.Command) (*roompb.Result, error)
}

func (s *Store) ClickRoomButton(ctx context.Context, slug, nickname string, request RoomClick) (ClickResult, error) {
	nick, err := s.validatedNickname(nickname)
	if err != nil {
		return ClickResult{}, err
	}
	stamp, nonce, ok := strings.Cut(request.CommandID, ".")
	ms, err := strconv.ParseInt(stamp, 10, 64)
	now := s.now().UnixMilli()
	// 请求在签发 60 秒后失效，Redis 回执额外覆盖 15 秒的确认延迟。
	if !ok || len(stamp) != 13 || err != nil || ms < now-60000 || ms > now+10000 ||
		(len(nonce) != 32 && len(nonce) != 36) || uuid.Validate(nonce) != nil ||
		!roomCommandValid(request.SessionID) || request.RoomID != strings.TrimSpace(request.RoomID) || !s.isKnownRoom(request.RoomID) || !validBossInstanceID(request.BossID) || !strings.HasPrefix(slug, bossPartClickSlugPrefix) {
		return ClickResult{}, ErrRoomCommandConflict
	}
	return s.roomAttack(ctx, nick, slug, request, false)
}

type clickTaskCache struct {
	mu     sync.Mutex
	second int64
	tasks  []bossGrantTask
	valid  bool
}

func (s *Store) upsertTask(ctx context.Context, item TaskDefinition) error {
	if err := s.taskDefinitionStore.UpsertTaskDefinition(ctx, item); err != nil {
		return err
	}
	s.clickTasks.mu.Lock()
	s.clickTasks.valid = false
	s.clickTasks.mu.Unlock()
	return nil
}

// 活动有效期精确到秒，管理端修改主动失效。避免每次点击都查询 MongoDB。
func (s *Store) activeClickTasks(ctx context.Context, now time.Time) ([]bossGrantTask, error) {
	if s.taskDefinitionStore == nil {
		return nil, nil
	}
	c := &s.clickTasks
	c.mu.Lock()
	defer c.mu.Unlock()
	if c.valid && c.second == now.Unix() {
		return c.tasks, nil
	}
	defs, err := s.taskDefinitionStore.ListActiveTaskDefinitions(ctx, now.Unix())
	if err != nil {
		return nil, err
	}
	var tasks []bossGrantTask
	for _, def := range defs {
		def = NormalizeTaskDefinitionModel(def)
		if !taskMatchesEvent(def, TaskEventClick) {
			continue
		}
		task := bossGrantTask{ID: def.TaskID, Cycle: currentTaskCycleKey(def, now), Target: def.TargetValue}
		if ttl := taskCycleTTL(def, now.Unix()); ttl > 0 {
			task.ExpireAt = time.Now().Add(ttl).Unix()
		}
		tasks = append(tasks, task)
	}
	c.second, c.tasks, c.valid = now.Unix(), tasks, true
	return tasks, nil
}

var receiptKinds = [...]PartType{PartTypeSoft, PartTypeHeavy, PartTypeWeak, PartTypeArcane}

type battleCommit struct {
	nickname, room, sid, digest, receipt string
	tasks                                []bossGrantTask
	issued                               int64
	expected, savedState                 []byte
	hasRisk                              bool
	cmd                                  *roompb.Command
	reply                                *roompb.Result
	result                               ClickResult
}

func (s *Store) roomAttack(ctx context.Context, nick, slug string, req RoomClick, tick bool) (ClickResult, error) {
	if s.DirectBattles() {
		return ClickResult{}, ErrBattleLocked
	}
	runner, ok := s.roomLifecycle.(combatExecutor)
	if !ok {
		return ClickResult{}, ErrRoomStartFailed
	}
	x, y, parsed := parseBossPartClickTarget(slug)
	if !tick && (!parsed || x < 0 || x >= 5 || y < 0 || y >= 5) {
		return ClickResult{}, ErrBossPartNotFound
	}
	var err error
	if req.RoomID == "" {
		req.RoomID, err = s.ResolvePlayerRoom(ctx, nick)
		if err != nil {
			return ClickResult{}, err
		}
	}
	id := req.RoomID
	if !s.isKnownRoom(id) {
		return ClickResult{}, ErrBattleLocked
	}
	serial := s.serialRoom(id)
	serial.Lock()
	defer serial.Unlock()
	if req.BossID == "" {
		req.BossID, err = s.client.HGet(ctx, s.roomControlKey(id), "boss_id").Result()
		if errors.Is(err, redis.Nil) {
			return ClickResult{}, ErrBattleLocked
		}
		if err != nil {
			return ClickResult{}, err
		}
	}
	if req.CommandID == "" {
		req.CommandID = rand.Text()
	}
	commandID := roomDigest(nick, req.CommandID)
	a := battleCommit{nickname: nick, room: id, digest: roomDigest(id, req.BossID, req.SessionID, slug), receipt: s.namespace + "room:ack:" + commandID}
	if req.SessionID != "" {
		stamp, _, _ := strings.Cut(req.CommandID, ".")
		a.issued, _ = strconv.ParseInt(stamp, 10, 64)
		now := s.now().UnixMilli()
		if a.issued < now-60000 || a.issued > now+10000 {
			return ClickResult{}, ErrRoomCommandConflict
		}
	}
	a.cmd = &roompb.Command{CommandId: commandID}
	boss, state := s.reuseBattle(ctx, &serial.hot, &a, req, x, y)
	if boss != nil {
		result, e := s.applyRoomAttack(ctx, runner, &serial.hot, &a, boss, state, x, y, false)
		if !errors.Is(e, errReloadBattle) {
			return result, e
		}
		a.result = ClickResult{}
	}
	// 旧客户端、首次攻击、换场、状态或风险记录变化时重新加载。
	a.expected = nil
	boss, state, err = s.readBattle(ctx, &a, req, tick)
	if err != nil || boss == nil {
		return a.result, err
	}
	return s.applyRoomAttack(ctx, runner, &serial.hot, &a, boss, state, x, y, tick)
}

func (s *Store) readBattle(ctx context.Context, a *battleCommit, req RoomClick, tick bool) (*Boss, *TalentCombatState, error) {
	id, nick := a.room, a.nickname
	var err error
	pipe := s.client.Pipeline()
	receipt := pipe.Get(ctx, a.receipt)
	fields := pipe.HMGet(ctx, s.bossCurrentKeyForRoom(id), bossRuntimeFields...)
	session := pipe.HMGet(ctx, s.roomSessionKey(nick), "id", "room_id", "generation")
	ctrl := pipe.HMGet(ctx, s.roomControlKey(id), "desired", "phase", "generation", "boss_id", "seq")
	combat := pipe.HMGet(ctx, s.talentCombatStateKey(nick, req.BossID), "state", "last_click_ms", "last_combo", "last_session")
	risk := pipe.Exists(ctx, s.accountRiskEventKey(nick), s.accountRiskBanKey(nick))
	if _, err = pipe.Exec(ctx); err != nil && !errors.Is(err, redis.Nil) {
		return nil, nil, err
	}
	for _, cmd := range []redis.Cmder{receipt, fields, session, ctrl, combat, risk} {
		if e := cmd.Err(); e != nil && !errors.Is(e, redis.Nil) {
			return nil, nil, e
		}
	}
	if receipt.Val() != "" {
		a.result, err = a.replay(receipt.Val())
		return nil, nil, err
	}
	a.hasRisk = risk.Val() > 0
	if !tick && a.hasRisk {
		if _, banned, e := s.GetAccountRiskBanStatus(ctx, nick); e != nil {
			return nil, nil, e
		} else if banned {
			return nil, nil, ErrAccountRiskBanned
		}
	}
	a.sid = stringValue(session.Val(), 0)
	if a.sid == "" || req.SessionID != "" && req.SessionID != a.sid || stringValue(session.Val(), 1) != id || stringValue(session.Val(), 2) != stringValue(ctrl.Val(), 2) ||
		stringValue(ctrl.Val(), 0) != "1" || stringValue(ctrl.Val(), 1) != phaseFighting || stringValue(ctrl.Val(), 3) != req.BossID {
		return nil, nil, ErrBattleLocked
	}
	if !s.roomLifecycle.Ready(ctx, id) {
		return nil, nil, ErrRoomStartFailed
	}
	boss, err := s.bossFromRuntime(id, fields.Val())
	if err != nil {
		return nil, nil, err
	}
	if boss == nil || boss.ID != req.BossID || boss.RoomID != id || boss.Status != bossStatusActive || len(boss.Parts) == 0 {
		return nil, nil, ErrBossPartNotFound
	}
	state := NewTalentCombatState()
	lastSession := stringValue(combat.Val(), 3)
	if raw := stringValue(combat.Val(), 0); raw != "" && (lastSession == "" || lastSession == a.sid) {
		state, err = decodeTalentCombatState([]byte(raw))
		if err != nil {
			return nil, nil, err
		}
	}
	a.cmd = &roompb.Command{CommandId: a.cmd.CommandId, SessionId: a.sid, PreviousSeq: int64Value(ctrl.Val(), 4),
		LastClickMs: int64Value(combat.Val(), 1), LastCombo: int64Value(combat.Val(), 2)}
	if lastSession != a.sid {
		a.cmd.LastClickMs = 0
		a.cmd.LastCombo = 0
	}
	return boss, state, nil
}

func (s *Store) applyRoomAttack(ctx context.Context, runner combatExecutor, hot *roomHot, a *battleCommit, boss *Boss, state *TalentCombatState, x, y int, tick bool) (ClickResult, error) {
	id, nick, commandID := a.room, a.nickname, a.cmd.CommandId
	var err error
	now := s.now()
	a.result.RoomID = id
	if tick {
		if len(state.Bleeds) == 0 {
			return ClickResult{}, nil
		}
		a.cmd.Input = makeBleedInput(boss, state, now.UnixMilli())
	} else {
		target := findBossPartIndex(boss.Parts, x, y)
		if target < 0 {
			return ClickResult{}, ErrBossPartNotFound
		}
		if !boss.Parts[target].Alive || boss.Parts[target].CurrentHP <= 0 {
			return ClickResult{}, ErrBossPartAlreadyDead
		}
		stats, talents, e := s.FrozenStats(ctx, nick, a.sid)
		if e != nil {
			return ClickResult{}, e
		}
		a.tasks, e = s.activeClickTasks(ctx, now)
		if e != nil {
			return ClickResult{}, e
		}
		var seed [8]byte
		if _, err = rand.Read(seed[:]); err != nil {
			return ClickResult{}, err
		}
		// 战斗公式只需要判断是否为玩家主动点击，累计值由权威脚本递增并返回。
		a.cmd.Input = makeCombatInput(boss, target, 0, 1, false, stats, talents, state, now.UnixMilli(), binary.LittleEndian.Uint64(seed[:]))
		a.cmd.Input.RollCritical = true
		a.result.Delta = 1
	}
	a.reply, err = runner.Execute(ctx, id, a.cmd)
	if err != nil {
		return ClickResult{}, errors.Join(ErrRoomStartFailed, err)
	}
	if a.reply.GetOwner().GetRoomId() != id || a.reply.GetCommandId() != commandID || a.reply.GetOutput() == nil {
		return ClickResult{}, ErrRoomStartFailed
	}
	if err = applyCombatOutput(boss, &a.result, a.cmd.Input, a.reply.Output); err != nil {
		return ClickResult{}, err
	}
	if !a.reply.Output.Changed {
		return ClickResult{}, nil
	}
	if a.reply.Seq != a.cmd.PreviousSeq+1 {
		return ClickResult{}, ErrRoomGenerationConflict
	}
	if err = s.commitBattle(ctx, a); err != nil {
		*hot = roomHot{}
		return ClickResult{}, err
	}
	hot.remember(a)
	if a.reply.Output.Defeated && !a.result.Replayed {
		a.result.BroadcastUserAll = true
		if _, err = s.finalizeBossKill(ctx, boss); err != nil {
			// 击杀已可靠登记并开启原始窗口，后台按同一实例收据继续补发。
			slog.Warn("击杀已确认，等待补发奖励", "房间", id, "原因", err)
		}
	}
	return a.result, nil
}

// 收据只保存回显字段，不复制静态配置、冻结属性或整份 Boss。
func (a *battleCommit) replay(raw string) (ClickResult, error) {
	bits := strings.SplitN(raw, "|", 5)
	if len(bits) != 5 || bits[0] != a.digest {
		return ClickResult{}, ErrRoomCommandConflict
	}
	out := new(roompb.CombatOutput)
	if err := proto.Unmarshal([]byte(bits[4]), out); err != nil {
		return ClickResult{}, err
	}
	if out.State == nil || checkCombatState(out.State, 25) != nil || !out.Changed || len(out.Deltas) == 0 {
		return ClickResult{}, ErrRoomCommandConflict
	}
	result := ClickResult{Replayed: true, RoomID: a.room, Delta: 1, BossDamage: out.Damage, Critical: out.Critical, DamageType: out.DamageType,
		UserStats: UserStats{Nickname: a.nickname, ClickCount: int64FromString(bits[1])}, MyBossDamage: int64FromString(bits[2]),
		BossLeaderboardCount: int(int64FromString(bits[3])), TalentCombatState: decodeRoomCombatState(out.State)}
	for _, d := range out.Deltas {
		if d == nil || d.Index < 0 || d.Index >= int32(len(receiptKinds)*25) {
			return ClickResult{}, ErrRoomCommandConflict
		}
		result.PartStateDeltas = append(result.PartStateDeltas, BossPartStateDelta{X: int(d.Index) % 5, Y: int(d.Index) % 25 / 5, Damage: d.Damage, BeforeHP: d.BeforeHp, AfterHP: d.AfterHp, PartType: string(receiptKinds[d.Index/25])})
	}
	for _, ev := range out.Events {
		if ev == nil {
			return ClickResult{}, ErrRoomCommandConflict
		}
		result.TalentEvents = append(result.TalentEvents, TalentTriggerEvent{TalentID: ev.TalentId, Name: ev.Name, EffectType: ev.EffectType, ExtraDamage: ev.ExtraDamage, Message: ev.Message, PartX: int(ev.PartX), PartY: int(ev.PartY)})
	}
	return result, nil
}

func nextRoomBleed(state *TalentCombatState) int64 {
	var due int64
	for _, bleed := range state.Bleeds {
		if due == 0 || bleed.NextTickAtMs < due {
			due = bleed.NextTickAtMs
		}
	}
	return due
}

func (s *Store) commitBattle(ctx context.Context, a *battleCommit) error {
	b, nick, cmd, o := a.result.Boss, a.nickname, a.cmd, a.reply.Owner
	parts, err := encodeBossParts(b.Parts)
	if err != nil {
		return err
	}
	state, err := encodeTalentCombatState(a.result.TalentCombatState)
	a.savedState = state
	if err != nil {
		return err
	}
	// 存储副本用格子编号和部位类型复原回执，无须另存 JSON 或重新读取已结束的 Boss。
	var out []byte
	if !cmd.Input.BleedTick {
		receipt := a.reply.Output
		for _, delta := range receipt.Deltas {
			p := b.Parts[delta.Index]
			kind := slices.Index(receiptKinds[:], p.Type)
			if kind < 0 {
				return ErrBossPartNotFound
			}
			delta.Index = int32(kind*25 + p.Y*5 + p.X)
		}
		out, err = proto.Marshal(receipt)
		if err != nil {
			return err
		}
	}
	due := nextRoomBleed(a.result.TalentCombatState)
	keys := []string{s.roomControlKey(a.room), s.roomSessionKey(nick), s.roomMembersKey(a.room), s.bossCurrentKeyForRoom(a.room),
		s.talentCombatStateKey(nick, b.ID), s.talentCombatStateIndexKey(b.ID), s.bossDamageKey(b.ID),
		s.userPrefix + nick, s.leaderboardKey, s.playerIndexKey, s.totalVotesKey, a.receipt,
		s.namespace + "room:bleeds:" + a.room, s.talentEventQueueKey(nick, b.ID), s.accountRiskBanKey(nick), s.accountRiskEventKey(nick)}
	args := []any{a.room, o.InstanceId, o.Epoch, cmd.PreviousSeq, b.ID, nick, a.sid, cmd.Input.CurrentHp, b.CurrentHP, parts, state,
		a.result.BossDamage, b.Status, cmd.Input.NowMs, cmd.Input.NowMs / 1000, a.result.Delta, a.reply.Output.ComboCount,
		a.digest, out, due, a.issued, len(a.tasks), a.expected, cmd.LastClickMs, cmd.LastCombo}
	for _, task := range a.tasks {
		keys = append(keys, s.taskProgressKey(nick, task.ID, task.Cycle), s.taskParticipantsKey(task.ID, task.Cycle))
		args = append(args, task.Target, task.ExpireAt)
	}
	if cmd.Input.BleedTick {
		for _, ev := range a.result.TalentEvents {
			raw, e := sonic.Marshal(ev)
			if e != nil {
				return e
			}
			args = append(args, raw)
		}
	}
	if b.MaxHP >= largeBossHP {
		keys = append(keys, s.exactBossDamageKey(b.ID))
		args = append(args, b.MaxHP-cmd.Input.CurrentHp)
	}
	answer, err := commitBattleScript.Run(ctx, s.client, keys, args...).Slice()
	if err != nil {
		return err
	}
	if len(answer) == 0 {
		return ErrRoomGenerationConflict
	}
	switch answer[0] {
	case "replay":
		a.result, err = a.replay(stringValue(answer, 1))
		return err
	case "reload":
		return errReloadBattle
	case "expired":
		return ErrRoomCommandConflict
	case "locked":
		return ErrBattleLocked
	case "banned":
		return ErrAccountRiskBanned
	case "stale":
		return ErrRoomGenerationConflict
	case "ok":
		a.result.UserStats = UserStats{Nickname: nick, ClickCount: int64Value(answer, 1)}
		a.result.MyBossDamage = int64Value(answer, 2)
		a.result.BossLeaderboardCount = int(int64FromLuaValue(answer[3]))
		return nil
	default:
		return fmt.Errorf("房间提交返回异常 %v", answer[0])
	}
}
