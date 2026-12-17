package ratelimit

import "time"

// SetRules 保留已有请求时间，下一次检测按新窗口清理失效历史。
func (l *Limiter) SetRules(rules []WindowConfig) {
	next := normalizeRules(rules)
	var maxWindow time.Duration
	for _, rule := range next {
		maxWindow = max(maxWindow, rule.Window)
	}
	l.mu.Lock()
	defer l.mu.Unlock()
	l.rules = next
	l.maxWindow = maxWindow
}
