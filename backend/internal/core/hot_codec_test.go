package core

import (
	"math"
	"reflect"
	"testing"

	"github.com/vmihailenco/msgpack/v5"
)

func TestEncodeDecodeBossPartsPreservesDamageAffinity(t *testing.T) {
	encoded, err := encodeBossParts([]BossPart{{
		X:              0,
		Y:              0,
		Type:           PartTypeArcane,
		DamageAffinity: PartDamageAffinityMagicOnly,
		MaxHP:          100,
		CurrentHP:      100,
		Armor:          0,
		Alive:          true,
	}})
	if err != nil {
		t.Fatalf("encode boss parts: %v", err)
	}

	decoded, err := decodeBossParts(encoded)
	if err != nil {
		t.Fatalf("decode boss parts: %v", err)
	}
	if len(decoded) != 1 {
		t.Fatalf("expected 1 boss part, got %d", len(decoded))
	}
	if decoded[0].DamageAffinity != PartDamageAffinityMagicOnly {
		t.Fatalf("expected damage affinity preserved, got %+v", decoded[0])
	}
}

func TestRoomCompactStateKeepsLegacyReaders(t *testing.T) {
	for _, state := range []*TalentCombatState{NewTalentCombatState(), {OmenStacks: 3, PartHeavyClickCount: map[string]int64{"0-0": math.MaxInt64}, CollapseParts: []int{0, 1}, Bleeds: map[string]TalentBleedState{"2-1": {TotalDamage: math.MaxInt64}}}} {
		want := normalizeTalentCombatState(state)
		original, err := msgpack.Marshal(want)
		requireRoomOK(t, err)
		raw, err := encodeTalentCombatState(want)
		requireRoomOK(t, err)
		if len(raw)*2 >= len(original) {
			t.Fatalf("快照精简不足 %d -> %d", len(original), len(raw))
		}
		var legacy TalentCombatState
		requireRoomOK(t, msgpack.Unmarshal(raw, &legacy))
		prior, err := decodeTalentCombatState(original)
		requireRoomOK(t, err)
		if !reflect.DeepEqual(normalizeTalentCombatState(&legacy), want) || !reflect.DeepEqual(prior, want) {
			t.Fatal("新旧编码间状态有差异")
		}
		t.Logf("战斗状态 %d -> %d 字节", len(original), len(raw))
	}
}
