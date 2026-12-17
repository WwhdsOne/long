package core

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"math"
	"slices"
	"strconv"
	"strings"
	"time"

	"github.com/bytedance/sonic"
	"github.com/google/uuid"
	"google.golang.org/protobuf/proto"

	"long/internal/realtimepb"
	"long/internal/roompb"
)

// 只接受 Rust 已封批的变更。空批由拉取循环跳过，单次落库不超过一个 gRPC 消息。
const (
	checkpointMaxEvents  = 4096
	checkpointMaxPlayers = 256
	checkpointMaxBytes   = 4 << 20
)

func (s *Store) checkpointDigest(cp *roompb.Checkpoint) (string, error) {
	owner := cp.GetOwner()
	if owner == nil || !s.isKnownRoom(owner.RoomId) || strings.TrimSpace(owner.RoomId) != owner.RoomId ||
		owner.Epoch == 0 || owner.Epoch > math.MaxInt64 || !validBossInstanceID(owner.InstanceId) || !validBossInstanceID(cp.BossId) ||
		cp.PreviousSeq < 0 || cp.Seq <= cp.PreviousSeq || cp.Seq-cp.PreviousSeq > checkpointMaxEvents ||
		cp.PreviousHp <= 0 || cp.CurrentHp < 0 || cp.CurrentHp > cp.PreviousHp ||
		cp.TimestampMs <= 0 || cp.TimestampMs > math.MaxInt64-30000 || cp.DefeatedAtMs < 0 ||
		(cp.CurrentHp == 0) != (cp.DefeatedAtMs > 0) || cp.DefeatedAtMs > cp.TimestampMs ||
		(cp.DefeatedAtMs > 0 && cp.DefeatedAtMs < cp.TimestampMs-60000) ||
		len(cp.Parts) == 0 || len(cp.Parts) > 25 || len(cp.Players) == 0 || len(cp.Players) > checkpointMaxPlayers ||
		proto.Size(cp) > checkpointMaxBytes {
		return "", ErrRoomCommandConflict
	}
	// 同一封批的 map 在重新编码时顺序可能变化，按内容生成稳定的确认摘要。
	raw, err := (proto.MarshalOptions{Deterministic: true}).Marshal(cp)
	if err != nil {
		return "", err
	}
	sum := sha256.Sum256(raw)
	return hex.EncodeToString(sum[:]), nil
}

// 不接受房间对模板、部位排列、护甲等静态字段的修改。只把经核对的血量写入原部位。
func checkpointParts(b *Boss, cp *roompb.Checkpoint) ([]byte, error) {
	if b == nil || b.ID != cp.BossId || b.RoomID != cp.Owner.RoomId || b.Status != bossStatusActive || b.CurrentHP != cp.PreviousHp ||
		b.MaxHP < b.CurrentHP || len(b.Parts) != len(cp.Parts) {
		return nil, ErrRoomGenerationConflict
	}
	remaining, after := cp.PreviousHp, cp.CurrentHp
	next := slices.Clone(b.Parts)
	for i, part := range cp.Parts {
		old := &next[i]
		if part == nil || part.X < 0 || part.X >= 5 || part.Y < 0 || part.Y >= 5 ||
			int(part.X) != old.X || int(part.Y) != old.Y || part.Kind != string(old.Type) ||
			part.MagicOnly != (old.DamageAffinity == PartDamageAffinityMagicOnly) || part.Armor != old.Armor || part.MaxHp != old.MaxHP ||
			old.CurrentHP < 0 || old.CurrentHP > remaining || old.Alive != (old.CurrentHP > 0) ||
			part.CurrentHp < 0 || part.CurrentHp > old.CurrentHP || part.CurrentHp > after {
			return nil, ErrRoomCommandConflict
		}
		remaining -= old.CurrentHP
		after -= part.CurrentHp
		old.CurrentHP = part.CurrentHp
		old.Alive = part.CurrentHp > 0
	}
	if remaining != 0 || after != 0 {
		return nil, ErrRoomCommandConflict
	}
	return encodeBossParts(next)
}

// 回执以 Rust 受理时间检查签发窗口。落库或重试晚于签发窗口不应丢失已受理的点击。
func checkpointAck(cp *roompb.Checkpoint, receipt *roompb.Receipt) (*realtimepb.ClickAck, error) {
	stamp, nonce, ok := strings.Cut(receipt.CommandId, ".")
	issued, err := strconv.ParseInt(stamp, 10, 64)
	ms := receipt.AcceptedAtMs
	if !ok || len(stamp) != 13 || err != nil || issued < ms-60000 || issued > ms+10000 ||
		(len(nonce) != 32 && len(nonce) != 36) || uuid.Validate(nonce) != nil ||
		ms < cp.TimestampMs-60000 || ms > cp.TimestampMs || cp.DefeatedAtMs > 0 && ms > cp.DefeatedAtMs ||
		receipt.X < 0 || receipt.X >= 5 || receipt.Y < 0 || receipt.Y >= 5 {
		return nil, ErrRoomCommandConflict
	}
	ack := new(realtimepb.ClickAck)
	if err := proto.Unmarshal(receipt.Result, ack); err != nil || ack.CommandId != receipt.CommandId || ack.GetAcceptedSeq() != receipt.Seq ||
		ack.GetEpoch() != int64(cp.Owner.Epoch) || ack.GetCommittedSeq() < 0 || ack.GetCommittedSeq() > cp.PreviousSeq ||
		ack.Delta != 1 || ack.BossDamage < 0 || ack.ClickCount <= 0 || len(ack.PartStateDeltas) == 0 ||
		ack.PartStateDeltas[0].GetX() != receipt.X || ack.PartStateDeltas[0].GetY() != receipt.Y {
		return nil, ErrRoomCommandConflict
	}
	left := ack.BossDamage
	for _, part := range ack.PartStateDeltas {
		if part == nil || part.X < 0 || part.X >= 5 || part.Y < 0 || part.Y >= 5 || part.BeforeHp < part.Damage ||
			part.Damage < 0 || part.Damage > left || part.AfterHp != part.BeforeHp-part.Damage {
			return nil, ErrRoomCommandConflict
		}
		left -= part.Damage
	}
	if left != 0 {
		return nil, ErrRoomCommandConflict
	}
	return ack, nil
}

type checkpointBatch struct {
	keys     []string
	args     []any
	receipts []any
	clicks   int64
}

type checkpointHit struct {
	ms        int64
	deltas    []*realtimepb.BossPartStateDelta
	id        string
	cold, hot []byte
}

// 同一击可以多次命中一格。流血只有累计伤害，没有逐格回执，只允许在实际流血序号之后出现额外扣血。
func verifyCheckpointHits(boss *Boss, cp *roompb.Checkpoint, hits []checkpointHit) error {
	var cells [25]*BossPart
	var seen [25]int
	for i := range boss.Parts {
		part := &boss.Parts[i]
		idx := part.Y*5 + part.X
		if cells[idx] != nil {
			return ErrRoomCommandConflict
		}
		cells[idx] = part
	}
	bleeds := 0
	var ms int64
	for _, hit := range hits {
		if hit.deltas == nil {
			bleeds++
			continue
		}
		if hit.ms < ms {
			return ErrRoomCommandConflict
		}
		ms = hit.ms
		for _, d := range hit.deltas {
			idx := d.Y*5 + d.X
			p := cells[idx]
			if p == nil || d.PartType != string(p.Type) || d.BeforeHp > p.CurrentHP || seen[idx] == bleeds && d.BeforeHp != p.CurrentHP {
				return ErrRoomCommandConflict
			}
			p.CurrentHP, seen[idx] = d.AfterHp, bleeds
		}
	}
	for _, p := range cp.Parts {
		idx := p.Y*5 + p.X
		if hp := cells[idx].CurrentHP; p.CurrentHp > hp || seen[idx] == bleeds && p.CurrentHp != hp {
			return ErrRoomCommandConflict
		}
	}
	return nil
}

func (batch *checkpointBatch) players(s *Store, cp *roompb.Checkpoint, previousMS int64, boss *Boss) error {
	seen := make(map[string]bool, len(cp.Players)*2)
	sequence := make([]checkpointHit, cp.Seq-cp.PreviousSeq)
	commands := make(map[string]bool, len(sequence))
	batch.receipts = make([]any, 0, 4*len(sequence))
	unassigned := cp.PreviousHp - cp.CurrentHp
	remaining := int64(len(sequence))
	for _, p := range cp.Players {
		if p == nil || !validBossInstanceID(p.Nickname) || !roomCommandValid(p.SessionId) || strings.Contains(p.SessionId, "|") ||
			!roomCommandValid(p.MembershipVersion) || seen["n"+p.Nickname] || seen["s"+p.SessionId] ||
			p.Damage < 0 || p.Damage > unassigned || p.Clicks != int64(len(p.Receipts)) || p.Clicks > remaining ||
			p.BleedTicks < 0 || p.BleedTicks > remaining-p.Clicks || p.Clicks+p.BleedTicks == 0 ||
			p.LastCombo < 0 || p.LastClickMs < 0 || p.LastClickMs > cp.TimestampMs || p.State == nil ||
			p.BleedTicks == 0 && len(p.BleedEvents) != 0 {
			return ErrRoomCommandConflict
		}
		seen["n"+p.Nickname], seen["s"+p.SessionId] = true, true
		unassigned -= p.Damage
		remaining -= p.Clicks + p.BleedTicks
		if err := checkCombatState(p.State, len(cp.Parts)); err != nil {
			return err
		}
		state := decodeRoomCombatState(p.State)
		raw, err := encodeTalentCombatState(state)
		if err != nil {
			return err
		}
		nick := p.Nickname
		batch.keys = append(batch.keys, s.roomSessionKey(nick), s.talentCombatStateKey(nick, cp.BossId), s.talentEventQueueKey(nick, cp.BossId), s.userPrefix+nick)
		batch.args = append(batch.args, nick, p.SessionId, p.MembershipVersion, p.Damage, p.Clicks, p.LastClickMs, p.LastCombo, raw,
			nextRoomBleed(state), len(p.BleedEvents))
		for _, ev := range p.BleedEvents {
			if ev == nil || ev.ExtraDamage < 0 || ev.ExtraDamage > p.Damage || ev.PartX < 0 || ev.PartX >= 5 || ev.PartY < 0 || ev.PartY >= 5 || len(ev.Message) > 512 {
				return ErrRoomCommandConflict
			}
			event, err := sonic.Marshal(TalentTriggerEvent{TalentID: ev.TalentId, Name: ev.Name, EffectType: ev.EffectType, ExtraDamage: ev.ExtraDamage, Message: ev.Message, PartX: int(ev.PartX), PartY: int(ev.PartY)})
			if err != nil {
				return err
			}
			batch.args = append(batch.args, event)
		}
		lastSeq, lastMS, left := cp.PreviousSeq, previousMS, p.Damage
		var count int64
		for _, receipt := range p.Receipts {
			if receipt == nil || receipt.Seq <= lastSeq || receipt.Seq > cp.Seq || sequence[receipt.Seq-cp.PreviousSeq-1].deltas != nil || receipt.AcceptedAtMs < lastMS {
				return ErrRoomCommandConflict
			}
			id := checkpointReceiptID(p.SessionId, receipt.CommandId)
			ack, err := checkpointAck(cp, receipt)
			if err != nil || commands[id] || ack.BossDamage > left || count > 0 && ack.ClickCount != count+1 {
				return ErrRoomCommandConflict
			}
			commands[id] = true
			left -= ack.BossDamage
			count, lastSeq, lastMS = ack.ClickCount, receipt.Seq, receipt.AcceptedAtMs
			cold := roompb.Receipt{CommandId: receipt.CommandId, AcceptedAtMs: lastMS, Seq: lastSeq, X: receipt.X, Y: receipt.Y}
			encoded := make([]byte, 0, len(p.SessionId)+1+proto.Size(&cold))
			encoded = append(encoded, p.SessionId...)
			encoded, err = proto.MarshalOptions{}.MarshalAppend(append(encoded, '|'), &cold)
			if err != nil {
				return err
			}
			sequence[receipt.Seq-cp.PreviousSeq-1] = checkpointHit{
				ms: lastMS, deltas: ack.PartStateDeltas, id: id, cold: encoded, hot: receipt.Result,
			}
		}
		if p.BleedTicks == 0 && left != 0 || p.Clicks > 0 && lastMS != p.LastClickMs {
			return ErrRoomCommandConflict
		}
		batch.clicks += p.Clicks
	}
	if remaining != 0 || unassigned != 0 {
		return ErrRoomCommandConflict
	}
	for _, hit := range sequence {
		if hit.id != "" {
			batch.receipts = append(batch.receipts, hit.id, hit.ms, hit.cold, hit.hot)
		}
	}
	return verifyCheckpointHits(boss, cp, sequence)
}

// 由调用者持有房间锁，确认成功后再通知 Rust。击杀后的发奖另由原有幂等结算处理。
func (s *Store) commitRoomCheckpoint(ctx context.Context, cp *roompb.Checkpoint) (bool, error) {
	digest, err := s.checkpointDigest(cp)
	if err != nil {
		return false, err
	}
	room := cp.Owner.RoomId
	control, bossKey := s.roomControlKey(room), s.bossCurrentKeyForRoom(room)
	// 同批重试可能恰好在两次读取之间提交，序号与首领血量必须来自同一时刻。
	pipe := s.client.TxPipeline()
	head := pipe.HMGet(ctx, control, "instance", "epoch", "boss_id", "seq", "checkpoint_boss", "checkpoint_ms", "checkpoint_digest")
	original := pipe.HMGet(ctx, bossKey, bossRuntimeFields...)
	if _, err := pipe.Exec(ctx); err != nil {
		return false, err
	}
	fields := head.Val()
	if stringValue(fields, 0) != cp.Owner.InstanceId || stringValue(fields, 1) != strconv.FormatUint(cp.Owner.Epoch, 10) || stringValue(fields, 2) != cp.BossId {
		return false, ErrRoomGenerationConflict
	}
	// 上次提交已成功但确认包丢失。无需再读取任务配置或重发奖励。
	if int64Value(fields, 3) == cp.Seq && stringValue(fields, 6) == digest {
		return true, nil
	}
	if int64Value(fields, 3) != cp.PreviousSeq {
		return false, ErrRoomGenerationConflict
	}
	var previousMS int64
	if stringValue(fields, 4) == cp.BossId {
		previousMS = int64Value(fields, 5)
		if cp.TimestampMs < previousMS || cp.DefeatedAtMs > 0 && cp.DefeatedAtMs < previousMS {
			return false, ErrRoomCommandConflict
		}
	}
	boss, err := s.bossFromRuntime(room, original.Val())
	if err != nil {
		return false, err
	}
	parts, err := checkpointParts(boss, cp)
	if err != nil {
		return false, err
	}
	hot, cold := s.checkpointReceiptKeys(room, cp.BossId)
	batch := checkpointBatch{
		keys: []string{control, s.roomMembersKey(room), bossKey, s.talentCombatStateIndexKey(cp.BossId),
			s.bossDamageKey(cp.BossId), s.exactBossDamageKey(cp.BossId), s.namespace + "room:bleeds:" + room, s.totalVotesKey,
			s.leaderboardKey, s.playerIndexKey, hot, cold},
		args: []any{room, cp.Owner.InstanceId, cp.Owner.Epoch, cp.PreviousSeq, cp.Seq, cp.BossId,
			cp.PreviousHp, cp.CurrentHp, stringValue(original.Val(), 14), parts, boss.MaxHP, cp.DefeatedAtMs, cp.TimestampMs, digest,
			len(cp.Players), 0, 0, boss.MaxHP >= largeBossHP, boss.MaxHP - cp.PreviousHp},
	}
	if err = batch.players(s, cp, previousMS, boss); err != nil {
		return false, err
	}
	if batch.clicks > 0 && s.taskDefinitionStore != nil {
		defs, err := s.taskDefinitionStore.ListTaskDefinitions(ctx)
		if err != nil {
			return false, err
		}
		batch.tasks(s, cp, defs)
	}
	batch.args[15] = batch.clicks
	batch.args = append(batch.args, batch.receipts...)
	code, err := checkpointScript.Run(ctx, s.client, batch.keys, batch.args...).Text()
	if err != nil {
		return false, err
	}
	switch code {
	case "ok":
		return false, nil
	case "replay":
		return true, nil
	case "locked":
		return false, ErrBattleLocked
	case "conflict":
		return false, ErrRoomCommandConflict
	case "stale":
		return false, ErrRoomGenerationConflict
	default:
		return false, errors.New("房间检查点返回异常")
	}
}

// 每批只查一次任务配置，按实际受理时间拆分日、周和限时任务，避免午夜前的点击计入下一天。
func (batch *checkpointBatch) tasks(s *Store, cp *roompb.Checkpoint, defs []TaskDefinition) {
	count := 0
	for _, task := range defs {
		task = NormalizeTaskDefinitionModel(task)
		if !taskMatchesEvent(task, TaskEventClick) {
			continue
		}
		for _, p := range cp.Players {
			var cycle string
			var clicks, at, second int64
			add := func() {
				if clicks == 0 {
					return
				}
				var expiry int64
				if ttl := taskCycleTTL(task, at); ttl > 0 {
					expiry = time.Now().Add(ttl).Unix()
				}
				batch.keys = append(batch.keys, s.taskProgressKey(p.Nickname, task.TaskID, cycle), s.taskParticipantsKey(task.TaskID, cycle))
				batch.args = append(batch.args, p.Nickname, clicks, task.TargetValue, expiry, at)
				count++
			}
			for _, r := range p.Receipts {
				when := r.AcceptedAtMs / 1000
				if !taskIsActiveAt(task, when) {
					continue
				}
				if when != second {
					current := currentTaskCycleKey(task, time.Unix(when, 0))
					if current != cycle {
						add()
						cycle, clicks = current, 0
					}
					second = when
				}
				at = when
				clicks++
			}
			add()
		}
	}
	batch.args[16] = count
}
