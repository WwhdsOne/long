package core

import (
	"context"
	"io"
	"math"
	"os"
	"os/exec"
	"path/filepath"
	"reflect"
	"slices"
	"testing"
	"time"

	"google.golang.org/protobuf/encoding/protodelim"
	"google.golang.org/protobuf/proto"

	"long/internal/roompb"
)

func roomCombatFixture() *Boss {
	return &Boss{ID: "战斗样本", RoomID: "1", Status: bossStatusActive, CurrentHP: 1000, MaxHP: 1000, Parts: []BossPart{
		{X: 0, Y: 0, Type: PartTypeSoft, MaxHP: 600, CurrentHP: 600, Alive: true},
		{X: 1, Y: 0, Type: PartTypeHeavy, MaxHP: 400, CurrentHP: 400, Alive: true, Armor: 3},
	}}
}

func TestRoomCombatOutputRejectsPartialAndForgedDamage(t *testing.T) {
	boss := roomCombatFixture()
	input := makeCombatInput(boss, 0, 10, 1, false, CombatStats{AttackPower: 5}, nil, nil, 123000, 7)
	output := &roompb.CombatOutput{Changed: true, Damage: 750, CurrentHp: 250, DamageType: "magic", State: &roompb.CombatState{},
		Deltas: []*roompb.CombatDelta{
			{Index: 0, BeforeHp: 600, AfterHp: 100, Damage: 500},
			{Index: 0, BeforeHp: 100, AfterHp: 0, Damage: 100},
			{Index: 1, BeforeHp: 400, AfterHp: 250, Damage: 150},
		},
	}
	var result ClickResult
	for _, mutate := range []func(*roompb.CombatOutput){
		func(out *roompb.CombatOutput) { out.Damage-- },
		func(out *roompb.CombatOutput) { out.Deltas[1].BeforeHp = 101 },
		func(out *roompb.CombatOutput) { out.Deltas[2].Index = -1 },
		func(out *roompb.CombatOutput) { out.Deltas[2].Damage = math.MaxInt64 },
		func(out *roompb.CombatOutput) { out.Deltas[2].Damage = -150 },
		func(out *roompb.CombatOutput) { out.Deltas[2].AfterHp = 251 },
		func(out *roompb.CombatOutput) { out.Deltas[0] = nil },
		func(out *roompb.CombatOutput) { out.Defeated = true },
		func(out *roompb.CombatOutput) { out.State.DoomMarks = []int32{0, 0} },
		func(out *roompb.CombatOutput) { out.State.Bleeds = map[string]*roompb.CombatBleed{"1-0": nil} },
		func(out *roompb.CombatOutput) { out.Events = []*roompb.CombatEvent{nil} },
	} {
		bad := proto.Clone(output).(*roompb.CombatOutput)
		mutate(bad)
		if applyCombatOutput(boss, &result, input, bad) == nil || !reflect.DeepEqual(boss, roomCombatFixture()) || !reflect.DeepEqual(result, ClickResult{}) {
			t.Fatalf("无效回包导致部分写入 %v", bad)
		}
	}
	if err := applyCombatOutput(boss, &result, input, output); err != nil {
		t.Fatal(err)
	}
	if result.BossDamage != 750 || boss.CurrentHP != 250 || boss.Parts[0].Alive || boss.Parts[1].CurrentHP != 250 || len(result.PartStateDeltas) != 3 {
		t.Fatalf("未按顺序应用伤害 %+v", result)
	}
	if applyCombatOutput(boss, &result, input, output) == nil {
		t.Fatal("重复伤害未被拒绝")
	}
	input = makeBleedInput(boss, nil, 123456)
	output = &roompb.CombatOutput{Damage: 250, CurrentHp: 0, Defeated: true, Changed: true, State: &roompb.CombatState{},
		Deltas: []*roompb.CombatDelta{{Index: 1, BeforeHp: 250, AfterHp: 0, Damage: 250}}}
	if err := applyCombatOutput(boss, &result, input, output); err != nil {
		t.Fatal(err)
	}
	if boss.DefeatedAt != 123 || boss.Status != bossStatusDefeated || boss.CurrentHP != 0 || boss.Parts[1].Alive {
		t.Fatal("致死流血未保留权威时间与击杀状态")
	}
}

func TestRoomCombatStateRoundTrip(t *testing.T) {
	state := NewTalentCombatState()
	const hp = int64(9007199254740993)
	state.Bleeds["1-2"] = TalentBleedState{StartedAtMs: 1, NextTickAtMs: 201, EndsAtMs: 3001, DurationMs: 3000, TickIntervalMs: 200, TotalTicks: 15, TotalDamage: hp}
	state.OmenStacks = 80
	state.CollapseParts = []int{0, 2}
	state.DoomMarks = []int{1, 2}
	state.PartHeavyClickCount["0-0"] = hp
	state.SkinnerParts["2-3"] = 123456
	state.PartMagicTriggerCount["2-3"] = 654321
	state.SilverStormActive = true
	state.MagicEchoTargetPart = "1-2"
	state.MagicUltimateCooldownAt = 1080
	raw, err := proto.Marshal(encodeRoomCombatState(state))
	if err != nil {
		t.Fatal(err)
	}
	var wire roompb.CombatState
	if err = proto.Unmarshal(raw, &wire); err != nil {
		t.Fatal(err)
	}
	if !reflect.DeepEqual(state, decodeRoomCombatState(&wire)) {
		t.Fatal("天赋状态往返丢失")
	}
}

// 与 Rust 的 SplitMix64 共用确定性随机流，避免依赖进程随机源。
func combatReplayRoll(seed uint64) func(int) int {
	return func(n int) int {
		seed += 0x9e3779b97f4a7c15
		z := seed
		z = (z ^ (z >> 30)) * 0xbf58476d1ce4e5b9
		z = (z ^ (z >> 27)) * 0x94d049bb133111eb
		return int((z ^ (z >> 31)) % uint64(n))
	}
}

func recordCombatReplay(t testing.TB, f io.Writer, src *Boss, in *roompb.CombatInput, gold ClickResult, changed bool) *roompb.CombatOutput {
	t.Helper()
	out := &roompb.CombatOutput{
		Damage: gold.BossDamage, Critical: gold.Critical, DamageType: gold.DamageType, State: encodeRoomCombatState(gold.TalentCombatState),
		CurrentHp: src.CurrentHP - gold.BossDamage, Defeated: src.CurrentHP == gold.BossDamage, Changed: changed, ComboCount: in.ComboCount,
	}
	for _, d := range gold.PartStateDeltas {
		out.Deltas = append(out.Deltas, &roompb.CombatDelta{Index: int32(findBossPartIndex(src.Parts, d.X, d.Y)), Damage: d.Damage, BeforeHp: d.BeforeHP, AfterHp: d.AfterHP})
	}
	for _, e := range gold.TalentEvents {
		out.Events = append(out.Events, &roompb.CombatEvent{TalentId: e.TalentID, Name: e.Name, EffectType: e.EffectType, Message: e.Message, ExtraDamage: e.ExtraDamage, PartX: int32(e.PartX), PartY: int32(e.PartY)})
	}
	var validated ClickResult
	if err := applyCombatOutput(src, &validated, in, out); err != nil {
		t.Fatalf("Go 计算结果未通过回包校验 %v，%v", err, out)
	}
	if _, err := protodelim.MarshalTo(f, in); err != nil {
		t.Fatal(err)
	}
	if _, err := protodelim.MarshalTo(f, out); err != nil {
		t.Fatal(err)
	}
	return out
}

func TestRoomCombatRustParity(t *testing.T) {
	if os.Getenv("LONG_COMBAT_RUST_TEST") != "1" {
		t.Skip("通过 LONG_COMBAT_RUST_TEST=1 启用 Rust 对照")
	}
	path := filepath.Join(t.TempDir(), "combat.pb")
	f, err := os.Create(path)
	if err != nil {
		t.Fatal(err)
	}
	defer f.Close()
	store, cleanup := newTestStore(t)
	defer cleanup()
	now := time.UnixMilli(1700000000123)
	store.now = func() time.Time { return now }
	const nick = "战斗回放"
	all := map[string]int{}
	for id, def := range talentDefs {
		all[id] = max(1, def.MaxLevel)
	}
	sets := []map[string]int{
		nil,
		{"normal_core": 3, "normal_charge": 2, "normal_ultimate": 4},
		{"armor_core": 3, "armor_auto_strike": 2, "armor_ultimate": 5, "armor_ruin": 2},
		{"crit_core": 5, "crit_skinner": 5, "crit_omen_kill": 3, "crit_omen_reap": 5, "crit_bleed": 3, "crit_weakspot_insight": 5, "crit_final_cut": 5, "crit_doom_judgment": 5},
		{"magic_core": 5, "magic_ultimate": 4, "magic_echo_mark": 2, "magic_amp": 3, "magic_focus": 2},
		all,
	}
	events := map[string]int{}
	const loops = 96
	for set, levels := range sets {
		c := compileTalentSet(&TalentState{Talents: levels})
		for i := range loops {
			seed := uint64(i + set*loops + 1)
			store.roll = combatReplayRoll(seed)
			boss := roomCombatFixture()
			boss.Parts[0].Type = []PartType{PartTypeSoft, PartTypeHeavy, PartTypeWeak, PartTypeArcane}[i%4]
			if i%4 == 3 {
				boss.Parts[0].DamageAffinity = PartDamageAffinityMagicOnly
			}
			boss.Parts[0].Armor = int64(i%7) * 8
			boss.Parts = append(boss.Parts, BossPart{X: 0, Y: 1, Type: PartTypeSoft, MaxHP: 50000000, CurrentHP: 5000000, Alive: true})
			if i%8 == 1 || i%8 == 2 {
				boss.Parts[0].CurrentHP = 3
			}
			if i%11 == 0 {
				boss.Parts[2].MaxHP = 9007199254740993
				boss.Parts[2].CurrentHP = boss.Parts[2].MaxHP
			}
			boss.MaxHP = sumBossPartMaxHP(boss.Parts)
			boss.CurrentHP = sumBossPartCurrentHP(boss.Parts)
			before := *boss
			before.Parts = slices.Clone(boss.Parts)
			stats := CombatStats{AttackPower: int64(44 + i%7), ArmorPenPercent: 0.346, CritDamageMultiplier: 1.674,
				AllDamageAmplify: 0.37, CriticalChancePercent: 33.33333, MagicProcRate: 0.777,
				PartTypeDamageHeavy: 0.15, PartTypeDamageWeak: 0.23, PartTypeDamageSoft: 0.013,
				PerPartDamagePercent: 0.02, LowHpMultiplier: 1.2, LowHpThreshold: 0.35}
			store.storeCombatStatsCache(nick, stats)
			store.storeCompiledTalentCache(nick, c)
			state := NewTalentCombatState()
			state.OmenStacks = i * 7 % 150
			if i == 5 {
				state.OmenStacks = TalentOmenStackCap
			}
			state.SilverStormActive = i%5 == 0
			state.SilverStormEndsAt = now.Unix() + 1
			if i%17 == 0 {
				state.SkinnerParts["0-0"] = now.Unix() + 1
			}
			if i%9 == 0 {
				state.CollapseParts = []int{0}
				state.CollapseEndsAt = now.Unix() + 1
			}
			if i%3 != 0 {
				state.PartHeavyClickCount["0-0"] = max(0, c.Armor.CollapseTrigger-1)
				state.PartJudgmentDayCount["0-0"] = max(0, c.Armor.UltimateTrigger-1)
				state.PartStormComboCount["0-0"] = max(0, c.Normal.TriggerCount-1)
				state.AutoStrikeTargetPart = "0-0"
				state.AutoStrikeComboCount = max(0, c.Armor.AutoStrikeTrigger-1)
				state.MagicEchoTargetPart = "0-0"
				state.MagicEchoStacks = max(0, c.Magic.EchoRequiredHits-1)
				state.PartMagicTriggerCount["0-0"] = max(0, c.Magic.UltimateTriggerCount-1)
			}
			if err := store.SaveTalentCombatState(t.Context(), nick, boss.ID, state); err != nil {
				t.Fatal(err)
			}
			combo := int64(i * 13)
			critical := i%3 == 1
			rollCritical := i%3 == 2
			if rollCritical {
				limit, threshold := criticalRollPlan(stats.CriticalChancePercent)
				critical = store.roll(limit) < threshold
			}
			input := makeCombatInput(boss, 0, combo, int64(i+1), critical, stats, c, state, now.UnixMilli(), seed)
			if rollCritical {
				input.RollCritical = true
				input.Critical = false
			}
			result := ClickResult{UserStats: UserStats{ClickCount: int64(i + 1)}}
			result, err = store.applyBossPartDamage(t.Context(), boss, nick, critical, result, 0, combo)
			if err != nil || result.TalentCombatState == nil {
				t.Fatalf("生成第 %d 组攻击失败 %v", seed, err)
			}
			for _, ev := range result.TalentEvents {
				events[ev.TalentID]++
			}
			recordCombatReplay(t, f, &before, input, result, true)
		}
	}
	for _, id := range []string{"normal_core", "normal_ultimate", "armor_core", "armor_auto_strike", "armor_ultimate", "crit_bleed", "crit_final_cut", "crit_doom_judgment", "magic_core", "magic_echo_mark", "magic_ultimate"} {
		if events[id] == 0 {
			t.Fatalf("缺少触发样本 %s", id)
		}
	}
	for i := range 20 {
		boss := roomCombatFixture()
		before := *boss
		before.Parts = slices.Clone(boss.Parts)
		state := NewTalentCombatState()
		state.Bleeds["0-0"] = TalentBleedState{StartedAtMs: 1000, NextTickAtMs: 1200, EndsAtMs: 4000, DurationMs: 3000, TickIntervalMs: 200, TotalTicks: 15, TotalDamage: 137}
		nowMs := int64(1100 + i*200)
		input := makeBleedInput(boss, state, nowMs)
		damage, ev, delta, changed := applyTalentBleedTicks(boss, state, nowMs)
		result := ClickResult{BossDamage: damage, TalentEvents: ev, PartStateDeltas: delta, TalentCombatState: state}
		recordCombatReplay(t, f, &before, input, result, changed)
	}
	if err := f.Close(); err != nil {
		t.Fatal(err)
	}
	t.Logf("攻击 %d 组，出血 20 组，触发类型 %d 种", len(sets)*loops, len(events))
	ctx, cancel := context.WithTimeout(t.Context(), 5*time.Minute)
	defer cancel()
	cmd := exec.CommandContext(ctx, "cargo", "test", "--manifest-path", "../../../room-worker/Cargo.toml", "--locked", "--lib", "combat::tests::go_replay", "--", "--exact", "--ignored")
	cmd.Env = append(os.Environ(), "LONG_COMBAT_FIXTURE="+path)
	if out, err := cmd.CombinedOutput(); err != nil {
		t.Fatalf("战斗回放不一致 %v\n%s", err, out)
	}
}
