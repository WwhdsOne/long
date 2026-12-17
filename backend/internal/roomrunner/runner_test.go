package roomrunner

import (
	"context"
	"fmt"
	"os"
	"path/filepath"
	"reflect"
	"strings"
	"testing"

	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/status"
	"long/internal/roompb"
)

func TestRunOnlyRegisteredRoom(t *testing.T) {
	r, err := New("/run/long-rooms", "sha256:"+strings.Repeat("a", 64), 2)
	if err != nil {
		t.Fatal(err)
	}
	ctx := context.Background()
	o := &roompb.Owner{RoomId: "2", Epoch: 3, InstanceId: strings.Repeat("a", 32)}
	var commands [][]string
	var rows string
	free := 800 * 1024
	r.available = func() (int, error) { return free, nil }
	r.prepare = func(p string) error {
		if p != "/run/long-rooms/2" && p != "/run/long-rooms/battle/2" {
			return fmt.Errorf("路径错误 %s", p)
		}
		return nil
	}
	r.docker = func(ctx context.Context, args ...string) (string, error) {
		if args[0] == "ps" {
			return rows, nil
		}
		commands = append(commands, args)
		return "", nil
	}
	for _, invalid := range []string{"", "0", "01", "../2", "-1", " 2", "a", "4294967296"} {
		o.RoomId = invalid
		if _, err = r.Start(ctx, o); status.Code(err) != codes.InvalidArgument {
			t.Fatalf("接收了 %q", invalid)
		}
	}
	o.RoomId = "2"
	free = 300 * 1024
	if _, err = r.Start(ctx, o); status.Code(err) != codes.ResourceExhausted {
		t.Fatal("未保留最低内存")
	}
	free = 800 * 1024
	rows = "a long-rooms-1 running 1 abc\nb long-rooms-3 running 1 abc"
	if _, err = r.Start(ctx, o); status.Code(err) != codes.ResourceExhausted {
		t.Fatal("超过同时开房限制")
	}
	rows = ""
	if _, err = r.Start(ctx, o); err != nil || len(commands) != 1 {
		t.Fatalf("%v %v", commands, err)
	}
	args := strings.Join(commands[0], " ")
	for _, want := range []string{"--network none", "--read-only", "--cap-drop ALL", "--memory 64m", "--user 65532:65532", "src=/run/long-rooms/2,dst=/room", "src=/run/long-rooms/battle/2,dst=/battle", "LONG_BATTLE_SOCKET=/battle/battle.sock", r.image + " /room/worker.sock 2 3 " + o.InstanceId} {
		if !strings.Contains(args, want) {
			t.Error("缺少", want)
		}
	}
	rows = "abc long-rooms-2 running 3 " + o.InstanceId
	if _, err = r.Start(ctx, o); err != nil || len(commands) != 1 {
		t.Fatal("同代重放重新拉起了容器")
	}
	o.Epoch = 2
	if _, err = r.Stop(ctx, o); status.Code(err) != codes.FailedPrecondition || len(commands) != 1 {
		t.Fatal("允许旧实例关闭新容器")
	}
	o.Epoch = 3
	if _, err = r.Stop(ctx, o); err != nil || len(commands) != 2 || !reflect.DeepEqual(commands[1], []string{"rm", "-f", "abc"}) {
		t.Fatalf("未按容器 ID 关闭 %v", commands)
	}
}

func TestRejectUnsafeRootAndImage(t *testing.T) {
	for _, root := range []string{"/", "/run", "/run/foo", "/run/long-rooms/../var", "/run/long-a/../long-b"} {
		if _, err := New(root, "sha256:"+strings.Repeat("b", 64), 1); err == nil {
			t.Fatal("允许不安全路径", root)
		}
	}
	if _, err := New("/run/long-rooms", "long-room:latest", 2); err == nil {
		t.Fatal("允许浮动版本")
	}
	dir := t.TempDir()
	link := filepath.Join(dir, "link")
	if err := os.Symlink(dir, link); err != nil {
		t.Fatal(err)
	}
	if err := prepareRoom(link); err == nil {
		t.Fatal("允许符号链接")
	}
}
