package roomcontrol

import (
	"context"
	"errors"
	"io"
	"net"
	"os"
	"os/exec"
	"path/filepath"
	"strconv"
	"syscall"
	"time"

	"google.golang.org/grpc"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/status"
	"google.golang.org/protobuf/proto"
	"long/internal/roompb"
)

// 每条流独有的候选部位。只保留值，业务后续修改输入或重编码回执不会影响下一击。
type snapshotStream struct {
	roompb.Room_PlayClient
	maxHP, hp int64
	fullID    string
	enabled   bool
	count     int
	parts     [25]snapshotPart
}

type snapshotPart struct {
	x, y             int32
	kind             string
	magicOnly        bool
	armor, maxHP, hp int64
}

func partValues(p *roompb.CombatPart) snapshotPart {
	return snapshotPart{p.X, p.Y, p.Kind, p.MagicOnly, p.Armor, p.MaxHp, p.CurrentHp}
}

// 归属、Boss 和上次确认序号由 Execute 在同一把房间锁下先核对。
func (s *snapshotStream) matches(cmd *roompb.Command) bool {
	in := cmd.Input
	if !s.enabled || s.fullID == cmd.CommandId || s.count != len(in.Parts) || s.hp != in.CurrentHp || s.maxHP != in.MaxHp {
		return false
	}
	for i, p := range in.Parts {
		if p == nil || s.parts[i] != partValues(p) {
			return false
		}
	}
	return true
}

func (s *snapshotStream) remember(cmd *roompb.Command, out *roompb.CombatOutput, compact bool) bool {
	if cmd.Restore {
		header, err := s.Header()
		values := header.Get("long-snapshot-parts")
		s.enabled = err == nil && len(values) == 1 && values[0] == "1"
	}
	if !s.enabled {
		return true
	}
	s.fullID = ""
	if !compact {
		// 流血空跳可能不推进序号。重放完整首帧不能改变原始请求的形状。
		s.fullID = cmd.CommandId
		in := cmd.Input
		s.count = len(in.Parts)
		s.maxHP = in.MaxHp
		for i, p := range in.Parts {
			s.parts[i] = partValues(p)
		}
	}
	s.hp = out.CurrentHp
	for _, d := range out.Deltas {
		if d == nil || d.Index < 0 || int(d.Index) >= s.count || s.parts[d.Index].hp != d.BeforeHp {
			return false
		}
		s.parts[d.Index].hp = d.AfterHp
	}
	return true
}

// protobuf 消息含内部同步状态，不能直接复制整个结构，也不临时清空调用方的 Parts。
func transportCommand(cmd *roompb.Command, owner *roompb.Owner, deadline int64, compact bool) *roompb.Command {
	in := cmd.Input
	var wire *roompb.Command
	if compact {
		// 合并分配，发送后不复用这块内存，避免异步拦截器读到下一帧。
		frame := new(struct {
			command roompb.Command
			input   roompb.CombatInput
		})
		frame.input = roompb.CombatInput{
			BossId: in.BossId, MaxHp: in.MaxHp, CurrentHp: in.CurrentHp, Target: in.Target,
			ComboCount: in.ComboCount, ClickCount: in.ClickCount, Critical: in.Critical,
			Stats: in.Stats, Rules: in.Rules, State: in.State, NowMs: in.NowMs, Seed: in.Seed,
			BleedTick: in.BleedTick, CriticalRate: in.CriticalRate, RollCritical: in.RollCritical,
		}
		in, wire = &frame.input, &frame.command
	} else {
		wire = new(roompb.Command)
	}
	*wire = roompb.Command{
		Owner: owner, CommandId: cmd.CommandId, SessionId: cmd.SessionId, PreviousSeq: cmd.PreviousSeq,
		DeadlineMs: deadline, Input: in, Restore: cmd.Restore, LastClickMs: cmd.LastClickMs, LastCombo: cmd.LastCombo,
	}
	return wire
}

func (m *Manager) start(ctx context.Context, r *room) error {
	id := r.owner.RoomId
	dir := filepath.Join(m.root, id)
	socket := filepath.Join(dir, "worker.sock")
	if m.runner != nil {
		if _, err := roompb.NewRunnerClient(m.runner).Start(ctx, r.owner, grpc.WaitForReady(true)); err != nil {
			return err
		}
	} else {
		if err := os.MkdirAll(dir, 0700); err != nil {
			return err
		}
		// 本机模式使用管理器私有目录，进程异常退出时只回收该房间自己的套接字。
		for _, path := range []string{socket, filepath.Join(dir, "battle.sock")} {
			if st, err := os.Lstat(path); errors.Is(err, os.ErrNotExist) {
				continue
			} else if err != nil || st.Mode()&os.ModeSocket == 0 {
				return errors.New("本机房间套接字路径被占用")
			}
			if live, err := net.DialTimeout("unix", path, 200*time.Millisecond); err == nil {
				_ = live.Close()
				return errors.New("本机房间套接字正在使用")
			} else if !errors.Is(err, syscall.ECONNREFUSED) {
				return err
			}
			if err := os.Remove(path); err != nil {
				return err
			}
		}
		cmd := exec.Command(m.worker, socket, id, strconv.FormatUint(r.owner.Epoch, 10), r.owner.InstanceId)
		cmd.Env = []string{"LANG=C"}
		cmd.Stderr = os.Stderr
		if err := cmd.Start(); err != nil {
			return err
		}
		done := make(chan struct{})
		r.process, r.done = cmd.Process, done
		go func() { _ = cmd.Wait(); close(done) }()
	}
	var err error
	r.conn, err = dial(socket)
	return err
}

func (r *room) streamError(err error) error {
	// 连接已断时立即关闭入场。单条命令无效或调用方取消只需重建流。
	if errors.Is(err, io.EOF) || status.Code(err) == codes.Unavailable {
		r.until.Store(0)
	}
	r.resetStream()
	return errors.Join(ErrUnavailable, err)
}

// Execute 每房仅保留一条双向流。下一条命令携带的已提交序号是对上次结果的确认。
// 若 Redis 提交失败、换场或断流，首条命令以权威快照重建，无需推测上次结果。
func (m *Manager) Execute(ctx context.Context, id string, cmd *roompb.Command) (*roompb.Result, error) {
	v, ok := m.rooms.Load(id)
	if !ok || cmd.GetInput() == nil || len(cmd.Input.Parts) == 0 || len(cmd.Input.Parts) > 25 {
		return nil, ErrUnavailable
	}
	r := v.(*room)
	r.mu.Lock()
	defer r.mu.Unlock()
	if !m.Ready(ctx, id) || r.conn == nil {
		return nil, ErrUnavailable
	}
	if r.stream != nil && (cmd.PreviousSeq != r.last || cmd.Input.BossId != r.boss) {
		r.resetStream()
	}
	continuation, _ := r.stream.(*snapshotStream)
	compact := continuation != nil && continuation.matches(cmd)
	if !compact {
		for _, p := range cmd.Input.Parts {
			if p == nil {
				return nil, ErrUnavailable
			}
		}
	}
	cmd.Restore = r.stream == nil
	deadline := time.Now().Add(time.Second)
	if d, ok := ctx.Deadline(); ok && d.Before(deadline) {
		deadline = d
	}
	if r.stream == nil {
		streamCtx, cancel := context.WithCancel(context.Background())
		stream, err := roompb.NewRoomClient(r.conn).Play(streamCtx)
		if err != nil {
			cancel()
			return nil, r.streamError(err)
		}
		continuation = &snapshotStream{Room_PlayClient: stream}
		r.stream, r.cancel = continuation, cancel
	}
	// 不能把请求的 context 直接用作共享流的生命周期。
	timeout := time.AfterFunc(time.Until(deadline), r.cancel)
	stop := context.AfterFunc(ctx, r.cancel)
	defer func() { timeout.Stop(); stop() }()
	err := r.stream.Send(transportCommand(cmd, r.owner, deadline.UnixMilli(), compact))
	var res *roompb.Result
	if err == nil {
		res, err = r.stream.Recv()
	}
	if err != nil {
		return nil, r.streamError(err)
	}
	expected := cmd.PreviousSeq
	if res.GetOutput().GetChanged() {
		expected++
	}
	if !proto.Equal(res.GetOwner(), r.owner) || res.GetCommandId() != cmd.CommandId || res.GetOutput() == nil || res.Seq != expected ||
		continuation != nil && !continuation.remember(cmd, res.Output, compact) {
		r.resetStream()
		return nil, errors.New("房间响应的归属、命令或序号不匹配")
	}
	r.last, r.boss = res.Seq, cmd.Input.BossId
	return res, nil
}
