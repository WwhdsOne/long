package httpapi

import (
	"bytes"
	"compress/gzip"
	"io"
	"io/fs"
	"strings"
	"testing"

	"github.com/cloudwego/hertz/pkg/common/ut"
	publicfs "long"
)

func entryJS(t testing.TB) string {
	t.Helper()
	names, err := fs.Glob(publicfs.FS, "public/assets/index-*.js")
	if err != nil || len(names) != 1 {
		t.Fatalf("缺少唯一入口脚本，请先执行 make build %v %v", names, err)
	}
	return strings.TrimPrefix(names[0], "public")
}

func TestBuiltAsset(t *testing.T) {
	h := newNativeTestHandler(Options{})
	path := entryJS(t)
	original, err := publicfs.FS.ReadFile("public" + path)
	if err != nil {
		t.Fatal(err)
	}
	for _, tc := range []struct{ header, want string }{
		{"", ""}, {"gzip", "gzip"}, {"gzip, deflate, br, zstd", "br"}, {"Br; q=0.2, GZIP; q=1", "gzip"},
		{"gzip;q=0, br;q=0", ""}, {"br;q=0, *;q=0.5", "gzip"}, {"notgzip", ""}, {"gzip, br;q=nan", "gzip"},
		{"br;q=0.5, identity;q=1", ""},
	} {
		resp := performJSONRequest(t, h, "GET", path+"?v=2", "", ut.Header{Key: "Accept-Encoding", Value: tc.header})
		if resp.StatusCode() != 200 || resp.Header.Get("Content-Encoding") != tc.want ||
			resp.Header.Get("Vary") != "Accept-Encoding" || !strings.Contains(resp.Header.Get("Cache-Control"), "immutable") ||
			!strings.Contains(resp.Header.Get("Content-Type"), "javascript") {
			t.Fatalf("静态文件协商失败 %q 实际编码 %q 缓存 %q", tc.header, resp.Header.Get("Content-Encoding"), resp.Header.Get("Cache-Control"))
		}
		body := resp.Body()
		switch tc.want {
		case "gzip":
			r, err := gzip.NewReader(bytes.NewReader(body))
			if err != nil {
				t.Fatal(err)
			}
			body, err = io.ReadAll(r)
			if err != nil {
				t.Fatal(err)
			}
			if err = r.Close(); err != nil {
				t.Fatal(err)
			}
		case "br":
			originalBR, err := publicfs.FS.ReadFile("public" + path + ".br")
			if err != nil || !bytes.Equal(body, originalBR) {
				t.Fatal("响应与预压缩产物不同", err)
			}
			continue
		}
		if !bytes.Equal(body, original) {
			t.Fatal("脚本内容不匹配")
		}
	}
	for _, header := range []string{"*;q=0", "br;q=0,identity;q=0"} {
		r := performJSONRequest(t, h, "GET", path, "", ut.Header{Key: "Accept-Encoding", Value: header})
		if r.StatusCode() != 406 {
			t.Fatal("客户端拒绝可用格式", header)
		}
	}
	for _, p := range []string{path + ".br", path + ".gz", "/assets/missing-ABCDEF12.js", "/api/missing", "/debug/pprof/"} {
		if r := performJSONRequest(t, h, "GET", p, ""); r.StatusCode() != 404 || strings.Contains(r.Header.Get("Cache-Control"), "immutable") {
			t.Fatal(p, r.StatusCode())
		}
	}
	for _, p := range []string{"/", "/admin", "/index.html", "/internal/battle-fx-gallery"} {
		r := performJSONRequest(t, h, "GET", p, "")
		if r.StatusCode() != 200 || r.Header.Get("Cache-Control") != "no-cache" || !bytes.Contains(r.Body(), []byte(path)) {
			t.Fatal("入口页面应重新验证", p)
		}
	}
}

func BenchmarkEntryJS(b *testing.B) {
	h := newNativeTestHandler(Options{})
	path := entryJS(b)
	for _, header := range []string{"gzip", "gzip, br", "identity"} {
		b.Run(header, func(b *testing.B) {
			ctx := h.engine.NewContext()
			b.ReportAllocs()
			for b.Loop() {
				ctx.Reset()
				ctx.Request.SetMethod("GET")
				ctx.Request.SetRequestURI(path)
				ctx.Request.Header.Set("Accept-Encoding", header)
				h.engine.ServeHTTP(b.Context(), ctx)
				if ctx.Response.StatusCode() != 200 || len(ctx.Response.Body()) == 0 {
					b.Fatal(ctx.Response.StatusCode())
				}
			}
			b.ReportMetric(float64(len(ctx.Response.Body())), "wire-B")
		})
	}
}
