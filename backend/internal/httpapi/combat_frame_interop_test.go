package httpapi

import (
	"bytes"
	"context"
	"encoding/json"
	"math"
	"os"
	"os/exec"
	"path/filepath"
	"testing"
	"time"

	"long/internal/core"
)

// LONG_BROWSER_INTEROP=1 go -C backend test ./internal/httpapi -run '^TestCombatBrowserInterop$' -count=1
// 用真实的 Go 下行和前端解码、合并代码验证边界，再由 Go 读取前端生成的攻击包。
func TestCombatBrowserInterop(t *testing.T) {
	if os.Getenv("LONG_BROWSER_INTEROP") != "1" {
		t.Skip("需先安装前端依赖并设置 LONG_BROWSER_INTEROP=1")
	}
	ctx, cancel := context.WithTimeout(t.Context(), 15*time.Second)
	defer cancel()
	const hp int64 = 9007199254740993
	const command = "1799000000000.12345678-abcd-4abc-9876-123456789123"
	fixture := newCombatWireFixture(t, true)
	boss := fixture.store.snapshot.Boss
	boss.MaxHP, boss.CurrentHP = hp+2, hp+2
	boss.Parts = []core.BossPart{
		{X: 4, Y: 4, MaxHP: hp, CurrentHP: hp, Alive: true},
		{X: 0, Y: 0, MaxHP: 2, CurrentHP: 2, Alive: true},
	}
	session := newRealtimeSession(realtimeSessionOptions{stateView: fixture.store, combatV2Requested: true})
	input := map[string][]byte{"snapshot": runCombatHello(t, session, true)}
	save := func(name string, compact bool) {
		t.Helper()
		event := fixture.next(ctx, t)
		frame, ok, err := realtimeMessageForClient(event, compact)
		if err != nil || !ok {
			t.Fatalf("未生成 %s 帧，错误 %v", name, err)
		}
		input[name] = frame.payload
	}
	save("initial", false)
	boss.Parts[1].CurrentHP, boss.Parts[1].Alive = 0, false
	boss.CurrentHP = hp
	save("patch", true)
	boss.Parts[0].CurrentHP, boss.CurrentHP = hp-1, hp-1
	save("next", true)
	boss.Parts[0].CurrentHP, boss.Parts[0].Alive = 0, false
	boss.CurrentHP, boss.Status = 0, "defeated"
	save("kill", true)
	ack := realtimeClickAckPayload{
		CommandID: command, ClickCount: math.MaxInt64, MyBossDamage: hp,
		PartStateDeltas: []core.BossPartStateDelta{{X: 0, Y: 0, BeforeHP: 2, AfterHP: 0, Damage: 2}},
	}
	ack.Button.Key = "boss-part:0-0"
	var err error
	input["ack"], err = encodeRealtimeBinaryClickAck(ack)
	if err != nil {
		t.Fatal(err)
	}
	data, err := json.Marshal(input)
	if err != nil {
		t.Fatal(err)
	}
	cmd := exec.CommandContext(ctx, "node", filepath.Join("..", "..", "..", "frontend", "benchmarks", "combat-interop.mjs"))
	cmd.Stdin = bytes.NewReader(data)
	var stderr bytes.Buffer
	cmd.Stderr = &stderr
	out, err := cmd.Output()
	if err != nil {
		t.Fatalf("前端互操作断言失败 %v\n%s", err, stderr.String())
	}
	req, err := decodeRealtimeBinaryClickRequest(out)
	if err != nil || req.SlotPlusOne != 1 || req.ComboCount != 3 || req.Slug != "" || req.CommandId != command || req.RoomId != boss.RoomID || req.BossId != boss.ID || req.SessionId != "session-2" {
		t.Fatalf("前端攻击包与房间不符 %+v，错误 %v", req, err)
	}
}
