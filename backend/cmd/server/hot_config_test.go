package main

import (
	"testing"
	"time"

	"go.uber.org/zap/zapcore"
	"long/internal/config"
	"long/internal/events"
	"long/internal/ratelimit"
	"long/internal/xlog"
)

func TestApplyRuntimeConfigKeepsHistoryAndExistingLogger(t *testing.T) {
	logger, err := xlog.Init(xlog.Config{Level: "info"})
	if err != nil {
		t.Fatal(err)
	}
	defer xlog.SetRuntimeLevel("info")
	dispatcher := events.NewDispatcher(nil, nil, 50)
	limiter := ratelimit.NewLimiter(ratelimit.Config{Rules: []ratelimit.WindowConfig{{Limit: 30, Window: time.Minute}}})
	for range 3 {
		if blocked, err := limiter.Detect("玩家"); err != nil || blocked {
			t.Fatal("初始窗口异常")
		}
	}
	next := config.Runtime{Level: "debug", DebounceMs: 25, Rules: []config.RateLimitWindowConfig{{Limit: 3, Window: time.Minute}}}
	if err = applyRuntimeConfig(next, dispatcher, limiter); err != nil {
		t.Fatal(err)
	}
	if !logger.Core().Enabled(zapcore.DebugLevel) {
		t.Fatal("原有日志器未切换等级")
	}
	if blocked, err := limiter.Detect("玩家"); err != nil || !blocked {
		t.Fatal("热更清空了有效点击历史")
	}
	next.Level = "warn"
	next.Rules[0].Limit = 0
	if err = applyRuntimeConfig(next, dispatcher, limiter); err == nil || !logger.Core().Enabled(zapcore.DebugLevel) {
		t.Fatal("校验失败后部分生效")
	}
}
