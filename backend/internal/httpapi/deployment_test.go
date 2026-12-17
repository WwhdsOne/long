package httpapi

import (
	"os"
	"path/filepath"
	"testing"
)

func TestDeploymentBlocksPlayerTrafficUntilAccepted(t *testing.T) {
	root := t.TempDir()
	t.Setenv("LONG_ROOM_ROOT", root)
	marker := filepath.Join(root, "deploying")
	if err := os.WriteFile(marker, nil, 0600); err != nil {
		t.Fatal(err)
	}
	handler := newNativeTestHandler(Options{Store: &mockStore{}})
	for _, req := range []struct{ method, path string }{
		{"POST", "/api/rooms/join"}, {"GET", "/api/ws"}, {"POST", "/api/admin/rooms"},
		{"GET", "/api/events"}, {"GET", "/api/online-count"}, {"GET", "/api/%77s"},
	} {
		resp := performJSONRequest(t, handler, req.method, req.path, "")
		if resp.StatusCode() != 503 || string(resp.Header.Peek("Retry-After")) == "" {
			t.Fatalf("验收期间放行了 %s，状态码 %d", req.path, resp.StatusCode())
		}
	}
	for _, path := range []string{"/api/health", "/api/rooms"} {
		if resp := performJSONRequest(t, handler, "GET", path, ""); resp.StatusCode() != 200 {
			t.Fatalf("验收期间无法检查 %s，状态码 %d", path, resp.StatusCode())
		}
	}
	if err := os.Remove(marker); err != nil {
		t.Fatal(err)
	}
	if resp := performJSONRequest(t, handler, "GET", "/api/online-count", ""); resp.StatusCode() != 200 {
		t.Fatalf("验收完成仍不能接单 %d", resp.StatusCode())
	}
}
