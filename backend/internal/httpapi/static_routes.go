package httpapi

import (
	"context"
	"io/fs"
	"mime"
	"path/filepath"
	"strconv"
	"strings"
	"sync"

	"github.com/cloudwego/hertz/pkg/app"
	"github.com/cloudwego/hertz/pkg/protocol/consts"
	"github.com/cloudwego/hertz/pkg/route"

	publicfs "long"
)

func registerRealtimeRoutes(router route.IRouter, options Options) {
	if options.Events != nil {
		router.GET("/api/events", options.Events)
	}
	if options.RealtimeHub != nil {
		router.GET("/api/ws", newRealtimeSocketHandler(options))
	}
}

// Vite 文件名带内容哈希。每个实际用到的版本只从嵌入资源读取一次。
type builtAsset struct {
	contentType string
	raw, br, gz func() ([]byte, error)
}

func builtAssets(root fs.FS) map[string]builtAsset {
	files, _ := fs.ReadDir(root, "assets")
	assets := make(map[string]builtAsset)
	read := func(path string) func() ([]byte, error) {
		return sync.OnceValues(func() ([]byte, error) { return fs.ReadFile(root, path) })
	}
	for _, file := range files {
		path := "assets/" + file.Name()
		ext := filepath.Ext(path)
		if file.IsDir() || ext == ".gz" || ext == ".br" {
			continue
		}
		asset := builtAsset{contentType: mime.TypeByExtension(ext), raw: read(path)}
		if ext == ".js" || ext == ".css" {
			asset.br, asset.gz = read(path+".br"), read(path+".gz")
		}
		assets["/"+path] = asset
	}
	return assets
}

func assetEncoding(header string) string {
	br, gz, wildcard, identity := -1.0, -1.0, -1.0, -1.0
	for entry := range strings.SplitSeq(header, ",") {
		name, param, hasQ := strings.Cut(entry, ";")
		q := 1.0
		if hasQ {
			k, v, ok := strings.Cut(strings.TrimSpace(param), "=")
			value, err := strconv.ParseFloat(strings.TrimSpace(v), 64)
			if !ok || !strings.EqualFold(strings.TrimSpace(k), "q") || err != nil || !(value >= 0 && value <= 1) {
				value = 0
			}
			q = value
		}
		switch strings.ToLower(strings.TrimSpace(name)) {
		case "br":
			br = q
		case "gzip":
			gz = q
		case "identity":
			identity = q
		case "*":
			wildcard = q
		}
	}
	if br < 0 {
		br = wildcard
	}
	if gz < 0 {
		gz = wildcard
	}
	if identity > max(br, gz, 0) {
		return ""
	}
	if br > 0 && br >= gz {
		return "br"
	}
	if gz > 0 {
		return "gzip"
	}
	if identity == 0 || identity < 0 && wildcard == 0 {
		return "none"
	}
	return ""
}

func (a builtAsset) serve(c *app.RequestContext) {
	if a.raw == nil {
		c.AbortWithStatus(consts.StatusNotFound)
		return
	}
	read := a.raw
	encoding := ""
	if a.br != nil {
		c.Header("Vary", "Accept-Encoding")
		encoding = assetEncoding(c.Request.Header.Get("Accept-Encoding"))
		switch encoding {
		case "br":
			read = a.br
		case "gzip":
			read = a.gz
		case "none":
			c.AbortWithStatus(consts.StatusNotAcceptable)
			return
		}
	}
	data, err := read()
	if err != nil {
		c.AbortWithStatus(consts.StatusNotFound)
		return
	}
	if encoding != "" {
		c.Header("Content-Encoding", encoding)
	}
	c.Header("Content-Type", a.contentType)
	c.Header("Cache-Control", "public, max-age=31536000, immutable")
	c.Response.SetBodyRaw(data)
}

func registerStaticRoutes(engine *route.Engine, _ Options) {
	root, err := fs.Sub(publicfs.FS, "public")
	if err != nil {
		return
	}
	assets := builtAssets(root)
	index, _ := fs.ReadFile(root, "index.html")
	page := func(_ context.Context, c *app.RequestContext) {
		if len(index) == 0 {
			c.AbortWithStatus(consts.StatusNotFound)
			return
		}
		c.Header("Content-Type", "text/html; charset=utf-8")
		c.Header("Cache-Control", "no-cache")
		c.Response.SetBodyRaw(index)
	}
	engine.GET("/", page)
	serve := func(ctx context.Context, c *app.RequestContext) {
		path := string(c.Path())
		switch {
		case strings.HasPrefix(path, "/assets/"):
			assets[path].serve(c)
		case strings.HasPrefix(path, "/api/"), path == "/api", strings.HasPrefix(path, "/debug/pprof"):
			c.AbortWithStatus(consts.StatusNotFound)
		case path == "/index.html":
			page(ctx, c)
		default:
			name := strings.TrimPrefix(path, "/")
			if !fs.ValidPath(name) || filepath.Ext(name) == "" {
				page(ctx, c)
				return
			}
			data, err := fs.ReadFile(root, name)
			if err != nil {
				c.AbortWithStatus(consts.StatusNotFound)
				return
			}
			c.Header("Content-Type", mime.TypeByExtension(filepath.Ext(name)))
			c.Response.SetBodyRaw(data)
		}
	}
	engine.GET("/*filepath", serve)
	engine.HEAD("/", page)
	engine.HEAD("/*filepath", serve)
	engine.NoRoute(func(_ context.Context, c *app.RequestContext) {
		c.AbortWithStatus(consts.StatusNotFound)
	})
}
