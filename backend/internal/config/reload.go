package config

import (
	"context"
	"crypto/sha256"
	"encoding/json"
	"errors"
	"io"
	"os"
	"path/filepath"
	"reflect"
	"slices"
	"strings"
	"sync/atomic"
	"time"

	"github.com/fsnotify/fsnotify"
)

const maxConfigBytes = 2 << 20

func FilePath() string { return strings.TrimSpace(os.Getenv("LONG_CONFIG_FILE")) }

func readFilePayload(path string) ([]byte, error) {
	file, err := os.Open(path)
	if err != nil {
		return nil, errors.New("无法打开 LONG_CONFIG_FILE，请检查文件和读取权限")
	}
	defer file.Close()
	info, err := file.Stat()
	if err != nil || !info.Mode().IsRegular() {
		return nil, errors.New("LONG_CONFIG_FILE 必须是普通文件")
	}
	data, err := io.ReadAll(io.LimitReader(file, maxConfigBytes+1))
	if err != nil {
		return nil, errors.New("读取 LONG_CONFIG_FILE 失败")
	}
	if len(data) > maxConfigBytes {
		return nil, errors.New("LONG_CONFIG_FILE 超过 2 MiB")
	}
	return data, nil
}

func applySecretEnv(c *fileConfig) {
	for name, field := range map[string]*string{
		"LONG_REDIS_PASSWORD":        &c.Redis.Password,
		"LONG_MONGO_URI":             &c.Mongo.URI,
		"LONG_ADMIN_PASSWORD":        &c.Admin.Password,
		"LONG_ADMIN_SESSION_SECRET":  &c.Admin.SessionSecret,
		"LONG_PLAYER_JWT_SECRET":     &c.PlayerAuth.JWTSecret,
		"LONG_OSS_ACCESS_KEY_ID":     &c.OSS.AccessKeyID,
		"LONG_OSS_ACCESS_KEY_SECRET": &c.OSS.AccessKeySecret,
		"LONG_LLM_API_KEY":           &c.LLM.APIKey,
		"LONG_TURNSTILE_SECRET_KEY":  &c.Turnstile.SecretKey,
	} {
		if value, ok := os.LookupEnv(name); ok {
			*field = value
		}
	}
}

// Runtime 只包含无需更换连接和凭据即可安全在线调整的参数。
type Runtime struct {
	Level      string                  `json:"logLevel"`
	DebounceMs int                     `json:"debounceMs"`
	Rules      []RateLimitWindowConfig `json:"rules"`
}

func (c Config) Runtime() Runtime {
	return Runtime{Level: c.Log.Level, DebounceMs: c.Realtime.DebounceMs, Rules: slices.Clone(c.AntiScript.ClickRateLimit.Rules)}
}

// MarshalJSON 只暴露热参数，时间窗口使用毫秒，与 YAML 单位一致。
func (r Runtime) MarshalJSON() ([]byte, error) {
	type window struct {
		Limit    int   `json:"limit"`
		WindowMs int64 `json:"windowMs"`
	}
	rules := make([]window, len(r.Rules))
	for i, rule := range r.Rules {
		rules[i] = window{Limit: rule.Limit, WindowMs: rule.Window.Milliseconds()}
	}
	return json.Marshal(struct {
		Level      string   `json:"logLevel"`
		DebounceMs int      `json:"debounceMs"`
		Rules      []window `json:"rules"`
	}{r.Level, r.DebounceMs, rules})
}

type ReloadReport struct {
	Source    string   `json:"source"`
	State     string   `json:"state"`
	Revision  uint64   `json:"revision"`
	Active    Runtime  `json:"active"`
	Restart   []string `json:"restart,omitempty"`
	Message   string   `json:"message,omitempty"`
	UpdatedAt int64    `json:"updatedAt"`
}

var runtimeStatus atomic.Pointer[ReloadReport]

// RuntimeStatus 不含凭据、源码、文件路径、白名单或原始异常。
func RuntimeStatus() ReloadReport {
	last := runtimeStatus.Load()
	if last == nil {
		return ReloadReport{}
	}
	clone := *last
	clone.Active.Rules = slices.Clone(last.Active.Rules)
	clone.Restart = slices.Clone(last.Restart)
	return clone
}

func restartSections(a, b Config) []string {
	a.Log.Level, b.Log.Level = "", ""
	a.Realtime.DebounceMs, b.Realtime.DebounceMs = 0, 0
	a.AntiScript.ClickRateLimit.Rules, b.AntiScript.ClickRateLimit.Rules = nil, nil
	var sections []string
	for _, pair := range []struct {
		name          string
		current, next any
	}{
		{"port", a.Port, b.Port}, {"redis", a.Redis, b.Redis}, {"redis_prefix", a.RedisPrefix, b.RedisPrefix},
		{"anti_script", a.AntiScript, b.AntiScript}, {"admin", a.Admin, b.Admin}, {"player_auth", a.PlayerAuth, b.PlayerAuth},
		{"oss", a.OSS, b.OSS}, {"llm", a.LLM, b.LLM}, {"realtime", a.Realtime, b.Realtime},
		{"turnstile", a.Turnstile, b.Turnstile}, {"log", a.Log, b.Log}, {"mongo", a.Mongo, b.Mongo},
		{"archive", a.Archive, b.Archive}, {"room", a.Room, b.Room},
	} {
		if !reflect.DeepEqual(pair.current, pair.next) {
			sections = append(sections, pair.name)
		}
	}
	return sections
}

type runtimeWatcher struct {
	current   Config
	source    string
	revision  uint64
	digest    [sha256.Size]byte
	lastError string
	apply     func(Runtime) error
	notify    func(ReloadReport)
}

func (w *runtimeWatcher) report(state, message string, sections []string) {
	report := ReloadReport{Source: w.source, State: state, Revision: w.revision, Active: w.current.Runtime(), Restart: sections, Message: message, UpdatedAt: time.Now().UnixMilli()}
	runtimeStatus.Store(&report)
	if w.notify != nil {
		w.notify(RuntimeStatus())
	}
}

func (w *runtimeWatcher) reload(data []byte, readErr error) {
	if readErr != nil {
		w.digest = [sha256.Size]byte{}
		if w.lastError != readErr.Error() {
			w.lastError = readErr.Error()
			w.report("rejected", w.lastError, nil)
		}
		return
	}
	fingerprint := sha256.Sum256(data)
	if fingerprint == w.digest {
		return
	}
	w.digest = fingerprint
	recovered := w.lastError != ""
	w.lastError = ""
	candidate, err := decodeConfig(data, w.source == "file")
	if err != nil {
		w.lastError = err.Error()
		w.report("rejected", w.lastError, nil)
		return
	}
	if sections := restartSections(w.current, candidate); len(sections) != 0 {
		w.lastError = "待受控重启"
		w.report("restart_required", "包含需重启的字段，整份配置尚未生效", sections)
		return
	}
	if reflect.DeepEqual(w.current, candidate) {
		if recovered {
			w.report("active", "已恢复当前生效配置", nil)
		}
		return
	}
	if w.apply == nil || w.apply(candidate.Runtime()) != nil {
		// 组件临时失败后允许稍后按相同内容重试，外部异常不进入日志。
		w.digest = [sha256.Size]byte{}
		w.lastError = "运行参数应用失败，保留原配置"
		w.report("rejected", w.lastError, nil)
		return
	}
	w.current = candidate
	w.revision++
	w.report("active", "运行参数已生效", nil)
}

// WatchRuntime 串行处理候选版本。连接、认证等冷配置与热参数混改时整份延后。
func WatchRuntime(ctx context.Context, initial Config, apply func(Runtime) error, notify func(ReloadReport)) {
	path := FilePath()
	w := &runtimeWatcher{current: initial, source: "consul", revision: 1, apply: apply, notify: notify}
	if path != "" {
		w.source = "file"
	}
	w.report("active", "", nil)
	if path != "" {
		w.watchFile(ctx, filepath.Clean(path))
		return
	}
	w.watchConsul(ctx)
}

func (w *runtimeWatcher) watchFile(ctx context.Context, path string) {
	// 监听父目录，兼容原子替换。事件丢失或平台不支持时仍按摘要低频核对。
	var events <-chan fsnotify.Event
	var faults <-chan error
	if watcher, err := fsnotify.NewWatcher(); err == nil {
		defer watcher.Close()
		if watcher.Add(filepath.Dir(path)) == nil {
			events = watcher.Events
			faults = watcher.Errors
		}
	}
	periodic := time.NewTicker(3 * time.Second)
	defer periodic.Stop()
	debounce := time.NewTimer(0)
	defer debounce.Stop()
	for {
		select {
		case <-ctx.Done():
			return
		case event, ok := <-events:
			if !ok {
				events = nil
				continue
			}
			if filepath.Clean(event.Name) == path && event.Op&(fsnotify.Create|fsnotify.Write|fsnotify.Rename|fsnotify.Remove|fsnotify.Chmod) != 0 {
				debounce.Reset(120 * time.Millisecond)
			}
		case _, ok := <-faults:
			if !ok {
				faults = nil
				continue
			}
			debounce.Reset(120 * time.Millisecond)
		case <-periodic.C:
			w.reload(readFilePayload(path))
		case <-debounce.C:
			w.reload(readFilePayload(path))
		}
	}
}

func (w *runtimeWatcher) watchConsul(ctx context.Context) {
	source, err := consulSourceFromEnv()
	if err != nil {
		w.reload(nil, err)
		return
	}
	index := ""
	for ctx.Err() == nil {
		call, cancel := context.WithTimeout(ctx, 310*time.Second)
		data, next, err := fetchConfigPayload(call, source.addr, source.key, index)
		cancel()
		if ctx.Err() != nil {
			return
		}
		w.reload(data, err)
		var delay time.Duration
		if err != nil {
			delay = 5 * time.Second
		} else {
			if next == "" || next == index || next == "0" {
				delay = time.Second
			}
			index = next
		}
		if delay > 0 {
			select {
			case <-ctx.Done():
				return
			case <-time.After(delay):
			}
		}
	}
}
