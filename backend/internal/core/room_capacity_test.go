package core

import (
	"context"
	"encoding/json"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"runtime"
	"slices"
	"strconv"
	"strings"
	"syscall"
	"testing"
	"time"

	"long/internal/roomcontrol"
	"long/internal/roomrunner"
)

var (
	capacityRoot      = regexp.MustCompile("^/run/long-check-[a-z0-9]+$")
	capacityContainer = regexp.MustCompile("^[a-f0-9]{64}$")
	capacityInstance  = regexp.MustCompile("^[a-f0-9]{32}$")
)

const capacityVictim = "5"

// TestRoomCapacity 仅限 Linux 上的专用 Redis 和空执行器，执行器上限至少为 9。
// LONG_ROOM_BENCH_REDIS 和 LONG_ROOM_BENCH_RUNNER 均需显式提供。
// 仅 root 在独立目录创建 0600 的 allow-test-kill 文件，内容为目录基本名，才启用故障演练。
// 文件在唯一一次操作前消费。每次针对从本次 Redis 随机命名空间核验过的完整容器 ID。
func TestRoomCapacity(t *testing.T) {
	root := os.Getenv("LONG_ROOM_BENCH_RUNNER")
	if runtime.GOOS != "linux" || os.Geteuid() != 0 || !capacityRoot.MatchString(root) || os.Getenv("LONG_ROOM_BENCH_REDIS") == "" {
		t.Skip("需要 Linux root、隔离 Redis 和 /run/long-check- 专用执行器")
	}
	permit, runnerSocket := capacityPermission(t, root)
	db, _ := roomLoadDB(t)
	ctx := t.Context()
	checkEmpty := func(ctx context.Context) error {
		ids, err := capacityDocker(ctx, "ps", "-aq", "--filter", "label=long.runner="+filepath.Base(root))
		if err != nil {
			return err
		}
		if strings.TrimSpace(string(ids)) != "" {
			return fmt.Errorf("隔离执行器仍有房间容器")
		}
		return nil
	}
	if err := checkEmpty(ctx); err != nil {
		t.Skip(err)
	}
	t.Cleanup(func() {
		stop, done := context.WithTimeout(context.Background(), 10*time.Second)
		defer done()
		if err := checkEmpty(stop); err != nil {
			t.Error(err)
		}
	})
	store, bossIDs := prepareRoomLoad(t, db, 9)
	ids := store.configuredRoomIDs()
	clients := make([]*directLoadSocket, len(ids))
	mem := capacityKiB("/proc/meminfo", "MemAvailable:")
	began := time.Now()
	m, sockets := startDirectLoadManager(t, store)
	t.Logf("rooms=%d open_total_ms=%.2f mem_available_before_KiB=%d", len(ids), float64(time.Since(began))/1e6, mem)
	runDirectLoadSync(t, store)
	connect := func(i int, seq int64) {
		t.Helper()
		id := ids[i]
		nick := "玩家" + id
		ticket, err := store.IssueBattleTicket(ctx, nick, nick)
		requireRoomOK(t, err)
		socket, view, err := dialDirectLoad(ctx, sockets, ticket)
		requireRoomOK(t, err)
		clients[i] = socket
		t.Cleanup(func() { _ = socket.Close() })
		if view.GetBossStatic().GetId() != bossIDs[i] || view.AcceptedSeq != seq || view.CommittedSeq != seq || view.GetBossRuntime().GetCurrentHp() != loadHP*5-seq*loadDamage || view.GetUserStats().GetClickCount() != seq {
			t.Fatalf("房间 %s 快照、提交位置或玩家点击不一致", id)
		}
	}
	click := func(i int, round int64) {
		t.Helper()
		got, err := clients[i].click(testBattleCommand(), 1)
		requireRoomOK(t, err)
		if got.GetAcceptedSeq() != round || got.Delta != 1 || got.BossDamage != loadDamage || got.ClickCount != round || got.MyBossDamage != round*loadDamage {
			t.Fatalf("房间 %s 第 %d 次攻击的进度或贡献异常", ids[i], round)
		}
	}
	for i, id := range ids {
		joined, err := store.SwitchPlayerRoom(ctx, "玩家"+id, id)
		if err != nil || joined.Session == nil || joined.CurrentRoomID != id {
			t.Fatalf("房间 %s 入场失败 %v", id, err)
		}
		connect(i, 0)
		click(i, 1)
	}
	for _, client := range clients {
		requireRoomOK(t, client.awaitCommit(1, loadDamage))
	}
	before := capacitySnapshot(t, root, store, m, "ready")
	victim := before[capacityVictim]
	current := capacityInspect(t, root, store, m, capacityVictim)
	if current.ID != victim.ID || current.State.Pid != victim.State.Pid || !capacityContainer.MatchString(current.ID) {
		t.Skip("目标容器已变化，取消故障注入")
	}
	fresh, sock := capacityPermission(t, root)
	if !os.SameFile(permit, fresh) || !os.SameFile(runnerSocket, sock) {
		t.Skip("授权文件或执行器已变化")
	}
	if err := os.Remove(filepath.Join(root, "allow-test-kill")); err != nil {
		t.Skip("无法消费一次性授权", err)
	}
	victimIndex := slices.Index(ids, capacityVictim)
	click(victimIndex, 2)
	// 故障注入必须处于未提交区间。这个额外受理不应进入新进程的确认前缀。
	if seq := db.HGet(ctx, store.roomControlKey(capacityVictim), "seq").Val(); seq != "1" {
		t.Fatal("未能制造未同步窗口")
	}
	began = time.Now()
	if _, err := capacityDocker(ctx, "kill", "--signal", "KILL", current.ID); err != nil {
		t.Fatal(err)
	}
	stopped := time.Now()
	for i, id := range ids {
		if id != capacityVictim {
			click(i, 2)
		}
	}
	unaffected := time.Since(stopped)
	// 不调用 OpenRoom，等待后台巡检自行发现故障并替换实例。
	epoch, _ := strconv.ParseUint(victim.Config.Labels["long.epoch"], 10, 64)
	deadline, cancel := context.WithTimeout(ctx, 30*time.Second)
	defer cancel()
	tick := time.NewTicker(10 * time.Millisecond)
	defer tick.Stop()
	for m.RoomEpoch(ctx, capacityVictim) <= epoch || !m.Ready(ctx, capacityVictim) {
		select {
		case <-deadline.Done():
			t.Fatal("房间自动恢复超时")
		case <-tick.C:
		}
	}
	connect(victimIndex, 1)
	click(victimIndex, 2)
	t.Logf("victim=%s kill_to_hit_ms=%.2f exited_to_hit_ms=%.2f other_8_hits_ms=%.2f", capacityVictim, float64(time.Since(began))/1e6, float64(time.Since(stopped))/1e6, float64(unaffected)/1e6)
	after := capacitySnapshot(t, root, store, m, "recovered")
	for _, id := range ids {
		a, b := before[id], after[id]
		if id == capacityVictim {
			if a.ID == b.ID || a.Config.Labels["long.instance"] == b.Config.Labels["long.instance"] || m.RoomEpoch(ctx, id) != epoch+1 {
				t.Fatalf("目标房间 %s 没有按预期更新实例和代次", id)
			}
		} else if a.ID != b.ID || a.State.Pid != b.State.Pid {
			t.Fatalf("故障波及房间 %s", id)
		}
	}
	for i, c := range clients {
		requireRoomOK(t, c.awaitCommit(2, 2*loadDamage))
		if seq := db.HGet(ctx, store.roomControlKey(ids[i]), "seq").Val(); seq != "2" {
			t.Fatalf("房间 %s 最终序号 %s", ids[i], seq)
		}
	}
}

func capacityPermission(t *testing.T, root string) (os.FileInfo, os.FileInfo) {
	t.Helper()
	if !capacityRoot.MatchString(root) || filepath.Clean(root) != root {
		t.Skip("拒绝非测试目录")
	}
	st, err := os.Lstat(root)
	if err != nil || !st.IsDir() || st.Mode().Perm()&0o022 != 0 || st.Sys().(*syscall.Stat_t).Uid != 0 {
		t.Skip("目录应由 root 拥有且仅所有者可写")
	}
	sock, err := os.Lstat(filepath.Join(root, "runner.sock"))
	if err != nil || sock.Mode()&os.ModeSocket == 0 || sock.Mode().Perm() != 0o600 || sock.Sys().(*syscall.Stat_t).Uid != roomrunner.UID {
		t.Skip("执行器套接字身份不符")
	}
	path := filepath.Join(root, "allow-test-kill")
	permit, err := os.Lstat(path)
	if err != nil || permit.Mode() != 0o600 || permit.Sys().(*syscall.Stat_t).Uid != 0 || permit.Sys().(*syscall.Stat_t).Nlink != 1 || permit.Size() > 64 {
		t.Skip("未提供独占且权限为 0600 的 root 一次性授权")
	}
	content, err := os.ReadFile(path)
	if err != nil || strings.TrimSuffix(string(content), "\n") != filepath.Base(root) {
		t.Skip("一次性授权内容不匹配")
	}
	return permit, sock
}

func capacityDocker(ctx context.Context, args ...string) ([]byte, error) {
	ctx, cancel := context.WithTimeout(ctx, 8*time.Second)
	defer cancel()
	// 使用固定的本地传输，避免继承外部 Docker 上下文。
	cmd := exec.CommandContext(ctx, "docker", append([]string{"--host", "unix:///var/run/docker.sock"}, args...)...)
	cmd.Env = []string{"PATH=/usr/local/bin:/usr/bin:/bin", "LANG=C"}
	return cmd.Output()
}

type capacityWorker struct {
	ID    string
	Name  string
	State struct {
		Running bool
		Pid     int
	}
	Config struct {
		Labels map[string]string
		User   string
	}
	Mounts []struct{ Type, Source, Destination string }
}

func (w capacityWorker) matches(root, room, epoch, instance string) bool {
	generation, err := strconv.ParseUint(epoch, 10, 64)
	if err != nil || generation == 0 || strconv.FormatUint(generation, 10) != epoch ||
		!capacityRoot.MatchString(root) || len(room) != 1 || room[0] < '1' || room[0] > '9' ||
		!capacityContainer.MatchString(w.ID) || !capacityInstance.MatchString(instance) ||
		w.Name != "/"+filepath.Base(root)+"-"+room || w.State.Pid <= 1 || !w.State.Running ||
		w.Config.User != "65532:65532" || w.Config.Labels["long.runner"] != filepath.Base(root) ||
		w.Config.Labels["long.epoch"] != epoch || w.Config.Labels["long.instance"] != instance || len(w.Mounts) != 2 {
		return false
	}
	var control, battle bool
	for _, mount := range w.Mounts {
		if mount.Type != "bind" {
			return false
		}
		switch mount.Destination {
		case "/room":
			control = mount.Source == filepath.Join(root, room)
		case "/battle":
			battle = mount.Source == filepath.Join(root, "battle", room)
		}
	}
	return control && battle
}

func TestCapacityWorkerRejectsForeignContainers(t *testing.T) {
	const root = "/run/long-check-x29"
	instance := strings.Repeat("a", 32)
	raw := fmt.Sprintf(`[{"Id":%q,"Name":"/long-check-x29-5","State":{"Pid":799,"Running":true},"Config":{"User":"65532:65532","Labels":{"long.runner":"long-check-x29","long.epoch":"7","long.instance":%q}},"Mounts":[{"Type":"bind","Source":"/run/long-check-x29/5","Destination":"/room"},{"Type":"bind","Source":"/run/long-check-x29/battle/5","Destination":"/battle"}]}]`, strings.Repeat("b", 64), instance)
	var list []capacityWorker
	if err := json.Unmarshal([]byte(raw), &list); err != nil || len(list) != 1 || !list[0].matches(root, "5", "7", instance) {
		t.Fatalf("有效部署校验失败 %v", err)
	}
	w := list[0]
	if w.matches("/run/long-rooms", "5", "7", instance) || w.matches(root, "1", "7", instance) ||
		w.matches(root, "5", "6", instance) || w.matches(root, "5", "7", strings.Repeat("e", 32)) {
		t.Fatal("错误部署、房间、代次或实例未被拒绝")
	}
	for i, change := range []func(*capacityWorker){
		func(w *capacityWorker) { w.ID = w.ID[:12] },
		func(w *capacityWorker) { w.Name = "/long-rooms-5" },
		func(w *capacityWorker) { w.Config.User = "0:0" },
		func(w *capacityWorker) { w.Config.Labels["long.runner"] = "long-rooms" },
		func(w *capacityWorker) { w.State.Running = false },
		func(w *capacityWorker) { w.Mounts[0].Source = "/run/long-rooms/5" },
		func(w *capacityWorker) { w.Mounts[0].Destination = "/var/run" },
		func(w *capacityWorker) { w.Mounts[1].Source = "/run/long-rooms/battle/5" },
		func(w *capacityWorker) { w.Mounts = nil },
	} {
		var input []capacityWorker
		if err := json.Unmarshal([]byte(raw), &input); err != nil {
			t.Fatal(err)
		}
		change(&input[0])
		if input[0].matches(root, "5", "7", instance) {
			t.Fatalf("身份检查遗漏异常样本 %d", i)
		}
	}
}

func capacityInspect(t *testing.T, root string, s *Store, m *roomcontrol.Manager, id string) capacityWorker {
	t.Helper()
	ctx := t.Context()
	dir := filepath.Join(root, id)
	st, err := os.Lstat(dir)
	if err != nil || !st.IsDir() || st.Mode().Perm() != 0o700 || st.Sys().(*syscall.Stat_t).Uid != roomrunner.UID {
		t.Skipf("房间 %s 套接字目录不匹配", id)
	}
	sock, err := os.Lstat(filepath.Join(dir, "worker.sock"))
	if err != nil || sock.Mode()&os.ModeSocket == 0 || sock.Mode().Perm() != 0o600 || sock.Sys().(*syscall.Stat_t).Uid != roomrunner.UID {
		t.Skipf("房间 %s 套接字身份不匹配", id)
	}
	raw, err := capacityDocker(ctx, "inspect", "--type", "container", filepath.Base(root)+"-"+id)
	if err != nil {
		t.Skipf("房间 %s 不可核验 %v", id, err)
	}
	var list []capacityWorker
	if err = json.Unmarshal(raw, &list); err != nil || len(list) != 1 {
		t.Skip("无法核验容器元数据")
	}
	fields, err := s.client.HGetAll(ctx, s.roomControlKey(id)).Result()
	epoch := m.RoomEpoch(ctx, id)
	if err != nil || epoch == 0 || !m.Ready(ctx, id) || fields["desired"] != "1" ||
		fields["state"] != "open" || strconv.FormatUint(epoch, 10) != fields["epoch"] ||
		!list[0].matches(root, id, fields["epoch"], fields["instance"]) {
		t.Skipf("房间 %s 的容器、挂载或租约不匹配", id)
	}
	return list[0]
}

func capacityKiB(path, key string) int64 {
	raw, err := os.ReadFile(path)
	if err != nil {
		return -1
	}
	for line := range strings.SplitSeq(string(raw), "\n") {
		if values := strings.Fields(line); len(values) == 3 && values[0] == key && values[2] == "kB" {
			if n, err := strconv.ParseInt(values[1], 10, 64); err == nil {
				return n
			}
		}
	}
	return -1
}

func capacitySnapshot(t *testing.T, root string, s *Store, m *roomcontrol.Manager, stage string) map[string]capacityWorker {
	t.Helper()
	views := make(map[string]capacityWorker)
	var totalRSS, totalPSS, totalCPU, totalRuntime int64
	for _, id := range s.configuredRoomIDs() {
		w := capacityInspect(t, root, s, m, id)
		views[id] = w
		dir := "/proc/" + strconv.Itoa(w.State.Pid)
		rss := capacityKiB(dir+"/status", "VmRSS:")
		pss := capacityKiB(dir+"/smaps_rollup", "Pss:")
		// 进程名可能带空格，从 comm 的右括号后取 /proc/PID/stat 字段 14 和 15。
		raw, err := os.ReadFile(dir + "/stat")
		pos := strings.LastIndex(string(raw), ") ")
		if err != nil || pos < 1 || rss < 0 {
			t.Fatalf("无法读取房间 %s 指标 %v", id, err)
		}
		stat := strings.Fields(string(raw[pos+2:]))
		if len(stat) < 13 {
			t.Fatal("进程统计格式无效")
		}
		user, e1 := strconv.ParseInt(stat[11], 10, 64)
		system, e2 := strconv.ParseInt(stat[12], 10, 64)
		if e1 != nil || e2 != nil {
			t.Fatal("CPU 计数格式无效")
		}
		totalRSS += rss
		if pss < 0 || totalPSS < 0 {
			totalPSS = -1
		} else {
			totalPSS += pss
		}
		totalCPU += user + system
		// 单线程 Worker 的 CPU 用时经常不足一个 tick，额外读取调度器纳秒计数。不可用时记 -1。
		runtimeUS := int64(-1)
		if line, err := os.ReadFile(dir + "/schedstat"); err == nil {
			if first, _, ok := strings.Cut(string(line), " "); ok {
				if ns, err := strconv.ParseInt(first, 10, 64); err == nil {
					runtimeUS = ns / 1000
				}
			}
		}
		if runtimeUS < 0 || totalRuntime < 0 {
			totalRuntime = -1
		} else {
			totalRuntime += runtimeUS
		}
		t.Logf("stage=%s room=%s epoch=%s pid=%d rss_KiB=%d pss_KiB=%d cpu_ticks=%d cpu_us=%d", stage, id, w.Config.Labels["long.epoch"], w.State.Pid, rss, pss, user+system, runtimeUS)
	}
	t.Logf("stage=%s rooms=%d rss_total_KiB=%d pss_total_KiB=%d cpu_total_ticks=%d cpu_total_us=%d mem_available_KiB=%d", stage, len(views), totalRSS, totalPSS, totalCPU, totalRuntime, capacityKiB("/proc/meminfo", "MemAvailable:"))
	return views
}
