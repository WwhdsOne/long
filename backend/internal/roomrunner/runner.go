// Package roomrunner 是唯一可以访问宿主机 Docker 的进程。
package roomrunner

import (
	"context"
	"errors"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"strconv"
	"strings"
	"sync"
	"time"

	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/status"
	"google.golang.org/protobuf/types/known/emptypb"
	"long/internal/roompb"
)

const UID = 65532

var (
	imagePattern  = regexp.MustCompile("^sha256:[0-9a-f]{64}$")
	identifier    = regexp.MustCompile("^[0-9a-f]{32}$")
	prefixPattern = regexp.MustCompile("^long-[a-z0-9-]{1,30}$")
)

type Runner struct {
	roompb.UnimplementedRunnerServer
	mu                  sync.Mutex
	root, prefix, image string
	limit               int
	docker              func(context.Context, ...string) (string, error)
	available           func() (int, error)
	prepare             func(string) error
}

func New(root, image string, limit int) (*Runner, error) {
	// 只允许发布进程在 /run 下创建独立目录，房间不能指定宿主机路径。
	if filepath.Clean(root) != root || filepath.Dir(root) != "/run" || !prefixPattern.MatchString(filepath.Base(root)) ||
		!imagePattern.MatchString(image) || limit < 1 || limit > 32 {
		return nil, errors.New("无效的房间运行目录、镜像摘要或容量")
	}
	return &Runner{root: root, prefix: filepath.Base(root), image: image, limit: limit,
		docker: dockerCLI, available: availableMemory, prepare: prepareRoom}, nil
}

func dockerCLI(ctx context.Context, args ...string) (string, error) {
	out, err := exec.CommandContext(ctx, "docker", args...).Output()
	if err != nil {
		return "", fmt.Errorf("执行 Docker %s 失败: %w", args[0], err)
	}
	return strings.TrimSpace(string(out)), nil
}

func availableMemory() (int, error) {
	b, err := os.ReadFile("/proc/meminfo")
	if err != nil {
		return 0, err
	}
	for line := range strings.SplitSeq(string(b), "\n") {
		if fields := strings.Fields(line); len(fields) == 3 && fields[0] == "MemAvailable:" && fields[2] == "kB" {
			return strconv.Atoi(fields[1])
		}
	}
	return 0, errors.New("无法读取可用内存")
}

func prepareRoom(path string) error {
	if err := os.Mkdir(path, 0700); err != nil && !errors.Is(err, os.ErrExist) {
		return err
	}
	if s, err := os.Lstat(path); err != nil || !s.IsDir() {
		return errors.New("房间运行目录无效")
	}
	if err := os.Chown(path, UID, UID); err != nil {
		return err
	}
	for _, name := range []string{"worker.sock", "battle.sock"} {
		sock := filepath.Join(path, name)
		info, err := os.Lstat(sock)
		if errors.Is(err, os.ErrNotExist) {
			continue
		}
		if err != nil || info.Mode()&os.ModeSocket == 0 {
			return errors.New("房间套接字路径被占用")
		}
		if err := os.Remove(sock); err != nil {
			return err
		}
	}
	return nil
}

func validate(o *roompb.Owner) error {
	id, err := strconv.ParseUint(o.GetRoomId(), 10, 32)
	if err != nil || id == 0 || strconv.FormatUint(id, 10) != o.GetRoomId() || o.GetEpoch() == 0 || !identifier.MatchString(o.GetInstanceId()) {
		return status.Error(codes.InvalidArgument, "房间身份无效")
	}
	return nil
}

func (r *Runner) Start(ctx context.Context, o *roompb.Owner) (*emptypb.Empty, error) {
	return &emptypb.Empty{}, r.reconcile(ctx, o, true)
}

func (r *Runner) Stop(ctx context.Context, o *roompb.Owner) (*emptypb.Empty, error) {
	return &emptypb.Empty{}, r.reconcile(ctx, o, false)
}

func (r *Runner) reconcile(ctx context.Context, o *roompb.Owner, start bool) error {
	if err := validate(o); err != nil {
		return err
	}
	r.mu.Lock()
	defer r.mu.Unlock()
	ctx, cancel := context.WithTimeout(ctx, 30*time.Second)
	defer cancel()

	name := r.prefix + "-" + o.RoomId
	filter := "long.runner=" + r.prefix
	rows, err := r.docker(ctx, "ps", "-a", "--no-trunc", "--filter", "label="+filter, "--format",
		"{{.ID}} {{.Names}} {{.State}} {{.Label \"long.epoch\"}} {{.Label \"long.instance\"}}")
	if err != nil {
		return err
	}
	count := 0
	for row := range strings.SplitSeq(rows, "\n") {
		fields := strings.Fields(row)
		if len(fields) == 0 {
			continue
		}
		if len(fields) != 5 {
			return errors.New("房间容器元数据不完整")
		}
		if fields[1] != name {
			if fields[2] != "exited" && fields[2] != "dead" {
				count++
			}
			continue
		}
		epoch, e := strconv.ParseUint(fields[3], 10, 64)
		if e != nil || epoch > o.Epoch || epoch == o.Epoch && o.InstanceId != fields[4] {
			return status.Error(codes.FailedPrecondition, "拒绝过期的房间操作")
		}
		if epoch == o.Epoch && fields[2] == "running" && start {
			return nil
		}
		// 只对带本部署标签的精确容器 ID 操作，重名的其他业务容器由 Docker 拒绝。
		if _, err = r.docker(ctx, "rm", "-f", fields[0]); err != nil {
			return err
		}
	}
	if !start {
		return nil
	}
	free, err := r.available()
	if err != nil {
		return err
	}
	if count >= r.limit || free < (250+64)*1024 {
		return status.Error(codes.ResourceExhausted, "房间容量或主机可用内存不足")
	}
	dir := filepath.Join(r.root, o.RoomId)
	if err = r.prepare(dir); err != nil {
		return err
	}
	battleDir := filepath.Join(r.root, "battle", o.RoomId)
	if err = r.prepare(battleDir); err != nil {
		return err
	}
	epoch := strconv.FormatUint(o.Epoch, 10)
	_, err = r.docker(ctx, "run", "-d", "--name", name, "--pull=never",
		"--label", filter, "--label", "long.epoch="+epoch, "--label", "long.instance="+o.InstanceId,
		"--network", "none", "--read-only", "--cap-drop", "ALL", "--security-opt", "no-new-privileges",
		"--memory", "64m", "--memory-swap", "64m", "--pids-limit", "32", "--user", "65532:65532",
		"--log-opt", "max-size=1m", "--log-opt", "max-file=2",
		"--mount", "type=bind,src="+dir+",dst=/room",
		"--mount", "type=bind,src="+battleDir+",dst=/battle", "--env", "LONG_BATTLE_SOCKET=/battle/battle.sock", r.image,
		"/room/worker.sock", o.RoomId, epoch, o.InstanceId)
	return err
}
