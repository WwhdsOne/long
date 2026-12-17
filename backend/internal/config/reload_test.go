package config

import (
	"context"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"reflect"
	"slices"
	"strings"
	"testing"
	"time"
)

const sampleRuntimeYAML = `
port: 2333
redis: {host: localhost, port: 6379, password: "example-hidden"}
redis_prefix: "test:"
anti_script:
  score_window_seconds: 86400
  ban_threshold_8h: 6
  ban_threshold_24h: 10
  ban_threshold_72h: 14
  points: {click_rate_limit_hit: 2, login_turnstile_invalid: 3}
  click_rate_limit:
    rules: [{limit: 30, window_ms: 2000}]
    nickname_whitelist: ["example-hidden"]
admin: {username: "test", password: "example-hidden", session_secret: "test-only"}
player_auth: {jwt_secret: "example-hidden", jwt_ttl_seconds: 3600}
log: {level: info}
realtime: {debounce_ms: 50}
`

func placeConfig(t *testing.T, path, content string) {
	t.Helper()
	staging := filepath.Join(filepath.Dir(path), "next.yaml")
	if err := os.WriteFile(staging, []byte(content), 0600); err != nil {
		t.Fatal(err)
	}
	if err := os.Rename(staging, path); err != nil {
		t.Fatal(err)
	}
}

func TestLocalConfigStrictAndSourcePriority(t *testing.T) {
	file := filepath.Join(t.TempDir(), "config.yaml")
	t.Setenv("LONG_CONFIG_FILE", file)
	t.Setenv("CONSUL_ADDR", "invalid")
	t.Setenv("CONSUL_CONFIG_KEY", "test")
	t.Setenv("LONG_REDIS_PASSWORD", "from-environment")
	if _, err := Load(); err == nil || !strings.Contains(err.Error(), "LONG_CONFIG_FILE") {
		t.Fatal("文件缺失时不允许切换到 Consul")
	}
	placeConfig(t, file, sampleRuntimeYAML)
	cfg, err := LoadTest()
	if err != nil {
		t.Fatal(err)
	}
	if cfg.Redis.Password != "from-environment" || cfg.Log.Level != "info" || cfg.Realtime.DebounceMs != 50 {
		t.Fatal("未读取本地配置与环境秘密")
	}
	standard, err := decodeConfig([]byte(sampleRuntimeYAML), false)
	if err != nil {
		t.Fatal(err)
	}
	if standard.Redis.Password != "example-hidden" {
		t.Fatal("Consul 配置受文件环境变量影响")
	}
	for _, yaml := range []string{
		sampleRuntimeYAML + "unknown_key: example-hidden\n",
		sampleRuntimeYAML + "---\nport: 1\n",
		strings.Replace(sampleRuntimeYAML, "2333", "example-hidden", 1),
		strings.Replace(sampleRuntimeYAML, "2333", "99999", 1),
		strings.Replace(sampleRuntimeYAML, "level: info", "level: example-hidden", 1),
		strings.Replace(sampleRuntimeYAML, "debounce_ms: 50", "debounce_ms: -1", 1),
		strings.Replace(sampleRuntimeYAML, "window_ms: 2000", "window_ms: 0", 1),
	} {
		placeConfig(t, file, yaml)
		if _, err = Load(); err == nil || strings.Contains(err.Error(), "example-hidden") {
			t.Fatal("校验遗漏或输出了敏感值")
		}
	}
}

func TestHotConfigFallbackAndRestartRequired(t *testing.T) {
	cfg, err := decodeConfig([]byte(sampleRuntimeYAML), true)
	if err != nil {
		t.Fatal(err)
	}
	applied := 0
	w := runtimeWatcher{current: cfg, source: "file", revision: 1, apply: func(Runtime) error {
		applied++
		if applied == 1 {
			return errors.New("example-hidden")
		}
		return nil
	}}
	hot := strings.Replace(sampleRuntimeYAML, "level: info", "level: debug", 1)
	cold := strings.Replace(hot, "2333", "2334", 1)
	w.reload([]byte(cold), nil)
	report := RuntimeStatus()
	if report.State != "restart_required" || !slices.Equal(report.Restart, []string{"port"}) || report.Active.Level != "info" || applied != 0 {
		t.Fatalf("冷字段混入后部分生效 %+v", report)
	}
	w.reload([]byte(hot), nil)
	report = RuntimeStatus()
	if report.State != "rejected" || applied != 1 || report.Active.Level != "info" {
		t.Fatal("应用失败却更换了生效值")
	}
	raw, err := json.Marshal(report)
	if err != nil || strings.Contains(string(raw), "example-hidden") || !strings.Contains(string(raw), `"windowMs":2000`) {
		t.Fatalf("状态未正确脱敏或单位错误 %v", err)
	}
	w.reload([]byte(hot), nil)
	w.reload([]byte(hot), nil)
	w.reload([]byte(hot+"\n"), nil)
	report = RuntimeStatus()
	if report.State != "active" || report.Active.Level != "debug" || applied != 2 || report.Revision != 2 {
		t.Fatalf("重试和去重异常 %+v", report)
	}
	report.Active.Rules[0].Limit = 0
	if RuntimeStatus().Active.Rules[0].Limit != 30 {
		t.Fatal("外部改写了运行快照")
	}
	w.reload([]byte(sampleRuntimeYAML), nil)
	if RuntimeStatus().Revision != 3 || RuntimeStatus().Active.Level != "info" {
		t.Fatal("旧配置回滚失败")
	}
}

func awaitReport(t *testing.T, notices <-chan ReloadReport, state string, revision uint64) ReloadReport {
	t.Helper()
	select {
	case report := <-notices:
		if report.State != state || report.Revision != revision {
			t.Fatalf("期望 %s 版本 %d，实际 %+v", state, revision, report)
		}
		return report
	case <-time.After(5 * time.Second):
		t.Fatalf("等待配置生效超时 %s", state)
	}
	return ReloadReport{}
}

func TestHotConfigAtomicReplacementAndRecovery(t *testing.T) {
	file := filepath.Join(t.TempDir(), "config.yaml")
	t.Setenv("LONG_CONFIG_FILE", file)
	placeConfig(t, file, sampleRuntimeYAML)
	cfg, err := Load()
	if err != nil {
		t.Fatal(err)
	}
	notices := make(chan ReloadReport, 16)
	ctx, cancel := context.WithCancel(t.Context())
	defer cancel()
	done := make(chan struct{})
	go func() {
		defer close(done)
		WatchRuntime(ctx, cfg, func(Runtime) error { return nil }, func(r ReloadReport) { notices <- r })
	}()
	awaitReport(t, notices, "active", 1)
	start := time.Now()
	one := strings.Replace(sampleRuntimeYAML, "level: info", "level: debug", 1)
	placeConfig(t, file, one)
	first := awaitReport(t, notices, "active", 2)
	if first.Active.Level != "debug" {
		t.Fatal("未应用日志等级")
	}
	t.Logf("第一次原子替换耗时 %s", time.Since(start))
	start = time.Now()
	two := strings.Replace(strings.Replace(one, "limit: 30", "limit: 5", 1), "debounce_ms: 50", "debounce_ms: 15", 1)
	placeConfig(t, file, two)
	second := awaitReport(t, notices, "active", 3)
	if second.Active.DebounceMs != 15 || second.Active.Rules[0].Limit != 5 {
		t.Fatal("未应用限流或广播窗口")
	}
	t.Logf("第二次原子替换耗时 %s", time.Since(start))
	placeConfig(t, file, "admin: [example-hidden")
	reject := awaitReport(t, notices, "rejected", 3)
	if !reflect.DeepEqual(second.Active, reject.Active) || strings.Contains(reject.Message, "example-hidden") {
		t.Fatal("非法 YAML 影响运行配置或泄露秘密")
	}
	if err = os.Remove(file); err != nil {
		t.Fatal(err)
	}
	awaitReport(t, notices, "rejected", 3)
	placeConfig(t, file, two)
	awaitReport(t, notices, "active", 3)
	cancel()
	select {
	case <-done:
	case <-time.After(2 * time.Second):
		t.Fatal("关闭服务后仍在监听")
	}
}

func TestHotConfigConsulIndexOnlyAndCancellation(t *testing.T) {
	t.Setenv("LONG_CONFIG_FILE", "")
	t.Setenv("CONSUL_CONFIG_KEY", "example")
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		index := r.URL.Query().Get("index")
		payload := sampleRuntimeYAML + "legacy_unused: true\n"
		switch index {
		case "":
			w.Header().Set("X-Consul-Index", "1")
		case "1":
			w.Header().Set("X-Consul-Index", "2")
		case "2":
			w.Header().Set("X-Consul-Index", "3")
			payload = strings.Replace(payload, "level: info", "level: warn", 1)
		default:
			<-r.Context().Done()
			return
		}
		fmt.Fprintf(w, `[{"Value":%q}]`, base64.StdEncoding.EncodeToString([]byte(payload)))
	}))
	defer server.Close()
	t.Setenv("CONSUL_ADDR", server.URL)
	cfg, err := Load()
	if err != nil {
		t.Fatal(err)
	}
	notices := make(chan ReloadReport, 8)
	ctx, cancel := context.WithCancel(t.Context())
	defer cancel()
	done := make(chan struct{})
	count := 0
	go func() {
		defer close(done)
		WatchRuntime(ctx, cfg, func(Runtime) error { count++; return nil }, func(r ReloadReport) { notices <- r })
	}()
	awaitReport(t, notices, "active", 1)
	report := awaitReport(t, notices, "active", 2)
	if report.Active.Level != "warn" || report.Source != "consul" {
		t.Fatal("Consul 差异更新失败")
	}
	cancel()
	select {
	case <-done:
	case <-time.After(2 * time.Second):
		t.Fatal("Consul 长轮询未及时释放")
	}
	if count != 1 {
		t.Fatalf("索引更新重复应用 %d", count)
	}
}
