package ratelimit

import (
	"sort"
	"sync"
	"time"
)

type WindowConfig struct {
	Limit  int
	Window time.Duration
}

// Config 定义点击异常探测窗口。
type Config struct {
	Rules []WindowConfig
	Now   func() time.Time
}

type clientState struct {
	hits []time.Time
	head int
}

// Limiter 仅负责命中异常窗口探测，不执行封禁。
type Limiter struct {
	mu        sync.Mutex
	rules     []WindowConfig
	maxWindow time.Duration
	now       func() time.Time
	clients   map[string]*clientState
}

func normalizeWindowConfig(cfg WindowConfig, defaultLimit int, defaultWindow time.Duration) WindowConfig {
	limit := cfg.Limit
	window := cfg.Window
	if limit <= 0 {
		limit = defaultLimit
	}
	if window <= 0 {
		window = defaultWindow
	}
	return WindowConfig{
		Limit:  limit,
		Window: window,
	}
}

func normalizeRules(rules []WindowConfig) []WindowConfig {
	if len(rules) == 0 {
		return []WindowConfig{
			normalizeWindowConfig(WindowConfig{}, 42, 2*time.Second),
		}
	}
	normalized := make([]WindowConfig, 0, len(rules))
	for _, rule := range rules {
		normalized = append(normalized, normalizeWindowConfig(rule, 42, 2*time.Second))
	}
	return normalized
}

func maxDuration(values []time.Duration) time.Duration {
	var max time.Duration
	for _, value := range values {
		if value > max {
			max = value
		}
	}
	return max
}

func NewLimiter(config Config) *Limiter {
	rules := normalizeRules(config.Rules)
	windows := make([]time.Duration, 0, len(rules))
	for _, rule := range rules {
		windows = append(windows, rule.Window)
	}
	now := config.Now
	if now == nil {
		now = time.Now
	}
	return &Limiter{
		rules:     rules,
		maxWindow: maxDuration(windows),
		now:       now,
		clients:   make(map[string]*clientState),
	}
}

// 只在本次请求令窗口计数首次从 limit 变为 limit+1 时触发。
// 历史按时间有序，所以只需检查倒数第 limit 和第 limit+1 条记录。
func crossedWindows(hits []time.Time, now time.Time, rules []WindowConfig) int {
	count := 0
	for _, rule := range rules {
		index := len(hits) - rule.Limit
		if index < 0 {
			continue
		}
		cutoff := now.Add(-rule.Window)
		if !hits[index].Before(cutoff) && (index == 0 || hits[index-1].Before(cutoff)) {
			count++
		}
	}
	return count
}

func (state *clientState) record(now, cutoff time.Time, rules []WindowConfig) int {
	// 最长窗口外的记录只丢弃一次，积累足够的空槽后再整体收拢。
	for state.head < len(state.hits) && state.hits[state.head].Before(cutoff) {
		state.head++
	}
	if state.head > 0 && state.head >= len(state.hits)-state.head {
		n := copy(state.hits, state.hits[state.head:])
		state.hits, state.head = state.hits[:n], 0
	}
	live := state.hits[state.head:]
	count := crossedWindows(live, now, rules)
	pos := len(state.hits)
	if len(live) != 0 && live[len(live)-1].After(now) {
		// 时钟回拨时保留在未来的历史命中，与原来逐条计数的语义一致。
		pos = state.head + sort.Search(len(live), func(i int) bool { return live[i].After(now) })
	}
	state.hits = append(state.hits, now)
	if pos != len(state.hits)-1 {
		copy(state.hits[pos+1:], state.hits[pos:])
		state.hits[pos] = now
	}
	return count
}

func (l *Limiter) DetectCount(clientID string) (int, error) {
	l.mu.Lock()
	defer l.mu.Unlock()

	now := l.now()
	state := l.clients[clientID]
	if state == nil {
		state = &clientState{}
		l.clients[clientID] = state
	}

	return state.record(now, now.Add(-l.maxWindow), l.rules), nil
}

func (l *Limiter) Detect(clientID string) (bool, error) {
	hitCount, err := l.DetectCount(clientID)
	if err != nil {
		return false, err
	}
	return hitCount > 0, nil
}
