package httpapi

import (
	"crypto/tls"
	"net"
	"os"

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
	engine.Use(AccessLogMiddleware(options.AccessLogQueue, options.PlayerAuthenticator))
	engine.Use(gzip.Gzip(gzip.DefaultCompression))
	// 采样可能长时间占用 CPU，主动启用时也只允许在回环地址上调试。
	host, _, _ := net.SplitHostPort(addr)
	if os.Getenv("LONG_PPROF") == "1" && net.ParseIP(host).IsLoopback() {
		pprof.Register(engine)
	}
	registerRoutes(engine.Engine, options)
	return engine
}
