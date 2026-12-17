package httpapi

import (
	"bytes"
	"context"
	"crypto/tls"
	"net"
	"os"
	"path/filepath"
	"sync/atomic"

	"github.com/cloudwego/hertz/pkg/app"
	"github.com/cloudwego/hertz/pkg/app/server"
	"github.com/cloudwego/hertz/pkg/common/config"
	"github.com/cloudwego/hertz/pkg/common/hlog"
	"github.com/hertz-contrib/gzip"
	"github.com/hertz-contrib/pprof"

	"long/internal/xlog"
)

// NewHertzServer 使用 Hertz 原生路由承载 API、SSE、静态资源与 pprof。
// 日志统一代理到 xlog 全局实例，格式/级别/ UUID 与业务日志一致。
func NewHertzServer(addr string, options Options, tlsConfig *tls.Config) *server.Hertz {
	hlog.SetLogger(xlog.NewHertzLogger())

	serverOptions := []config.Option{server.WithHostPorts(addr)}
	if tlsConfig != nil {
		serverOptions = append(serverOptions, server.WithTLS(tlsConfig))
	}

	engine := server.Default(serverOptions...)
	if root := os.Getenv("LONG_ROOM_ROOT"); root != "" {
		marker := filepath.Join(root, "deploying")
		if _, err := os.Stat(marker); !os.IsNotExist(err) {
			engine.Use(waitForDeployment(marker))
		}
	}
	engine.Use(AccessLogMiddleware(options.AccessLogQueue, options.PlayerAuthenticator))
	compress := gzip.Gzip(gzip.DefaultCompression)
	engine.Use(func(ctx context.Context, c *app.RequestContext) {
		// 与静态路由使用同一份规范化路径，避免代理或 URL 转义引发二次压缩。
		if !bytes.HasPrefix(c.Path(), []byte("/assets/")) {
			compress(ctx, c)
		}
	})
	// 采样可能长时间占用 CPU，主动启用时也只允许在回环地址上调试。
	host, _, _ := net.SplitHostPort(addr)
	if os.Getenv("LONG_PPROF") == "1" && net.ParseIP(host).IsLoopback() {
		pprof.Register(engine)
	}
	registerRoutes(engine.Engine, options)
	return engine
}

// 发布验收期间只放行静态页面与探针。放行后不再为每次请求访问文件系统。
func waitForDeployment(marker string) app.HandlerFunc {
	var accepted atomic.Bool
	return func(_ context.Context, c *app.RequestContext) {
		if accepted.Load() || !bytes.HasPrefix(c.Path(), []byte("/api/")) {
			return
		}
		if _, err := os.Stat(marker); os.IsNotExist(err) {
			accepted.Store(true)
			return
		}
		if c.IsGet() {
			switch string(c.Path()) {
			case "/api/health", "/api/ready", "/api/rooms":
				return
			}
		}
		c.Header("Retry-After", "2")
		writeJSON(c, 503, map[string]string{"error": "DEPLOYING"})
		c.Abort()
	}
}
