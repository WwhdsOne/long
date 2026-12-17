package roomcontrol

import (
	"context"
	"errors"
	"os"
	"os/exec"
	"path/filepath"
	"strconv"
	"time"

	"google.golang.org/grpc"
	"google.golang.org/protobuf/proto"
	"long/internal/roompb"
)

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
		if err := os.Remove(socket); err != nil && !errors.Is(err, os.ErrNotExist) {
			return err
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

// Execute 每房仅保留一条双向流。下一条命令携带的已提交序号是对上次结果的确认。
// 若 Redis 提交失败、换场或断流，首条命令以权威快照重建，无需推测上次结果。
func (m *Manager) Execute(ctx context.Context, id string, cmd *roompb.Command) (*roompb.Result, error) {
	v, ok := m.rooms.Load(id)
	if !ok || cmd.GetInput() == nil {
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
	cmd.Owner = r.owner
	cmd.Restore = r.stream == nil
	deadline := time.Now().Add(time.Second)
	if d, ok := ctx.Deadline(); ok && d.Before(deadline) {
		deadline = d
	}
	cmd.DeadlineMs = deadline.UnixMilli()
	if r.stream == nil {
		streamCtx, cancel := context.WithCancel(context.Background())
		stream, err := roompb.NewRoomClient(r.conn).Play(streamCtx)
		if err != nil {
			cancel()
			return nil, errors.Join(ErrUnavailable, err)
		}
		r.stream, r.cancel = stream, cancel
	}
	// 不能把请求的 context 直接用作共享流的生命周期。
	timeout := time.AfterFunc(time.Until(deadline), r.cancel)
	stop := context.AfterFunc(ctx, r.cancel)
	defer func() { timeout.Stop(); stop() }()
	err := r.stream.Send(cmd)
	var res *roompb.Result
	if err == nil {
		res, err = r.stream.Recv()
	}
	if err != nil {
		r.resetStream()
		return nil, errors.Join(ErrUnavailable, err)
	}
	expected := cmd.PreviousSeq
	if res.GetOutput().GetChanged() {
		expected++
	}
	if !proto.Equal(res.GetOwner(), r.owner) || res.GetCommandId() != cmd.CommandId || res.GetOutput() == nil || res.Seq != expected {
		r.resetStream()
		return nil, errors.New("房间响应的归属、命令或序号不匹配")
	}
	r.last, r.boss = res.Seq, cmd.Input.BossId
	return res, nil
}
