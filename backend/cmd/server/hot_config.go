package main

import (
	"context"
	"errors"
	"time"

	"long/internal/config"
	"long/internal/events"
	"long/internal/ratelimit"
	"long/internal/roomcontrol"
	"long/internal/roompb"
	"long/internal/xlog"

	"go.uber.org/zap"
)

// 三个组件切换前完成全部校验和分配。提交阶段仅有锁内赋值，不新建连接或注销日志钩子。
func applyRuntimeConfig(cfg config.Runtime, dispatcher *events.Dispatcher, limiter *ratelimit.Limiter) error {
	if dispatcher == nil || limiter == nil || cfg.DebounceMs <= 0 || int64(cfg.DebounceMs) > int64((1<<63-1)/time.Millisecond) || len(cfg.Rules) == 0 {
		return errors.New("运行配置缺少必要组件或参数")
	}
	switch cfg.Level {
	case "debug", "info", "warn", "error":
	default:
		return errors.New("运行日志等级无效")
	}
	rules := make([]ratelimit.WindowConfig, len(cfg.Rules))
	for i, rule := range cfg.Rules {
		if rule.Limit <= 0 || rule.Window <= 0 {
			return errors.New("点击限流窗口无效")
		}
		rules[i] = ratelimit.WindowConfig{Limit: rule.Limit, Window: rule.Window}
	}
	limiter.SetRules(rules)
	dispatcher.SetDebounce(cfg.DebounceMs)
	xlog.SetRuntimeLevel(cfg.Level)
	return nil
}

func applyBattleRules(rooms *roomcontrol.Manager, cfg config.Runtime) {
	rules := make([]*roompb.RateRule, len(cfg.Rules))
	for i, rule := range cfg.Rules {
		rules[i] = &roompb.RateRule{Limit: int64(rule.Limit), WindowMs: rule.Window.Milliseconds()}
	}
	rooms.SetBattleRules(rules, int64(cfg.DebounceMs))
}

func watchRuntimeConfig(ctx context.Context, cfg config.Config, dispatcher *events.Dispatcher, limiter *ratelimit.Limiter, rooms *roomcontrol.Manager) {
	config.WatchRuntime(ctx, cfg, func(next config.Runtime) error {
		if err := applyRuntimeConfig(next, dispatcher, limiter); err != nil {
			return err
		}
		applyBattleRules(rooms, next)
		return nil
	}, func(report config.ReloadReport) {
		fields := []zap.Field{zap.String("source", report.Source), zap.Uint64("revision", report.Revision), zap.String("status", report.State)}
		switch report.State {
		case "active":
			xlog.L().Info("运行配置已生效", fields...)
		case "restart_required":
			xlog.L().Warn("配置包含需重启项，继续使用原配置", append(fields, zap.Strings("sections", report.Restart))...)
		default:
			xlog.L().Error("配置未生效，继续使用原配置", append(fields, zap.String("reason", report.Message))...)
		}
	})
}
