package roompb_test

import (
	"context"
	"errors"
	"fmt"
	"io"
	"os"
	"os/exec"
	"path/filepath"
	"slices"
	"strings"
	"testing"
	"time"

	"google.golang.org/grpc"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/credentials/insecure"
	"google.golang.org/grpc/status"
	"google.golang.org/protobuf/proto"

	pb "long/internal/roompb"
)

// LONG_ROOM_TEST_BINARY 指向本机编译的 long-room。短路径兼容 macOS 的 Unix 套接字长度限制。
func startRoomWorker(t testing.TB) (pb.RoomClient, *pb.Owner, func()) {
	t.Helper()
	path := os.Getenv("LONG_ROOM_TEST_BINARY")
	if path == "" {
		t.Skip("指定 LONG_ROOM_TEST_BINARY 后运行独立进程验收")
	}
	dir, err := os.MkdirTemp("/tmp", "long-room-test-")
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = os.RemoveAll(dir) })
	socket := filepath.Join(dir, "worker.sock")
	owner := &pb.Owner{RoomId: "2", Epoch: 17, InstanceId: strings.Repeat("d", 32)}
	proc := exec.Command(path, socket, owner.RoomId, fmt.Sprint(owner.Epoch), owner.InstanceId)
	proc.Stderr = os.Stderr
	started := time.Now()
	if err := proc.Start(); err != nil {
		t.Fatal(err)
	}
	done := make(chan error, 1)
	go func() {
		done <- proc.Wait()
		close(done)
	}()
	t.Cleanup(func() {
		_ = proc.Process.Kill()
		<-done
	})
	ctx, cancel := context.WithTimeout(t.Context(), 5*time.Second)
	defer cancel()
	for {
		if st, err := os.Lstat(socket); err == nil {
			if st.Mode()&os.ModeSocket == 0 || st.Mode().Perm() != 0o600 {
				t.Fatalf("房间套接字权限异常 %s", st.Mode())
			}
			break
		}
		select {
		case err := <-done:
			t.Fatalf("房间进程异常退出 %v", err)
		case <-ctx.Done():
			t.Fatal(ctx.Err())
		case <-time.After(time.Millisecond):
		}
	}
	conn, err := grpc.NewClient("unix://"+socket, grpc.WithTransportCredentials(insecure.NewCredentials()))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = conn.Close() })
	client := pb.NewRoomClient(conn)
	view, err := client.Inspect(ctx, owner, grpc.WaitForReady(true))
	if err != nil || !view.GetReady() || !proto.Equal(owner, view.GetOwner()) || view.GetCommittedSeq() != 0 {
		t.Fatalf("房间检查失败 %v %v", view, err)
	}
	t.Logf("启动至 Inspect 就绪 %v", time.Since(started))
	return client, owner, func() {
		dctx, cancel := context.WithTimeout(t.Context(), 3*time.Second)
		defer cancel()
		view, err := client.Drain(dctx, owner)
		if err != nil || view.GetReady() || !proto.Equal(view.GetOwner(), owner) {
			t.Fatalf("关闭应答错误 %v %v", view, err)
		}
		select {
		case err := <-done:
			if err != nil {
				t.Fatalf("关闭进程错误 %v", err)
			}
		case <-dctx.Done():
			t.Fatal("关闭房间超时")
		}
		if _, err := os.Lstat(socket); !errors.Is(err, os.ErrNotExist) {
			t.Fatalf("退出后套接字仍然存在 %v", err)
		}
	}
}

func roomCommand(owner *pb.Owner) *pb.Command {
	now := time.Now().UnixMilli()
	return &pb.Command{
		Owner: owner, CommandId: strings.Repeat("a", 64), SessionId: "战斗会话", PreviousSeq: 99,
		Restore: true, DeadlineMs: now + 5000, LastClickMs: now - 100, LastCombo: 24,
		Input: &pb.CombatInput{
			BossId: "首领", CurrentHp: 10000, MaxHp: 10000,
			Parts: []*pb.CombatPart{{Kind: "soft", CurrentHp: 10000, MaxHp: 10000}},
			Stats: &pb.CombatStats{AttackPower: 100}, ClickCount: 1, ComboCount: 99999, NowMs: now,
		},
	}
}

func TestRoomWorkerGRPC(t *testing.T) {
	client, owner, drain := startRoomWorker(t)
	ctx, cancel := context.WithTimeout(t.Context(), 10*time.Second)
	defer cancel()
	wrong := proto.Clone(owner).(*pb.Owner)
	wrong.Epoch--
	if _, err := client.Drain(ctx, wrong); status.Code(err) != codes.PermissionDenied {
		t.Fatalf("旧代次尝试关房，返回 %v", err)
	}
	for _, tc := range []struct {
		code codes.Code
		edit func(*pb.Command)
	}{
		{codes.PermissionDenied, func(c *pb.Command) { c.Owner = wrong }},
		{codes.DeadlineExceeded, func(c *pb.Command) { c.DeadlineMs = 1 }},
		{codes.FailedPrecondition, func(c *pb.Command) { c.Restore = false }},
		{codes.InvalidArgument, func(c *pb.Command) { c.Input.Target = -1 }},
	} {
		stream, err := client.Play(ctx)
		if err != nil {
			t.Fatal(err)
		}
		command := roomCommand(owner)
		tc.edit(command)
		if err = stream.Send(command); err != nil {
			t.Fatal(err)
		}
		if _, err = stream.Recv(); status.Code(err) != tc.code {
			t.Fatalf("异常命令期望状态 %v，得到 %v", tc.code, err)
		}
	}

	play := func() pb.Room_PlayClient {
		stream, err := client.Play(ctx)
		if err != nil {
			t.Fatal(err)
		}
		return stream
	}
	send := func(stream pb.Room_PlayClient, c *pb.Command) *pb.Result {
		t.Helper()
		if err := stream.Send(c); err != nil {
			t.Fatal(err)
		}
		result, err := stream.Recv()
		if err != nil || !proto.Equal(result.GetOwner(), owner) || result.GetCommandId() != c.CommandId {
			t.Fatalf("房间应答错误 %v %v", result, err)
		}
		return result
	}
	cmd := roomCommand(owner)
	first := play()
	got := send(first, cmd)
	if got.Seq != 100 || got.GetOutput().GetDamage() != 110 || got.GetOutput().GetComboCount() != 25 {
		t.Fatalf("连击和序号错误 %v", got)
	}
	cmd.Restore = false
	if again := send(first, cmd); !proto.Equal(again, got) {
		t.Fatalf("重试结果不一致 %v %v", got, again)
	}
	cmd.Restore = true
	cmd.Input.NowMs++
	second := play()
	if replay := send(second, cmd); !proto.Equal(replay, got) {
		t.Fatalf("恢复时重复提交了未确认结果 %v", replay)
	}
	if _, err := first.Recv(); !errors.Is(err, io.EOF) {
		t.Fatalf("被替换的旧流没有关闭 %v", err)
	}
	cmd.Restore = false
	cmd.PreviousSeq = got.Seq
	cmd.Input.CurrentHp = got.Output.CurrentHp
	cmd.Input.Parts[0].CurrentHp = cmd.Input.CurrentHp
	cmd.CommandId = strings.Repeat("b", 64)
	cmd.Input.BleedTick = true
	tick := send(second, cmd)
	if tick.Seq != 100 || tick.GetOutput().GetChanged() || tick.GetOutput().GetComboCount() != 0 {
		t.Fatalf("空流血结算推进了房间状态 %v", tick)
	}
	view, err := client.Inspect(ctx, owner)
	if err != nil || view.GetCommittedSeq() != 100 || view.GetBossId() != cmd.Input.BossId {
		t.Fatalf("已确认快照不匹配 %v %v", view, err)
	}
	cmd.CommandId = strings.Repeat("c", 64)
	cmd.Input.BleedTick = false
	cmd.PreviousSeq--
	if err := second.Send(cmd); err != nil {
		t.Fatal(err)
	}
	if _, err := second.Recv(); status.Code(err) != codes.FailedPrecondition {
		t.Fatalf("接受了过期序号 %v", err)
	}
	drain()
}

// BenchmarkRoomWorkerGRPC 使用一条真实双向流逐次收发。保留最近 16384 次的延迟分位数，
// 不计算启动和关闭耗时，也不包含 Redis、Go 业务校验与浏览器推送。
func BenchmarkRoomWorkerGRPC(b *testing.B) {
	client, owner, drain := startRoomWorker(b)
	cmd := roomCommand(owner)
	cmd.Input.Parts = make([]*pb.CombatPart, 5)
	const hp = int64(1) << 50
	for i := range cmd.Input.Parts {
		cmd.Input.Parts[i] = &pb.CombatPart{X: int32(i), Kind: "soft", CurrentHp: hp, MaxHp: hp}
	}
	cmd.Input.CurrentHp, cmd.Input.MaxHp = hp*5, hp*5
	cmd.Input.ComboCount = 0
	cmd.LastClickMs, cmd.LastCombo = 0, 0
	stream, err := client.Play(b.Context())
	if err != nil {
		b.Fatal(err)
	}
	var sample [16384]time.Duration
	count := 0
	b.ReportAllocs()
	for b.Loop() {
		start := time.Now()
		cmd.CommandId = fmt.Sprintf("%064x", count)
		cmd.Input.NowMs = start.UnixMilli()
		cmd.DeadlineMs = cmd.Input.NowMs + 1000
		if err := stream.Send(cmd); err != nil {
			b.Fatal(err)
		}
		reply, err := stream.Recv()
		if err != nil || reply.GetSeq() != cmd.PreviousSeq+1 || reply.GetCommandId() != cmd.CommandId || reply.GetOutput().GetDamage() <= 0 {
			b.Fatalf("第 %d 次攻击失败，响应 %v，错误 %v", count, reply, err)
		}
		cmd.PreviousSeq, cmd.Restore = reply.Seq, false
		cmd.LastClickMs, cmd.LastCombo = cmd.Input.NowMs, reply.Output.ComboCount
		cmd.Input.CurrentHp = reply.Output.CurrentHp
		cmd.Input.Parts[0].CurrentHp -= reply.Output.Damage
		sample[count%len(sample)] = time.Since(start)
		count++
	}
	times := sample[:min(count, len(sample))]
	slices.Sort(times)
	for _, p := range []int{50, 95, 99} {
		b.ReportMetric(float64(times[(len(times)*p-1)/100])/1000, fmt.Sprintf("p%d-us", p))
	}
	b.ReportMetric(float64(count)/b.Elapsed().Seconds(), "rpc/s")
	if err := stream.CloseSend(); err != nil {
		b.Fatal(err)
	}
	drain()
}
