package roomcontrol

import (
	"fmt"
	"os"
	"slices"
	"strings"
	"testing"
	"time"

	"google.golang.org/grpc/metadata"
	"google.golang.org/protobuf/proto"
	"long/internal/roompb"
)

type recordSnapshot struct {
	roompb.Room_PlayClient
	parts, headers int
}

func (r *recordSnapshot) Header() (metadata.MD, error) {
	r.headers++
	return nil, nil
}

func (r *recordSnapshot) Send(cmd *roompb.Command) error {
	r.parts = len(cmd.Input.Parts)
	return r.Room_PlayClient.Send(cmd)
}

func TestSnapshotTransportPreservesRequest(t *testing.T) {
	cmd := snapshotCommand(25)
	cmd.Input.Target = 20
	cmd.Input.ComboCount = 14
	cmd.Input.Critical = true
	cmd.Input.CriticalRate = 12.5
	cmd.Input.Seed = 777
	cmd.Input.Rules = &roompb.CombatRules{Crit: &roompb.CritRules{}}
	cmd.Input.BleedTick = true
	cmd.LastClickMs = 13
	cmd.LastCombo = 11
	original := proto.Clone(cmd).(*roompb.Command)
	owner := &roompb.Owner{RoomId: "1", Epoch: 17}
	wire := transportCommand(cmd, owner, 42, true)
	expected := proto.Clone(cmd).(*roompb.Command)
	expected.Owner = owner
	expected.DeadlineMs = 42
	expected.Input.Parts = nil
	if !proto.Equal(wire, expected) || !proto.Equal(cmd, original) || wire.Input == cmd.Input {
		t.Fatal("传输时误改调用方或丢失部位以外的字段")
	}
	legacy := new(recordSnapshot)
	stream := &snapshotStream{Room_PlayClient: legacy}
	cmd.Restore = true
	if !stream.remember(cmd, &roompb.CombatOutput{CurrentHp: cmd.Input.CurrentHp}, false) || stream.enabled || legacy.headers != 1 {
		t.Fatal("旧进程没有声明省略快照能力")
	}
	cmd.Restore = false
	cmd.CommandId = "下一击"
	if stream.matches(cmd) {
		t.Fatal("旧进程必须使用完整部位快照")
	}
}

func TestSnapshotRoundTripAndRecovery(t *testing.T) {
	m := snapshotRoom(t)
	ctx := t.Context()
	cmd := snapshotCommand(25)
	base := proto.Clone(cmd.Input).(*roompb.CombatInput)
	first, err := m.Execute(ctx, "1", cmd)
	if err != nil || !cmd.Restore || !proto.Equal(base, cmd.Input) {
		t.Fatalf("首帧或原始输入错误 %v", err)
	}
	r := m.slot("1")
	stream := r.stream.(*snapshotStream)
	if !stream.enabled {
		t.Fatal("新进程没有协商连续快照")
	}
	rec := &recordSnapshot{Room_PlayClient: stream.Room_PlayClient}
	stream.Room_PlayClient = rec
	applySnapshot(cmd, first)
	first.Output.Deltas[0].Index = 99
	cmd.CommandId = "第二击"
	cmd.Input.Target = 21
	cmd.SessionId = "另一玩家"
	full := proto.Clone(cmd.Input).(*roompb.CombatInput)
	second, err := m.Execute(ctx, "1", cmd)
	if err != nil || rec.parts != 0 || rec.headers != 0 || !proto.Equal(cmd.Input, full) || second.Output.Deltas[0].Index != 21 {
		t.Fatalf("连续快照不符合预期，发送 %d 个部位，错误 %v", rec.parts, err)
	}
	// 模拟第二击未提交。原请求仍携带完整快照，通过新流恢复，不能重复扣血。
	rollback, err := m.Execute(ctx, "1", cmd)
	if err != nil || !cmd.Restore || !proto.Equal(second, rollback) || r.stream == stream || !proto.Equal(cmd.Input, full) {
		t.Fatalf("回滚未提交候选时跨流复用了快照，错误 %v", err)
	}
	applySnapshot(cmd, rollback)
	// 同一序号和总血量仍不能忽略部位变化，任一字段变化都必须走完整校验。
	stream = r.stream.(*snapshotStream)
	rec = &recordSnapshot{Room_PlayClient: stream.Room_PlayClient}
	stream.Room_PlayClient = rec
	cmd.CommandId = "第三击"
	cmd.Input.Parts[8].Armor = 10
	if _, err = m.Execute(ctx, "1", cmd); err == nil || rec.parts != 25 || r.stream != nil {
		t.Fatalf("错误快照被接受，发送 %d 部位，错误 %v", rec.parts, err)
	}
	cmd.Input.Parts[8].Armor = 0
	if _, err = m.Execute(ctx, "1", cmd); err != nil || !cmd.Restore {
		t.Fatalf("错误后未从完整快照恢复 %v", err)
	}
}

func TestSnapshotUnchangedTickReplay(t *testing.T) {
	m, ctx := snapshotRoom(t), t.Context()
	cmd := snapshotCommand(5)
	cmd.Input.BleedTick = true
	first, err := m.Execute(ctx, "1", cmd)
	if err != nil || first.Seq != 0 || first.Output.Changed {
		t.Fatalf("流血空跳不应推进序号 %v %v", first, err)
	}
	stream := m.slot("1").stream.(*snapshotStream)
	rec := &recordSnapshot{Room_PlayClient: stream.Room_PlayClient}
	stream.Room_PlayClient = rec
	replay, err := m.Execute(ctx, "1", cmd)
	if err != nil || cmd.Restore || rec.parts != 5 || !proto.Equal(first, replay) {
		t.Fatalf("空跳首帧重试必须复用完整快照 %v %v", replay, err)
	}
	cmd.CommandId = "下一跳"
	next, err := m.Execute(ctx, "1", cmd)
	if err != nil || cmd.Restore || rec.parts != 0 || next.Seq != 0 {
		t.Fatalf("后续空跳应能省略部位 %v %v", next, err)
	}
	replay, err = m.Execute(ctx, "1", cmd)
	if err != nil || rec.parts != 0 || !proto.Equal(next, replay) {
		t.Fatalf("重复空跳应保持原请求格式 %v %v", replay, err)
	}
	cmd.Input.Parts[4].MagicOnly = true
	if _, err = m.Execute(ctx, "1", cmd); err == nil || rec.parts != 5 {
		t.Fatalf("同一命令号变更部位后应拒绝 %v", err)
	}
}

func snapshotRoom(t testing.TB) *Manager {
	t.Helper()
	bin := os.Getenv("LONG_ROOM_TEST_BINARY")
	if bin == "" {
		t.Skip("需要真实 LONG_ROOM_TEST_BINARY 房间程序")
	}
	m, err := New(controlDB(t), "", "", bin)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = m.Close() })
	if err := m.OpenRoom(t.Context(), "1"); err != nil {
		t.Fatal(err)
	}
	return m
}

func snapshotCommand(count int) *roompb.Command {
	const hp = int64(1_000_000_000_000)
	cmd := sampleCmd(0, hp*int64(count))
	cmd.CommandId = strings.Repeat("0", 64)
	cmd.SessionId = strings.Repeat("a", 26)
	cmd.Input.MaxHp = cmd.Input.CurrentHp
	cmd.Input.Parts = make([]*roompb.CombatPart, count)
	for i := range cmd.Input.Parts {
		cmd.Input.Parts[i] = &roompb.CombatPart{X: int32(i % 5), Y: int32(i / 5), Kind: "soft", CurrentHp: hp, MaxHp: hp}
	}
	cmd.Input.RollCritical = true
	return cmd
}

func applySnapshot(cmd *roompb.Command, reply *roompb.Result) {
	cmd.PreviousSeq = reply.Seq
	cmd.Input.CurrentHp = reply.Output.CurrentHp
	for _, d := range reply.Output.Deltas {
		cmd.Input.Parts[d.Index].CurrentHp = d.AfterHp
	}
}

// 测量包含 Go 发送校验和真实 Rust 进程的双向流。启动、Redis 租约和业务提交不计入。
func BenchmarkRoomWorkerSnapshot(b *testing.B) {
	for _, parts := range []int{5, 25} {
		for _, mode := range []string{"full", "compact"} {
			b.Run(fmt.Sprintf("parts%d/%s", parts, mode), func(b *testing.B) {
				snapshotRoundTrip(b, parts, mode == "compact")
			})
		}
	}
}

// 单独测 Go 侧的发送开销。复用编码缓冲，计入连续帧的逐项匹配和回执更新。
func BenchmarkRoomSnapshotEncode(b *testing.B) {
	for _, count := range []int{5, 25} {
		for _, mode := range []string{"full", "compact"} {
			b.Run(fmt.Sprintf("parts%d/%s", count, mode), func(b *testing.B) {
				cmd := snapshotCommand(count)
				owner := &roompb.Owner{RoomId: "1", Epoch: 1, InstanceId: strings.Repeat("a", 32)}
				stream := &snapshotStream{enabled: mode == "compact"}
				out := &roompb.CombatOutput{CurrentHp: cmd.Input.CurrentHp}
				stream.remember(cmd, out, false)
				cmd.CommandId = strings.Repeat("1", 64)
				part := cmd.Input.Parts[0]
				delta := &roompb.CombatDelta{}
				out.Deltas = []*roompb.CombatDelta{delta}
				buf := make([]byte, 0, 1024)
				b.ReportAllocs()
				for b.Loop() {
					compact := stream.matches(cmd)
					wire := transportCommand(cmd, owner, cmd.Input.NowMs+1000, compact)
					if _, err := (proto.MarshalOptions{}).MarshalAppend(buf[:0], wire); err != nil {
						b.Fatal(err)
					}
					delta.BeforeHp, delta.AfterHp = part.CurrentHp, part.CurrentHp-10
					out.CurrentHp -= 10
					if !stream.remember(cmd, out, compact) {
						b.Fatal("快照校验未通过")
					}
					part.CurrentHp, cmd.Input.CurrentHp = delta.AfterHp, out.CurrentHp
				}
			})
		}
	}
}

func snapshotRoundTrip(b *testing.B, count int, compact bool) {
	m := snapshotRoom(b)
	ctx := b.Context()
	cmd := snapshotCommand(count)
	boot, err := m.Execute(ctx, "1", cmd)
	if err != nil {
		b.Fatal(err)
	}
	applySnapshot(cmd, boot)
	r := m.slot("1")
	stream := r.stream.(*snapshotStream)
	if compact && !stream.enabled {
		b.Fatal("房间未协商支持连续帧")
	}
	// 同一版本下只改变首帧协商结果，保留完整收发校验。
	stream.enabled = compact
	n := 0
	var latencies [16384]time.Duration
	var ids [512]string
	for i := range ids {
		ids[i] = fmt.Sprintf("%064x", i+1)
	}
	b.ReportAllocs()
	for b.Loop() {
		start := time.Now()
		cmd.Input.NowMs = start.UnixMilli()
		cmd.CommandId = ids[n%len(ids)]
		cmd.Input.Target = int32(n % count)
		reply, err := m.Execute(ctx, "1", cmd)
		if err != nil || reply.GetSeq() != cmd.PreviousSeq+1 || reply.GetOutput().GetDamage() != 10 {
			b.Fatalf("第 %d 次攻击错误 %v %v", n, reply, err)
		}
		applySnapshot(cmd, reply)
		latencies[n%len(latencies)] = time.Since(start)
		n++
	}
	b.ReportMetric(float64(n)/b.Elapsed().Seconds(), "rpc/s")
	b.ReportMetric(float64(proto.Size(transportCommand(cmd, r.owner, time.Now().UnixMilli()+1000, compact))), "request-B")
	times := latencies[:min(len(latencies), n)]
	slices.Sort(times)
	for _, p := range []int{50, 95, 99} {
		b.ReportMetric(float64(times[(len(times)*p-1)/100])/1000, fmt.Sprintf("p%d-us", p))
	}
}
