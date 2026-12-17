package config

import (
	"bytes"
	"context"
	"encoding/base64"
	"errors"
	"fmt"
	"io"
	"net/http"
	"os"
	"strings"
	"time"

	"github.com/bytedance/sonic"
	"gopkg.in/yaml.v3"
)

// RedisConfig holds the connection settings for the Redis instance.
type RedisConfig struct {
	Host         string
	Port         int
	Username     string
	Password     string
	DB           int
	PoolSize     int
	MinIdleConns int
	TLSEnabled   bool
}

type RateLimitWindowConfig struct {
	Limit  int
	Window time.Duration
}

type AntiScriptPointsConfig struct {
	ClickRateLimitHit     int64
	LoginTurnstileInvalid int64
}

type AntiScriptClickRateLimitConfig struct {
	NicknameWhitelist []string
	Rules             []RateLimitWindowConfig
}

type AntiScriptConfig struct {
	ScoreWindow     time.Duration
	BanThreshold8h  int64
	BanThreshold24h int64
	BanThreshold72h int64
	Points          AntiScriptPointsConfig
	ClickRateLimit  AntiScriptClickRateLimitConfig
}

// AdminConfig 管理后台鉴权配置
type AdminConfig struct {
	Username      string
	Password      string
	SessionSecret string
}

// PlayerAuthConfig 玩家账号 JWT 配置。
type PlayerAuthConfig struct {
	JWTSecret string
	JWTTTL    time.Duration
}

// OSSConfig 阿里云 OSS 直传配置
type OSSConfig struct {
	AccessKeyID     string
	AccessKeySecret string
	Bucket          string
	Region          string
	PublicBaseURL   string
	UploadDirPrefix string
	ExpireSeconds   int
}

// LLMConfig 控制后台装备草稿生成的大模型调用。
type LLMConfig struct {
	Enabled bool
	APIKey  string
	BaseURL string
	Model   string
	Timeout time.Duration
}

// RealtimeConfig 控制实时链路行为。
type RealtimeConfig struct {
	DebounceMs int
}

// TurnstileConfig 控制玩家登录时的人机验证。
type TurnstileConfig struct {
	Enabled         bool
	SiteKey         string
	SecretKey       string
	VerifyTimeoutMS int
}

// LogConfig 控制结构化日志输出行为。
type LogConfig struct {
	Level         string
	Format        string
	IncludeCaller bool
}

// MongoConfig 控制 MongoDB 冷数据存储。
type MongoConfig struct {
	Enabled        bool
	URI            string
	Database       string
	ConnectTimeout time.Duration
	WriteTimeout   time.Duration
	ReadTimeout    time.Duration
}

// ArchiveConfig 控制冷数据归档与读源切换。
type ArchiveConfig struct{}

// RoomConfig 控制房间分线配置。
type RoomConfig struct {
	Enabled        bool
	Count          int
	DefaultRoom    string
	SwitchCooldown time.Duration
}

// Config 运行时配置集合
type Config struct {
	Port        int
	Redis       RedisConfig
	AntiScript  AntiScriptConfig
	Admin       AdminConfig
	PlayerAuth  PlayerAuthConfig
	OSS         OSSConfig
	LLM         LLMConfig
	Realtime    RealtimeConfig
	Turnstile   TurnstileConfig
	Log         LogConfig
	Mongo       MongoConfig
	Archive     ArchiveConfig
	Room        RoomConfig
	RedisPrefix string
}

type fileConfig struct {
	Port  int `yaml:"port"`
	Redis struct {
		Host         string `yaml:"host"`
		Port         int    `yaml:"port"`
		Username     string `yaml:"username"`
		Password     string `yaml:"password"`
		DB           int    `yaml:"db"`
		PoolSize     int    `yaml:"pool_size"`
		MinIdleConns int    `yaml:"min_idle_conns"`
		TLSEnabled   bool   `yaml:"tls_enabled"`
	} `yaml:"redis"`
	RedisPrefix string `yaml:"redis_prefix"`
	AntiScript  struct {
		ScoreWindowSeconds int64 `yaml:"score_window_seconds"`
		BanThreshold8h     int64 `yaml:"ban_threshold_8h"`
		BanThreshold24h    int64 `yaml:"ban_threshold_24h"`
		BanThreshold72h    int64 `yaml:"ban_threshold_72h"`
		Points             struct {
			ClickRateLimitHit     int64 `yaml:"click_rate_limit_hit"`
			LoginTurnstileInvalid int64 `yaml:"login_turnstile_invalid"`
		} `yaml:"points"`
		ClickRateLimit struct {
			NicknameWhitelist []string `yaml:"nickname_whitelist"`
			Rules             []struct {
				Limit    int `yaml:"limit"`
				WindowMS int `yaml:"window_ms"`
			} `yaml:"rules"`
		} `yaml:"click_rate_limit"`
	} `yaml:"anti_script"`
	Admin struct {
		Username      string `yaml:"username"`
		Password      string `yaml:"password"`
		SessionSecret string `yaml:"session_secret"`
	} `yaml:"admin"`
	PlayerAuth struct {
		JWTSecret    string `yaml:"jwt_secret"`
		JWTTTLSecond int    `yaml:"jwt_ttl_seconds"`
	} `yaml:"player_auth"`
	OSS struct {
		AccessKeyID     string `yaml:"access_key_id"`
		AccessKeySecret string `yaml:"access_key_secret"`
		Bucket          string `yaml:"bucket"`
		Region          string `yaml:"region"`
		PublicBaseURL   string `yaml:"public_base_url"`
		UploadDirPrefix string `yaml:"upload_dir_prefix"`
		ExpireSeconds   int    `yaml:"expire_seconds"`
	} `yaml:"oss"`
	LLM struct {
		Enabled   bool   `yaml:"enabled"`
		APIKey    string `yaml:"api_key"`
		BaseURL   string `yaml:"base_url"`
		Model     string `yaml:"model"`
		TimeoutMS int    `yaml:"timeout_ms"`
	} `yaml:"llm"`
	Realtime struct {
		DebounceMs *int `yaml:"debounce_ms"`
	} `yaml:"realtime"`
	Turnstile struct {
		Enabled         bool   `yaml:"enabled"`
		SiteKey         string `yaml:"site_key"`
		SecretKey       string `yaml:"secret_key"`
		VerifyTimeoutMS int    `yaml:"verify_timeout_ms"`
	} `yaml:"turnstile"`
	Room struct {
		Enabled               bool   `yaml:"enabled"`
		Count                 int    `yaml:"count"`
		DefaultRoom           string `yaml:"default_room"`
		SwitchCooldownSeconds int    `yaml:"switch_cooldown_seconds"`
	} `yaml:"room"`
	Log struct {
		Level         string `yaml:"level"`
		Format        string `yaml:"format"`
		IncludeCaller bool   `yaml:"include_caller"`
	} `yaml:"log"`
	Mongo struct {
		Enabled          bool   `yaml:"enabled"`
		URI              string `yaml:"uri"`
		Database         string `yaml:"database"`
		ConnectTimeoutMS int    `yaml:"connect_timeout_ms"`
		WriteTimeoutMS   int    `yaml:"write_timeout_ms"`
		ReadTimeoutMS    int    `yaml:"read_timeout_ms"`
	} `yaml:"mongo"`
	Archive struct{} `yaml:"archive"`
}

type consulKV struct {
	Value string `json:"Value"`
}

// Load 只读取一次。显式指定文件时，读取或校验失败不得回退至另一套配置。
func Load() (Config, error) {
	if file := FilePath(); file != "" {
		payload, err := readFilePayload(file)
		if err != nil {
			return Config{}, err
		}
		return decodeConfig(payload, true)
	}
	source, err := consulSourceFromEnv()
	if err != nil {
		return Config{}, err
	}
	ctx, cancel := context.WithTimeout(context.Background(), 15*time.Second)
	defer cancel()
	payload, _, err := fetchConfigPayload(ctx, source.addr, source.key, "")
	if err != nil {
		return Config{}, err
	}
	return decodeConfig(payload, false)
}

// LoadTest 与命令行工具只做一次加载，不启动后台监听。
func LoadTest() (Config, error) { return Load() }

type consulSource struct {
	addr string
	key  string
}

func decodeConfig(payload []byte, strict bool) (Config, error) {
	var parsed fileConfig
	decoder := yaml.NewDecoder(bytes.NewReader(payload))
	decoder.KnownFields(strict)
	// yaml 原始错误可能包含密码或 URI，禁止透传。
	if decoder.Decode(&parsed) != nil {
		return Config{}, errors.New("YAML 配置无效，请检查语法、字段名和字段类型")
	}
	if err := decoder.Decode(new(any)); !errors.Is(err, io.EOF) {
		return Config{}, errors.New("YAML 必须只包含一份配置")
	}
	if strict {
		applySecretEnv(&parsed)
	}
	debounce := 50
	if parsed.Realtime.DebounceMs != nil {
		debounce = *parsed.Realtime.DebounceMs
		if debounce <= 0 || int64(debounce) > int64((1<<63-1)/time.Millisecond) {
			return Config{}, errors.New("realtime.debounce_ms 必须为有效的正毫秒数")
		}
	}
	for _, rule := range parsed.AntiScript.ClickRateLimit.Rules {
		if int64(rule.WindowMS) > int64((1<<63-1)/time.Millisecond) {
			return Config{}, errors.New("anti_script.click_rate_limit.rules.window_ms 超出范围")
		}
	}

	config := Config{
		Port: parsed.Port,
		Redis: RedisConfig{
			Host:         parsed.Redis.Host,
			Port:         parsed.Redis.Port,
			Username:     parsed.Redis.Username,
			Password:     parsed.Redis.Password,
			DB:           parsed.Redis.DB,
			PoolSize:     parsed.Redis.PoolSize,
			MinIdleConns: parsed.Redis.MinIdleConns,
			TLSEnabled:   parsed.Redis.TLSEnabled,
		},
		AntiScript: AntiScriptConfig{
			ScoreWindow:     time.Duration(parsed.AntiScript.ScoreWindowSeconds) * time.Second,
			BanThreshold8h:  parsed.AntiScript.BanThreshold8h,
			BanThreshold24h: parsed.AntiScript.BanThreshold24h,
			BanThreshold72h: parsed.AntiScript.BanThreshold72h,
			Points: AntiScriptPointsConfig{
				ClickRateLimitHit:     parsed.AntiScript.Points.ClickRateLimitHit,
				LoginTurnstileInvalid: parsed.AntiScript.Points.LoginTurnstileInvalid,
			},
			ClickRateLimit: AntiScriptClickRateLimitConfig{
				NicknameWhitelist: normalizeStringList(parsed.AntiScript.ClickRateLimit.NicknameWhitelist),
				Rules:             normalizeRateLimitRules(parsed.AntiScript.ClickRateLimit.Rules),
			},
		},
		Admin: AdminConfig{
			Username:      parsed.Admin.Username,
			Password:      parsed.Admin.Password,
			SessionSecret: parsed.Admin.SessionSecret,
		},
		PlayerAuth: PlayerAuthConfig{
			JWTSecret: parsed.PlayerAuth.JWTSecret,
			JWTTTL:    time.Duration(parsed.PlayerAuth.JWTTTLSecond) * time.Second,
		},
		OSS: OSSConfig{
			AccessKeyID:     parsed.OSS.AccessKeyID,
			AccessKeySecret: parsed.OSS.AccessKeySecret,
			Bucket:          parsed.OSS.Bucket,
			Region:          parsed.OSS.Region,
			PublicBaseURL:   parsed.OSS.PublicBaseURL,
			UploadDirPrefix: parsed.OSS.UploadDirPrefix,
			ExpireSeconds:   parsed.OSS.ExpireSeconds,
		},
		LLM: LLMConfig{
			Enabled: parsed.LLM.Enabled,
			APIKey:  strings.TrimSpace(parsed.LLM.APIKey),
			BaseURL: normalizeLLMBaseURL(parsed.LLM.BaseURL),
			Model:   strings.TrimSpace(parsed.LLM.Model),
			Timeout: time.Duration(parsed.LLM.TimeoutMS) * time.Millisecond,
		},
		Realtime: RealtimeConfig{
			DebounceMs: debounce,
		},
		Turnstile: TurnstileConfig{
			Enabled:         parsed.Turnstile.Enabled,
			SiteKey:         strings.TrimSpace(parsed.Turnstile.SiteKey),
			SecretKey:       strings.TrimSpace(parsed.Turnstile.SecretKey),
			VerifyTimeoutMS: parsed.Turnstile.VerifyTimeoutMS,
		},
		Log: LogConfig{
			Level:         normalizeLogLevel(parsed.Log.Level),
			Format:        normalizeLogFormat(parsed.Log.Format),
			IncludeCaller: parsed.Log.IncludeCaller,
		},
		Mongo: MongoConfig{
			Enabled:        parsed.Mongo.Enabled,
			URI:            strings.TrimSpace(parsed.Mongo.URI),
			Database:       strings.TrimSpace(parsed.Mongo.Database),
			ConnectTimeout: time.Duration(parsed.Mongo.ConnectTimeoutMS) * time.Millisecond,
			WriteTimeout:   time.Duration(parsed.Mongo.WriteTimeoutMS) * time.Millisecond,
			ReadTimeout:    time.Duration(parsed.Mongo.ReadTimeoutMS) * time.Millisecond,
		},
		Room: RoomConfig{
			Enabled:        parsed.Room.Enabled,
			Count:          parsed.Room.Count,
			DefaultRoom:    strings.TrimSpace(parsed.Room.DefaultRoom),
			SwitchCooldown: time.Duration(parsed.Room.SwitchCooldownSeconds) * time.Second,
		},
		Archive:     ArchiveConfig{},
		RedisPrefix: parsed.RedisPrefix,
	}
	switch config.Log.Level {
	case "debug", "info", "warn", "error":
	default:
		return Config{}, errors.New("log.level 必须是 debug、info、warn 或 error")
	}
	if config.Log.Format != "json" && config.Log.Format != "console" {
		return Config{}, errors.New("log.format 必须是 json 或 console")
	}
	if config.Turnstile.VerifyTimeoutMS <= 0 {
		config.Turnstile.VerifyTimeoutMS = 3000
	}
	config.Room = normalizeRoomConfig(config.Room)

	if err := validate(config); err != nil {
		return Config{}, fmt.Errorf("配置校验失败 %w", err)
	}

	return config, nil
}

func validate(config Config) error {
	if len(config.AntiScript.ClickRateLimit.Rules) == 0 {
		return errors.New("anti_script.click_rate_limit.rules must contain at least one rule")
	}
	if len(config.AntiScript.ClickRateLimit.Rules) > 32 {
		return errors.New("点击限流规则不能超过 32 条")
	}
	for index, rule := range config.AntiScript.ClickRateLimit.Rules {
		if rule.Limit > 4096 || rule.Window > 24*time.Hour {
			return fmt.Errorf("第 %d 条点击限流规则超出房间上限（4096 次、24 小时）", index+1)
		}
		if rule.Limit <= 0 {
			return fmt.Errorf("anti_script.click_rate_limit.rules[%d].limit must be greater than 0", index)
		}
		if rule.Window <= 0 {
			return fmt.Errorf("anti_script.click_rate_limit.rules[%d].window_ms must be greater than 0", index)
		}
	}
	switch {
	case config.Port > 65535 || config.Redis.Port > 65535:
		return errors.New("服务端口或 redis.port 超出范围")
	case config.Redis.DB < 0 || config.Redis.PoolSize < 0 || config.Redis.MinIdleConns < 0:
		return errors.New("请使用非负的 Redis 库号和连接池参数")
	case config.Port <= 0:
		return errors.New("port must be greater than 0")
	case config.Redis.Host == "":
		return errors.New("redis.host is required")
	case config.Redis.Port <= 0:
		return errors.New("redis.port must be greater than 0")
	case config.RedisPrefix == "":
		return errors.New("redis_prefix is required")
	case config.AntiScript.ScoreWindow <= 0:
		return errors.New("anti_script.score_window_seconds must be greater than 0")
	case config.AntiScript.BanThreshold8h <= 0:
		return errors.New("anti_script.ban_threshold_8h must be greater than 0")
	case config.AntiScript.BanThreshold24h <= config.AntiScript.BanThreshold8h:
		return errors.New("anti_script.ban_threshold_24h must be greater than ban_threshold_8h")
	case config.AntiScript.BanThreshold72h <= config.AntiScript.BanThreshold24h:
		return errors.New("anti_script.ban_threshold_72h must be greater than ban_threshold_24h")
	case config.AntiScript.Points.ClickRateLimitHit <= 0:
		return errors.New("anti_script.points.click_rate_limit_hit must be greater than 0")
	case config.AntiScript.Points.LoginTurnstileInvalid <= 0:
		return errors.New("anti_script.points.login_turnstile_invalid must be greater than 0")
	case strings.TrimSpace(config.Admin.Username) == "":
		return errors.New("admin.username is required")
	case strings.TrimSpace(config.Admin.Password) == "":
		return errors.New("admin.password is required")
	case strings.TrimSpace(config.Admin.SessionSecret) == "":
		return errors.New("admin.session_secret is required")
	case strings.TrimSpace(config.PlayerAuth.JWTSecret) == "":
		return errors.New("player_auth.jwt_secret is required")
	case config.PlayerAuth.JWTTTL <= 0:
		return errors.New("player_auth.jwt_ttl_seconds must be greater than 0")
	case config.OSS.Enabled() && strings.TrimSpace(config.OSS.AccessKeyID) == "":
		return errors.New("oss.access_key_id is required when oss is configured")
	case config.OSS.Enabled() && strings.TrimSpace(config.OSS.AccessKeySecret) == "":
		return errors.New("oss.access_key_secret is required when oss is configured")
	case config.OSS.Enabled() && strings.TrimSpace(config.OSS.Bucket) == "":
		return errors.New("oss.bucket is required when oss is configured")
	case config.OSS.Enabled() && strings.TrimSpace(config.OSS.Region) == "":
		return errors.New("oss.region is required when oss is configured")
	case config.LLM.Enabled && strings.TrimSpace(config.LLM.APIKey) == "":
		return errors.New("llm.api_key is required when llm is enabled")
	case config.LLM.Enabled && strings.TrimSpace(config.LLM.Model) == "":
		return errors.New("llm.model is required when llm is enabled")
	case config.LLM.Enabled && strings.TrimSpace(config.LLM.BaseURL) == "":
		return errors.New("llm.base_url is required when llm is enabled")
	case config.LLM.Enabled && config.LLM.Timeout <= 0:
		return errors.New("llm.timeout_ms must be greater than 0 when llm is enabled")
	case config.Turnstile.Enabled && strings.TrimSpace(config.Turnstile.SiteKey) == "":
		return errors.New("turnstile.site_key is required when turnstile is enabled")
	case config.Turnstile.Enabled && strings.TrimSpace(config.Turnstile.SecretKey) == "":
		return errors.New("turnstile.secret_key is required when turnstile is enabled")
	case config.Turnstile.VerifyTimeoutMS <= 0:
		return errors.New("turnstile.verify_timeout_ms must be greater than 0")
	case config.Mongo.Enabled && strings.TrimSpace(config.Mongo.URI) == "":
		return errors.New("mongo.uri is required when mongo is enabled")
	case config.Mongo.Enabled && strings.TrimSpace(config.Mongo.Database) == "":
		return errors.New("mongo.database is required when mongo is enabled")
	case config.Mongo.Enabled && config.Mongo.ConnectTimeout <= 0:
		return errors.New("mongo.connect_timeout_ms must be greater than 0 when mongo is enabled")
	case config.Mongo.Enabled && config.Mongo.WriteTimeout <= 0:
		return errors.New("mongo.write_timeout_ms must be greater than 0 when mongo is enabled")
	case config.Mongo.Enabled && config.Mongo.ReadTimeout <= 0:
		return errors.New("mongo.read_timeout_ms must be greater than 0 when mongo is enabled")
	}

	return nil
}

func normalizeRoomConfig(cfg RoomConfig) RoomConfig {
	if cfg.Count <= 0 {
		cfg.Count = 1
	}
	cfg.DefaultRoom = strings.TrimSpace(cfg.DefaultRoom)
	if cfg.SwitchCooldown < 0 {
		cfg.SwitchCooldown = 0
	}
	return cfg
}

func normalizeStringList(items []string) []string {
	if len(items) == 0 {
		return nil
	}

	normalized := make([]string, 0, len(items))
	seen := make(map[string]struct{}, len(items))
	for _, item := range items {
		trimmed := strings.TrimSpace(item)
		if trimmed == "" {
			continue
		}
		if _, ok := seen[trimmed]; ok {
			continue
		}
		seen[trimmed] = struct{}{}
		normalized = append(normalized, trimmed)
	}
	if len(normalized) == 0 {
		return nil
	}
	return normalized
}

func normalizeLLMBaseURL(baseURL string) string {
	trimmed := strings.TrimSpace(baseURL)
	if trimmed == "" {
		return "https://api.openai.com/v1"
	}
	return strings.TrimRight(trimmed, "/")
}

func normalizeLogLevel(level string) string {
	trimmed := strings.ToLower(strings.TrimSpace(level))
	if trimmed == "" {
		return "info"
	}
	return trimmed
}

func normalizeLogFormat(format string) string {
	trimmed := strings.ToLower(strings.TrimSpace(format))
	if trimmed == "" {
		return "json"
	}
	return trimmed
}

// Enabled reports whether OSS direct-upload has been configured.
func (c OSSConfig) Enabled() bool {
	return strings.TrimSpace(c.AccessKeyID) != "" ||
		strings.TrimSpace(c.AccessKeySecret) != "" ||
		strings.TrimSpace(c.Bucket) != "" ||
		strings.TrimSpace(c.Region) != "" ||
		strings.TrimSpace(c.PublicBaseURL) != ""
}

func consulSourceFromEnv() (consulSource, error) {
	addr := strings.TrimSpace(os.Getenv("CONSUL_ADDR"))
	if addr == "" {
		return consulSource{}, errors.New("CONSUL_ADDR is required")
	}

	key := strings.TrimSpace(os.Getenv("CONSUL_CONFIG_KEY"))
	if key == "" {
		return consulSource{}, errors.New("CONSUL_CONFIG_KEY is required")
	}

	return consulSource{
		addr: normalizeConsulAddr(addr),
		key:  strings.TrimPrefix(key, "/"),
	}, nil
}

func normalizeConsulAddr(addr string) string {
	if strings.HasPrefix(addr, "http://") || strings.HasPrefix(addr, "https://") {
		return strings.TrimRight(addr, "/")
	}

	return "http://" + strings.TrimRight(addr, "/")
}

func fetchConfigPayload(ctx context.Context, consulAddr, configKey, index string) ([]byte, string, error) {
	requestURL := fmt.Sprintf("%s/v1/kv/%s", consulAddr, configKey)
	if index != "" {
		requestURL = fmt.Sprintf("%s?wait=5m&index=%s", requestURL, index)
	}

	request, err := http.NewRequestWithContext(ctx, http.MethodGet, requestURL, nil)
	if err != nil {
		return nil, "", errors.New("无法解析 Consul 请求地址")
	}

	response, err := http.DefaultClient.Do(request)
	if err != nil {
		return nil, "", errors.New("无法读取 Consul 配置")
	}
	defer response.Body.Close()

	if response.StatusCode != http.StatusOK {
		return nil, "", fmt.Errorf("consul returned status %d", response.StatusCode)
	}

	body, err := io.ReadAll(io.LimitReader(response.Body, maxConfigBytes*2+1))
	if err != nil {
		return nil, "", errors.New("读取 Consul 响应失败")
	}
	if len(body) > maxConfigBytes*2 {
		return nil, "", errors.New("无法读取过大的 Consul 配置")
	}

	var kvs []consulKV
	if err := sonic.Unmarshal(body, &kvs); err != nil {
		return nil, "", errors.New("无法解析 Consul 响应")
	}
	if len(kvs) == 0 {
		return nil, "", errors.New("consul response is empty")
	}

	decoded, err := base64.StdEncoding.DecodeString(kvs[0].Value)
	if err != nil {
		return nil, "", errors.New("无法解码 Consul 配置")
	}

	return decoded, response.Header.Get("X-Consul-Index"), nil
}

func normalizeRateLimitRules(rules []struct {
	Limit    int `yaml:"limit"`
	WindowMS int `yaml:"window_ms"`
}) []RateLimitWindowConfig {
	normalized := make([]RateLimitWindowConfig, 0, len(rules))
	for _, rule := range rules {
		normalized = append(normalized, RateLimitWindowConfig{
			Limit:  rule.Limit,
			Window: time.Duration(rule.WindowMS) * time.Millisecond,
		})
	}
	return normalized
}
