package core

import (
	"bytes"
	"context"
	"os"
	"path/filepath"
	"slices"
	"testing"
	"time"

	"google.golang.org/protobuf/proto"

	"long/internal/roompb"
)

// 在仓库根目录先运行以下命令，得到两端共用的输入和 Go 期望输出。
// LONG_COMBAT_BENCH_DIR=/tmp/long-combat go -C backend test ./internal/core -run '^$' -bench '^BenchmarkRoomCombat$' -benchmem -cpu=1
// cargo run --locked --release --manifest-path room-worker/Cargo.toml --example combat-bench -- /tmp/long-combat/*.pb
func BenchmarkRoomCombat(b *testing.B) {
	for _, name := range []string{"plain5", "burst25", "bleed25"} {
		b.Run(name, func(b *testing.B) {
			c := newCombatBenchCase(name)
			sample := c.snapshot()
			in := c.input(c.snapshot())
			out := c.calculate(b.Context(), &sample)
			var wire bytes.Buffer
			before := c.snapshot()
			expected := recordCombatReplay(b, &wire, &before.boss, in, out, true)
			if dir := os.Getenv("LONG_COMBAT_BENCH_DIR"); dir != "" {
				if err := os.MkdirAll(dir, 0o755); err != nil {
					b.Fatal(err)
				}
				if err := os.WriteFile(filepath.Join(dir, name+".pb"), wire.Bytes(), 0o600); err != nil {
					b.Fatal(err)
				}
			}

			b.Run("compute", func(b *testing.B) {
				ctx := b.Context()
				// 计算会修改血量和天赋状态。按批准备独立快照，排除复制、编译天赋与 Redis。
				batch := make([]combatBenchFrame, 256)
				b.ReportAllocs()
				for done := 0; done < b.N; {
					b.StopTimer()
					n := min(len(batch), b.N-done)
					for i := range n {
						batch[i] = c.snapshot()
					}
					b.StartTimer()
					for i := range n {
						got := c.calculate(ctx, &batch[i])
						if got.BossDamage != expected.Damage {
							b.Fatalf("伤害漂移，实际 %d，预期 %d", got.BossDamage, expected.Damage)
						}
					}
					done += n
				}
			})
			for _, item := range []struct {
				name  string
				value proto.Message
			}{{"input", in}, {"output", expected}} {
				data, err := proto.Marshal(item.value)
				if err != nil {
					b.Fatal(err)
				}
				b.Run("encode_"+item.name, func(b *testing.B) {
					b.ReportAllocs()
					for b.Loop() {
						if _, err := proto.Marshal(item.value); err != nil {
							b.Fatal(err)
						}
					}
					b.ReportMetric(float64(len(data)), "wire-B/op")
				})
				b.Run("decode_"+item.name, func(b *testing.B) {
					b.ReportAllocs()
					kind := item.value.ProtoReflect().Type()
					for b.Loop() {
						if err := proto.Unmarshal(data, kind.New().Interface()); err != nil {
							b.Fatal(err)
						}
					}
					b.ReportMetric(float64(len(data)), "wire-B/op")
				})
			}
		})
	}
}

type combatBenchCase struct {
	name    string
	store   Store
	boss    Boss
	stats   CombatStats
	talents *CompiledTalentSet
	now     time.Time
}

type combatBenchFrame struct {
	boss  Boss
	state *TalentCombatState
	roll  func(int) int
}

func newCombatBenchCase(name string) *combatBenchCase {
	c := &combatBenchCase{
		name:  name,
		now:   time.UnixMilli(1_700_000_000_000),
		boss:  Boss{ID: name, RoomID: "1", Status: bossStatusActive},
		stats: CombatStats{AttackPower: 75, CritDamageMultiplier: 1.7, ArmorPenPercent: 0.3, AllDamageAmplify: 0.1, MagicProcRate: 1},
	}
	count := 25
	if name == "plain5" {
		count = 5
	}
	for i := range count {
		c.boss.Parts = append(c.boss.Parts, BossPart{X: i % 5, Y: i / 5, Type: PartTypeSoft, MaxHP: 1_000_000, CurrentHP: 1_000_000, Alive: true})
	}
	c.boss.MaxHP = sumBossPartMaxHP(c.boss.Parts)
	c.boss.CurrentHP = c.boss.MaxHP
	var levels map[string]int
	if name == "burst25" {
		c.boss.Parts[0].Type = PartTypeHeavy
		c.boss.Parts[0].Armor = 9
		levels = map[string]int{
			"normal_core": 3, "normal_charge": 2, "armor_core": 3,
			"armor_auto_strike": 2, "armor_ultimate": 5, "crit_bleed": 3,
			"magic_core": 5, "magic_ultimate": 4, "magic_echo_mark": 2,
		}
	}
	c.talents = compileTalentSet(&TalentState{Talents: levels})
	return c
}

func (c *combatBenchCase) snapshot() combatBenchFrame {
	boss := c.boss
	boss.Parts = slices.Clone(c.boss.Parts)
	s := NewTalentCombatState()
	switch c.name {
	case "burst25":
		t := c.talents
		s.PartStormComboCount["0-0"] = t.Normal.TriggerCount - 1
		s.PartHeavyClickCount["0-0"] = t.Armor.CollapseTrigger - 1
		s.PartJudgmentDayCount["0-0"] = t.Armor.UltimateTrigger - 1
		s.AutoStrikeTargetPart = "0-0"
		s.AutoStrikeComboCount = t.Armor.AutoStrikeTrigger - 1
		s.MagicEchoTargetPart = "0-0"
		s.MagicEchoStacks = t.Magic.EchoRequiredHits - 1
		s.PartMagicTriggerCount["0-0"] = t.Magic.UltimateTriggerCount - 1
	case "bleed25":
		start := c.now.UnixMilli() - 600
		s.Bleeds["4-4"] = TalentBleedState{
			StartedAtMs: start, NextTickAtMs: start + 200, EndsAtMs: start + 3000,
			DurationMs: 3000, TickIntervalMs: 200, TotalTicks: 15, TotalDamage: 137,
		}
	}
	return combatBenchFrame{boss: boss, state: s, roll: combatReplayRoll(42)}
}

func (c *combatBenchCase) input(f combatBenchFrame) *roompb.CombatInput {
	if c.name == "bleed25" {
		return makeBleedInput(&f.boss, f.state, c.now.UnixMilli())
	}
	return makeCombatInput(&f.boss, 0, 50, 1, c.name == "burst25", c.stats, c.talents, f.state, c.now.UnixMilli(), 42)
}

func (c *combatBenchCase) calculate(ctx context.Context, f *combatBenchFrame) ClickResult {
	if c.name == "bleed25" {
		damage, events, deltas, _ := applyTalentBleedTicks(&f.boss, f.state, c.now.UnixMilli())
		return ClickResult{BossDamage: damage, TalentEvents: events, PartStateDeltas: deltas, TalentCombatState: f.state}
	}
	c.store.roll = f.roll
	result := ClickResult{UserStats: UserStats{ClickCount: 1}}
	result, _ = c.store.calculateBossPartDamage(ctx, &f.boss, "战斗回放", c.name == "burst25", result, 0, 50, c.stats, c.talents, f.state, c.now)
	return result
}
