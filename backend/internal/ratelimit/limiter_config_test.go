package ratelimit

import (
	"fmt"
	"math/rand/v2"
	"sync"
	"testing"
	"time"
)

func TestRuleChangesMatchScanAcrossOutOfOrderTimes(t *testing.T) {
	now := time.Unix(1800000000, 0)
	rules := []WindowConfig{{Limit: 2, Window: time.Second}, {Limit: 3, Window: time.Second}, {Limit: 5, Window: 2 * time.Second}, {Limit: 20, Window: time.Minute}}
	random := rand.New(rand.NewPCG(1, 2))
	limiter := NewLimiter(Config{Rules: rules, Now: func() time.Time { return now }})
	var history []time.Time
	for step := range 12000 {
		if step > 0 && step%79 == 0 {
			rules[3] = WindowConfig{Limit: random.IntN(100) + 1, Window: time.Duration(random.IntN(120)+1) * time.Second}
			limiter.SetRules(rules)
		}
		now = now.Add(time.Duration(random.IntN(15)-5) * 100 * time.Millisecond)
		var maxWindow time.Duration
		for _, rule := range rules {
			maxWindow = max(maxWindow, rule.Window)
		}
		valid := history[:0]
		for _, hit := range history {
			if !hit.Before(now.Add(-maxWindow)) {
				valid = append(valid, hit)
			}
		}
		expected := 0
		for _, rule := range rules {
			count := 0
			for _, hit := range valid {
				if !hit.Before(now.Add(-rule.Window)) {
					count++
				}
			}
			if count == rule.Limit {
				expected++
			}
		}
		history = append(valid, now)
		got, err := limiter.DetectCount("玩家")
		if err != nil || got != expected {
			t.Fatalf("第 %d 步应命中 %d 个窗口，实际 %d，错误 %v", step, expected, got, err)
		}
	}
}

func TestRuleChangesPreserveHistoryAndConcurrency(t *testing.T) {
	limiter := NewLimiter(Config{Rules: []WindowConfig{{Limit: 8, Window: time.Hour}}})
	for range 4 {
		_, _ = limiter.DetectCount("玩家")
	}
	limiter.SetRules([]WindowConfig{{Limit: 4, Window: time.Minute}, {Limit: 4, Window: time.Second}})
	if n, err := limiter.DetectCount("玩家"); err != nil || n != 2 {
		t.Fatalf("热更新后计数错误 %d %v", n, err)
	}
	var group sync.WaitGroup
	for range 4 {
		group.Go(func() {
			for range 1000 {
				_, _ = limiter.DetectCount("玩家")
			}
		})
	}
	group.Go(func() {
		for i := range 200 {
			limiter.SetRules([]WindowConfig{{Limit: i + 1, Window: time.Minute}})
		}
	})
	group.Wait()
}

// 用固定时间步长保持短、中、长三种稳定历史规模，包含实际加锁和记录路径。
func BenchmarkRuleWindows(b *testing.B) {
	for _, count := range []int{40, 1000, 2500} {
		b.Run(fmt.Sprintf("hits_%d", count), func(b *testing.B) {
			now := time.Unix(1800000000, 0)
			step := time.Hour / time.Duration(count)
			limiter := NewLimiter(Config{Rules: []WindowConfig{{Limit: 30, Window: 2 * time.Second}, {Limit: 1000, Window: 10 * time.Minute}, {Limit: 2500, Window: time.Hour}}, Now: func() time.Time { return now }})
			for range count {
				_, _ = limiter.DetectCount("玩家")
				now = now.Add(step)
			}
			b.ReportAllocs()
			b.ResetTimer()
			for range b.N {
				_, _ = limiter.DetectCount("玩家")
				now = now.Add(step)
			}
		})
	}
}
