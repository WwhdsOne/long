package main

import (
	"fmt"
	"log"

	"long/internal/config"
)

func main() {
	cfg, err := config.LoadTest()
	if err != nil {
		log.Fatal(err)
	}

	source := "Consul"
	if config.FilePath() != "" {
		source = "LONG_CONFIG_FILE"
	}
	fmt.Printf("配置校验通过，来源 %s，日志等级 %s，广播间隔 %d 毫秒，点击限流规则 %d 条，MongoDB 已启用 %t\n",
		source, cfg.Log.Level, cfg.Realtime.DebounceMs, len(cfg.AntiScript.ClickRateLimit.Rules), cfg.Mongo.Enabled)
}
