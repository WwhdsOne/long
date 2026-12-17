package core

import (
	"errors"

	"long/internal/roompb"
)

func combatIndices[D int | int32, S int | int32](values []S) []D {
	if len(values) == 0 {
		return nil
	}
	out := make([]D, len(values))
	for i, v := range values {
		out[i] = D(v)
	}
	return out
}

func combatRules(t *CompiledTalentSet) *roompb.CombatRules {
	if t == nil {
		return &roompb.CombatRules{}
	}
	return &roompb.CombatRules{
		Normal: &roompb.NormalRules{
			TriggerCount:           t.Normal.TriggerCount,
			ExtraHits:              t.Normal.ExtraHits,
			ChaseRatio:             t.Normal.ChaseRatio,
			RetainPercent:          t.Normal.RetainPercent,
			SilverStormDuration:    t.Normal.SilverStormDuration,
			SilverStormDamageRatio: t.Normal.SilverStormDamageRatio,
		},
		Armor: &roompb.ArmorRules{
			CollapseTrigger:     t.Armor.CollapseTrigger,
			CollapseDuration:    t.Armor.CollapseDuration,
			AutoStrikeTrigger:   t.Armor.AutoStrikeTrigger,
			AutoStrikeRatio:     t.Armor.AutoStrikeRatio,
			CollapseAmp:         t.Armor.CollapseAmp,
			UltimateTrigger:     t.Armor.UltimateTrigger,
			UltimateDamageRatio: t.Armor.UltimateDamageRatio,
			UltimateCooldown:    t.Armor.UltimateCooldown,
		},
		Crit: &roompb.CritRules{
			OmenPerWeakCrit:     int32(t.Crit.OmenPerWeakCrit),
			SkinnerChance:       t.Crit.SkinnerChance,
			SkinnerDuration:     t.Crit.SkinnerDuration,
			SkinnerCooldown:     t.Crit.SkinnerCooldown,
			OmenKillThreshold:   t.Crit.OmenKillThreshold,
			OmenKillDmgPerOmen:  t.Crit.OmenKillDmgPerOmen,
			OmenResonatePerOmen: t.Crit.OmenResonatePerOmen,
			OmenReapThresholds:  combatIndices[int32](t.Crit.OmenReapThresholds),
			OmenReapDamageMults: t.Crit.OmenReapDamageMults,
			BleedRatio:          t.Crit.BleedRatio,
			BleedDuration:       t.Crit.BleedDuration,
			WeakspotInsightMult: t.Crit.WeakspotInsightMult,
			FinalCutOmenTrigger: int32(t.Crit.FinalCutOmenTrigger),
			FinalCutDamageRatio: t.Crit.FinalCutDamageRatio,
			DoomMarkThreshold:   t.Crit.DoomMarkThreshold,
			DoomMarkCount:       int32(t.Crit.DoomMarkCount),
			DoomOmenPerMark:     int32(t.Crit.DoomOmenPerMark),
		},
		Magic: &roompb.MagicRules{
			DamageMultiplier:     t.Magic.DamageMultiplier,
			MainRatio:            t.Magic.MainRatio,
			SplashRatio:          t.Magic.SplashRatio,
			SplashMultiplier:     t.Magic.SplashMultiplier,
			ArmorBluntPercent:    t.Magic.ArmorBluntPercent,
			EchoRequiredHits:     t.Magic.EchoRequiredHits,
			EchoCooldownSec:      t.Magic.EchoCooldownSec,
			UltimateTriggerCount: t.Magic.UltimateTriggerCount,
			UltimateMainRatio:    t.Magic.UltimateMainRatio,
			UltimateSplashShare:  t.Magic.UltimateSplashShare,
			UltimateCooldownSec:  t.Magic.UltimateCooldownSec,
		},
	}
}

func encodeRoomCombatState(s *TalentCombatState) *roompb.CombatState {
	if s == nil {
		return &roompb.CombatState{}
	}
	var bleeds map[string]*roompb.CombatBleed
	if len(s.Bleeds) > 0 {
		bleeds = make(map[string]*roompb.CombatBleed, len(s.Bleeds))
		for key, b := range s.Bleeds {
			bleeds[key] = &roompb.CombatBleed{
				StartedAtMs:    b.StartedAtMs,
				NextTickAtMs:   b.NextTickAtMs,
				EndsAtMs:       b.EndsAtMs,
				DurationMs:     b.DurationMs,
				TickIntervalMs: b.TickIntervalMs,
				TotalTicks:     b.TotalTicks,
				AppliedTicks:   b.AppliedTicks,
				TotalDamage:    b.TotalDamage,
				AppliedDamage:  b.AppliedDamage,
			}
		}
	}
	return &roompb.CombatState{
		OmenStacks:              int32(s.OmenStacks),
		Bleeds:                  bleeds,
		CollapseParts:           combatIndices[int32](s.CollapseParts),
		CollapseEndsAt:          s.CollapseEndsAt,
		CollapseDuration:        s.CollapseDuration,
		DoomMarks:               combatIndices[int32](s.DoomMarks),
		HasTriggeredDoom:        s.HasTriggeredDoom,
		DoomMarkCumDamage:       s.DoomMarkCumDamage,
		SilverStormRemaining:    int32(s.SilverStormRemaining),
		SilverStormEndsAt:       s.SilverStormEndsAt,
		SilverStormActive:       s.SilverStormActive,
		AutoStrikeTargetPart:    s.AutoStrikeTargetPart,
		AutoStrikeComboCount:    s.AutoStrikeComboCount,
		AutoStrikeExpiresAt:     s.AutoStrikeExpiresAt,
		LastFinalCutAt:          s.LastFinalCutAt,
		JudgmentDayUsed:         s.JudgmentDayUsed,
		JudgmentDayCooldownSec:  s.JudgmentDayCooldownSec,
		PartHeavyClickCount:     s.PartHeavyClickCount,
		PartJudgmentDayCount:    s.PartJudgmentDayCount,
		PartRetainedClicks:      s.PartRetainedClicks,
		PartStormComboCount:     s.PartStormComboCount,
		SkinnerParts:            s.SkinnerParts,
		SkinnerDurationByPart:   s.SkinnerDurationByPart,
		SkinnerCooldownEndsAt:   s.SkinnerCooldownEndsAt,
		SkinnerCooldownDuration: s.SkinnerCooldownDuration,
		NormalTriggerCount:      s.NormalTriggerCount,
		ArmorTriggerCount:       s.ArmorTriggerCount,
		JudgmentDayTriggerCount: s.JudgmentDayTriggerCount,
		AutoStrikeTriggerCount:  s.AutoStrikeTriggerCount,
		AutoStrikeWindowSec:     s.AutoStrikeWindowSec,
		MagicEchoTargetPart:     s.MagicEchoTargetPart,
		MagicEchoStacks:         s.MagicEchoStacks,
		MagicEchoExpiresAt:      s.MagicEchoExpiresAt,
		MagicEchoCooldownEndsAt: s.MagicEchoCooldownEndsAt,
		MagicEchoWindowSec:      s.MagicEchoWindowSec,
		MagicEchoRequiredHits:   s.MagicEchoRequiredHits,
		MagicEchoCooldownSec:    s.MagicEchoCooldownSec,
		MagicUltimateTrigger:    s.MagicUltimateTrigger,
		MagicUltimateCooldown:   s.MagicUltimateCooldown,
		MagicUltimateCooldownAt: s.MagicUltimateCooldownAt,
		PartMagicTriggerCount:   s.PartMagicTriggerCount,
	}
}

func decodeRoomCombatState(s *roompb.CombatState) *TalentCombatState {
	bleeds := make(map[string]TalentBleedState, len(s.Bleeds))
	for key, b := range s.Bleeds {
		bleeds[key] = TalentBleedState{
			StartedAtMs:    b.StartedAtMs,
			NextTickAtMs:   b.NextTickAtMs,
			EndsAtMs:       b.EndsAtMs,
			DurationMs:     b.DurationMs,
			TickIntervalMs: b.TickIntervalMs,
			TotalTicks:     b.TotalTicks,
			AppliedTicks:   b.AppliedTicks,
			TotalDamage:    b.TotalDamage,
			AppliedDamage:  b.AppliedDamage,
		}
	}
	return normalizeTalentCombatState(&TalentCombatState{
		OmenStacks:              int(s.OmenStacks),
		Bleeds:                  bleeds,
		CollapseParts:           combatIndices[int](s.CollapseParts),
		CollapseEndsAt:          s.CollapseEndsAt,
		CollapseDuration:        s.CollapseDuration,
		DoomMarks:               combatIndices[int](s.DoomMarks),
		HasTriggeredDoom:        s.HasTriggeredDoom,
		DoomMarkCumDamage:       s.DoomMarkCumDamage,
		SilverStormRemaining:    int(s.SilverStormRemaining),
		SilverStormEndsAt:       s.SilverStormEndsAt,
		SilverStormActive:       s.SilverStormActive,
		AutoStrikeTargetPart:    s.AutoStrikeTargetPart,
		AutoStrikeComboCount:    s.AutoStrikeComboCount,
		AutoStrikeExpiresAt:     s.AutoStrikeExpiresAt,
		LastFinalCutAt:          s.LastFinalCutAt,
		JudgmentDayUsed:         s.JudgmentDayUsed,
		JudgmentDayCooldownSec:  s.JudgmentDayCooldownSec,
		PartHeavyClickCount:     s.PartHeavyClickCount,
		PartJudgmentDayCount:    s.PartJudgmentDayCount,
		PartRetainedClicks:      s.PartRetainedClicks,
		PartStormComboCount:     s.PartStormComboCount,
		SkinnerParts:            s.SkinnerParts,
		SkinnerDurationByPart:   s.SkinnerDurationByPart,
		SkinnerCooldownEndsAt:   s.SkinnerCooldownEndsAt,
		SkinnerCooldownDuration: s.SkinnerCooldownDuration,
		NormalTriggerCount:      s.NormalTriggerCount,
		ArmorTriggerCount:       s.ArmorTriggerCount,
		JudgmentDayTriggerCount: s.JudgmentDayTriggerCount,
		AutoStrikeTriggerCount:  s.AutoStrikeTriggerCount,
		AutoStrikeWindowSec:     s.AutoStrikeWindowSec,
		MagicEchoTargetPart:     s.MagicEchoTargetPart,
		MagicEchoStacks:         s.MagicEchoStacks,
		MagicEchoExpiresAt:      s.MagicEchoExpiresAt,
		MagicEchoCooldownEndsAt: s.MagicEchoCooldownEndsAt,
		MagicEchoWindowSec:      s.MagicEchoWindowSec,
		MagicEchoRequiredHits:   s.MagicEchoRequiredHits,
		MagicEchoCooldownSec:    s.MagicEchoCooldownSec,
		MagicUltimateTrigger:    s.MagicUltimateTrigger,
		MagicUltimateCooldown:   s.MagicUltimateCooldown,
		MagicUltimateCooldownAt: s.MagicUltimateCooldownAt,
		PartMagicTriggerCount:   s.PartMagicTriggerCount,
	})
}

func combatSnapshot(boss *Boss, state *TalentCombatState, nowMs int64) *roompb.CombatInput {
	parts := make([]*roompb.CombatPart, len(boss.Parts))
	// 部位连续分配，避免逐格逃逸。
	values := make([]roompb.CombatPart, len(parts))
	for i, p := range boss.Parts {
		values[i] = roompb.CombatPart{X: int32(p.X), Y: int32(p.Y), Kind: string(p.Type), MagicOnly: p.DamageAffinity == PartDamageAffinityMagicOnly, CurrentHp: p.CurrentHP, MaxHp: p.MaxHP, Armor: p.Armor}
		parts[i] = &values[i]
	}
	return &roompb.CombatInput{BossId: boss.ID, MaxHp: boss.MaxHP, CurrentHp: boss.CurrentHP, Parts: parts, State: encodeRoomCombatState(state), NowMs: nowMs}
}

func makeCombatInput(boss *Boss, targetIdx int, comboCount, clickCount int64, critical bool, stats CombatStats, talents *CompiledTalentSet, state *TalentCombatState, nowMs int64, seed uint64) *roompb.CombatInput {
	input := combatSnapshot(boss, state, nowMs)
	input.Target = int32(targetIdx)
	input.ComboCount = comboCount
	input.ClickCount = clickCount
	input.Critical = critical
	input.CriticalRate = stats.CriticalChancePercent
	input.Seed = seed
	input.Stats = &roompb.CombatStats{
		AttackPower: stats.AttackPower, ArmorPenPercent: stats.ArmorPenPercent,
		CritDamageMultiplier: stats.CritDamageMultiplier, AllDamageAmplify: stats.AllDamageAmplify,
		MagicProcRate: stats.MagicProcRate, PartTypeDamageSoft: stats.PartTypeDamageSoft,
		PartTypeDamageHeavy: stats.PartTypeDamageHeavy, PartTypeDamageWeak: stats.PartTypeDamageWeak,
		PerPartDamagePercent: stats.PerPartDamagePercent, LowHpMultiplier: stats.LowHpMultiplier, LowHpThreshold: stats.LowHpThreshold,
	}
	input.Rules = combatRules(talents)
	return input
}

func makeBleedInput(boss *Boss, state *TalentCombatState, nowMs int64) *roompb.CombatInput {
	input := combatSnapshot(boss, state, nowMs)
	input.BleedTick = true
	return input
}

// 校验完整的伤害序列后一次性应用，错误回包不得留下半次攻击。
func applyCombatOutput(boss *Boss, result *ClickResult, input *roompb.CombatInput, output *roompb.CombatOutput) error {
	if boss == nil || result == nil || input == nil || output == nil || output.State == nil || boss.Status != bossStatusActive || boss.ID == "" || boss.ID != input.BossId || boss.CurrentHP != input.CurrentHp || boss.MaxHP != input.MaxHp || len(boss.Parts) != len(input.Parts) || len(boss.Parts) == 0 || len(boss.Parts) > 25 {
		return errors.New("房间计算结果与当前战斗不匹配")
	}
	if output.Damage < 0 || output.Damage > boss.CurrentHP || output.CurrentHp != boss.CurrentHP-output.Damage || output.Defeated != (output.CurrentHp == 0) || len(output.Deltas) > len(boss.Parts)+10 || len(output.Events) > 32 {
		return errors.New("房间伤害与剩余血量不一致")
	}
	if !input.BleedTick && (!output.Changed || len(output.Deltas) == 0 || output.Deltas[0].GetIndex() != input.Target) {
		return errors.New("房间计算结果缺少目标部位")
	}
	if !output.Changed && (len(output.Deltas) != 0 || output.Damage != 0 || len(output.Events) != 0) {
		return errors.New("未变更的战斗状态包含伤害")
	}
	var hp [25]int64
	remaining := boss.CurrentHP
	for i, p := range boss.Parts {
		src := input.Parts[i]
		if src == nil || src.CurrentHp != p.CurrentHP || src.Kind != string(p.Type) || int(src.X) != p.X || int(src.Y) != p.Y || p.Alive != (p.CurrentHP > 0) || p.CurrentHP < 0 || p.CurrentHP > remaining {
			return errors.New("战斗部位已变更")
		}
		hp[i] = p.CurrentHP
		remaining -= p.CurrentHP
	}
	if remaining != 0 {
		return errors.New("战斗部位血量总和不匹配")
	}
	deltas := make([]BossPartStateDelta, 0, len(output.Deltas))
	remaining = output.Damage
	for _, d := range output.Deltas {
		if d == nil || d.Index < 0 || int(d.Index) >= len(boss.Parts) || d.Damage < 0 || d.Damage > remaining || d.BeforeHp != hp[d.Index] || d.Damage > d.BeforeHp || d.AfterHp != d.BeforeHp-d.Damage {
			return errors.New("房间部位伤害序列异常")
		}
		p := boss.Parts[d.Index]
		hp[d.Index] = d.AfterHp
		remaining -= d.Damage
		deltas = append(deltas, BossPartStateDelta{X: p.X, Y: p.Y, Damage: d.Damage, BeforeHP: d.BeforeHp, AfterHP: d.AfterHp, PartType: string(p.Type)})
	}
	if remaining != 0 {
		return errors.New("部位伤害与累计伤害不一致")
	}
	if err := checkCombatState(output.State, len(boss.Parts)); err != nil {
		return err
	}
	var events []TalentTriggerEvent
	for _, ev := range output.Events {
		if ev == nil || ev.ExtraDamage < 0 || ev.ExtraDamage > output.Damage || ev.PartX < 0 || ev.PartY < 0 || ev.PartX >= 5 || ev.PartY >= 5 || len(ev.Message) > 512 {
			return errors.New("房间天赋事件异常")
		}
		events = append(events, TalentTriggerEvent{TalentID: ev.TalentId, Name: ev.Name, EffectType: ev.EffectType, ExtraDamage: ev.ExtraDamage, Message: ev.Message, PartX: int(ev.PartX), PartY: int(ev.PartY)})
	}
	for i := range boss.Parts {
		boss.Parts[i].CurrentHP = hp[i]
		boss.Parts[i].Alive = hp[i] > 0
	}
	boss.CurrentHP = output.CurrentHp
	if output.Defeated {
		boss.Status = bossStatusDefeated
		boss.DefeatedAt = input.NowMs / 1000
	}
	result.Boss = boss
	result.BossDamage = output.Damage
	result.Critical = output.Critical
	result.DamageType = output.DamageType
	result.TalentEvents = events
	result.PartStateDeltas = deltas
	result.TalentCombatState = decodeRoomCombatState(output.State)
	return nil
}

func checkCombatState(s *roompb.CombatState, count int) error {
	if s.OmenStacks < 0 || s.OmenStacks > TalentOmenStackCap || len(s.Bleeds) > count {
		return errors.New("房间天赋状态异常")
	}
	for _, indices := range [][]int32{s.CollapseParts, s.DoomMarks} {
		var seen uint32
		for _, idx := range indices {
			if idx < 0 || int(idx) >= count || seen&(1<<idx) != 0 {
				return errors.New("房间天赋位置异常")
			}
			seen |= 1 << idx
		}
	}
	for _, b := range s.Bleeds {
		if b == nil || b.TotalDamage <= 0 || b.AppliedDamage < 0 || b.AppliedDamage > b.TotalDamage || b.TickIntervalMs <= 0 || b.TotalTicks <= 0 || b.AppliedTicks < 0 || b.AppliedTicks > b.TotalTicks || b.EndsAtMs <= b.StartedAtMs {
			return errors.New("房间流血状态异常")
		}
	}
	return nil
}
