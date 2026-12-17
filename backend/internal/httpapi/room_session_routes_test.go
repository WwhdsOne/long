package httpapi

import (
	"bytes"
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/alicebob/miniredis/v2"
	"github.com/redis/go-redis/v9"

	"long/internal/admin"
	"long/internal/config"
	"long/internal/core"
)

type httpRoomRunner map[string]bool

func (r httpRoomRunner) OpenRoom(_ context.Context, id string) error  { r[id] = true; return nil }
func (r httpRoomRunner) CloseRoom(_ context.Context, id string) error { delete(r, id); return nil }
func (r httpRoomRunner) Ready(_ context.Context, id string) bool      { return r[id] }

func roomRouteHandler(t *testing.T) (http.Handler, *core.Store, *redis.Client) {
	t.Helper()
	return roomRouteHandlerWithPublisher(t, nil)
}

func roomRouteHandlerWithPublisher(t *testing.T, publisher ChangePublisher) (http.Handler, *core.Store, *redis.Client) {
	t.Helper()
	ctx := t.Context()
	db := miniredis.RunT(t)
	client := redis.NewClient(&redis.Options{Addr: db.Addr()})
	t.Cleanup(func() { _ = client.Close() })
	store := core.NewStore(client, "room-http:", core.StoreOptions{Room: core.RoomConfig{Count: 1, DefaultRoom: "1"}}, nil)
	if _, err := store.ActivateBossInRoom(ctx, "1", core.BossUpsert{ID: "b", Parts: []core.BossPart{{Type: core.PartTypeSoft, MaxHP: 100, CurrentHP: 100, Alive: true}}}); err != nil {
		t.Fatal(err)
	}
	store.SetRoomLifecycle(httpRoomRunner{"1": true})
	if _, err := store.OpenRoomIDs(ctx); err != nil {
		t.Fatal(err)
	}
	handler := NewHandler(Options{Store: store, ChangePublisher: publisher, Broadcaster: &mockBroadcaster{}, AdminAuthenticator: admin.NewAuthenticator(admin.Config{Username: "admin", Password: "secret", SessionSecret: "room-secret"}), PlayerAuthenticator: &mockPlayerAuthenticator{verifyNickname: "阿明"}})
	return handler, store, client
}

func requestRoom(t *testing.T, h http.Handler, method, path string, cookie *http.Cookie, payload any, status int, output any) {
	t.Helper()
	data, err := json.Marshal(payload)
	if err != nil {
		t.Fatal(err)
	}
	req := httptest.NewRequest(method, path, bytes.NewReader(data))
	req.Header.Set("Content-Type", "application/json")
	if cookie != nil {
		req.AddCookie(cookie)
	}
	response := httptest.NewRecorder()
	h.ServeHTTP(response, req)
	if response.Code != status {
		t.Fatalf("%s %s 期望状态 %d，实际 %d，内容 %s", method, path, status, response.Code, response.Body)
	}
	if output != nil {
		if err = json.Unmarshal(response.Body.Bytes(), output); err != nil {
			t.Fatalf("%s 响应异常 %s %v", path, response.Body, err)
		}
	}
}

func TestRoomSessionRoutesRejectUnauthorizedAndStaleChoices(t *testing.T) {
	publisher := &mockChangePublisher{}
	handler, store, client := roomRouteHandlerWithPublisher(t, publisher)
	ctx := t.Context()
	player := &http.Cookie{Name: playerSessionCookieName, Value: "player-token"}
	var guest core.RoomSessionView
	requestRoom(t, handler, "GET", "/api/rooms/session", nil, nil, 200, &guest)
	for _, path := range []string{"/api/rooms", "/api/rooms/session"} {
		requestRoom(t, handler, "GET", path+"?nickname=阿明", nil, nil, 401, nil)
		requestRoom(t, handler, "GET", path+"?nickname=他人", player, nil, 401, nil)
		requestRoom(t, handler, "GET", path+"?nickname=阿明", player, nil, 200, nil)
	}
	if guest.CurrentRoomID != "hall" || guest.Session != nil || guest.ServerTime <= 0 {
		t.Fatalf("访客状态 %+v", guest)
	}
	join := map[string]string{"roomId": "1", "nickname": "他人"}
	requestRoom(t, handler, "POST", "/api/rooms/join", nil, join, 401, nil)
	var joined struct {
		core.RoomSessionView
		Rooms []core.RoomStatus `json:"rooms"`
	}
	requestRoom(t, handler, "POST", "/api/rooms/join", player, join, 200, &joined)
	checkMembership := func(room string) {
		t.Helper()
		if len(publisher.changes) == 0 {
			t.Fatal("入房和离房应刷新房间目录")
		}
		event := publisher.changes[len(publisher.changes)-1]
		if event.Type != "room_membership_changed" || event.BroadcastUserAll || event.Nickname != "阿明" || event.RoomID != room {
			t.Fatalf("个人资料应只刷新已验证的当事人，收到 %+v", event)
		}
		publisher.changes = nil
	}
	checkMembership("1")
	if joined.Session == nil || joined.Session.RoomID != "1" || joined.Session.BossID != "b" || joined.Session.Phase != "fighting" || joined.ServerTime <= 0 || joined.Rooms[0].MemberCount != 1 {
		t.Fatalf("入房响应 %+v", joined)
	}
	if v, err := store.GetRoomSession(ctx, "他人"); err != nil || v.Session != nil {
		t.Fatal("客户端伪造了入房身份")
	}
	var rooms core.RoomSessionView
	requestRoom(t, handler, "GET", "/api/rooms", player, nil, 200, &rooms)
	if rooms.Session == nil || rooms.Session.SessionID != joined.Session.SessionID || rooms.ServerTime <= 0 {
		t.Fatalf("大厅缺少活动会话 %+v", rooms)
	}
	var failure map[string]string
	requestRoom(t, handler, "POST", "/api/rooms/join", player, map[string]string{"roomId": "hall"}, 409, &failure)
	if failure["error"] != "BATTLE_LOCKED" {
		t.Fatal(failure)
	}
	boss, err := store.GetCurrentBossForRoom(ctx, "1")
	if err != nil {
		t.Fatal(err)
	}
	boss.DefeatedAt = time.Now().Unix()
	if err = client.HSet(ctx, "room-http:boss:current:1", "status", "defeated", "current_hp", 0, "defeated_at", boss.DefeatedAt).Err(); err != nil {
		t.Fatal(err)
	}
	if err = store.BeginRoomIntermission(ctx, boss); err != nil {
		t.Fatal(err)
	}
	var view core.RoomSessionView
	requestRoom(t, handler, "GET", "/api/rooms/session", player, nil, 200, &view)
	if view.Session == nil || view.Session.WindowID == "" || view.Session.DeadlineAt-view.Session.StartedAt != 30000 || !view.Session.SettlementPending {
		t.Fatalf("场间窗口 %+v", view.Session)
	}
	choice := core.RoomChoice{SessionID: view.Session.SessionID, WindowID: view.Session.WindowID, MembershipVersion: view.Session.MembershipVersion, CommandID: "choose", Choice: "continue"}
	requestRoom(t, handler, "POST", "/api/rooms/choice", nil, choice, 401, nil)
	// 单只手动 Boss 没有后续循环，不能选择继续。
	requestRoom(t, handler, "POST", "/api/rooms/choice", player, choice, 409, &failure)
	if failure["error"] != "WINDOW_CLOSED" {
		t.Fatal(failure)
	}
	choice.Choice = "exit"
	choice.MembershipVersion = "older"
	requestRoom(t, handler, "POST", "/api/rooms/choice", player, choice, 409, nil)
	choice.MembershipVersion = view.Session.MembershipVersion
	for range 2 {
		var exited core.RoomSessionView
		requestRoom(t, handler, "POST", "/api/rooms/choice", player, choice, 200, &exited)
		checkMembership("hall")
		if exited.CurrentRoomID != "hall" || exited.Session != nil {
			t.Fatalf("离房失败 %+v", exited)
		}
	}
}

func TestRoomSessionSettlementVisibleOnlyToAdmin(t *testing.T) {
	handler, _, client := roomRouteHandler(t)
	if err := client.HSet(t.Context(), "room-http:room:control:1",
		"reward_boss", "reward-instance", "reward_state", "retrying", "reward_failure", "grant",
		"reward_total", 3, "reward_granted", 2, "operation_id", "private-command",
		"desired", 0, "state", "failed", "error", "内部状态错误").Err(); err != nil {
		t.Fatal(err)
	}
	var public struct {
		Rooms []map[string]any `json:"rooms"`
	}
	requestRoom(t, handler, "GET", "/api/rooms", nil, nil, 200, &public)
	if len(public.Rooms) != 1 {
		t.Fatal("公开房间列表丢失")
	}
	for _, name := range []string{"settlement", "operationId", "lastError", "reward_boss", "reward_failure"} {
		if _, exposed := public.Rooms[0][name]; exposed {
			t.Fatalf("大厅泄露后台字段 %s", name)
		}
	}
	requestRoom(t, handler, "GET", "/api/admin/rooms", nil, nil, 401, nil)
	var adminRooms []adminRoomView
	requestRoom(t, handler, "GET", "/api/admin/rooms", mustAdminLoginCookie(t, handler), nil, 200, &adminRooms)
	if len(adminRooms) != 1 || adminRooms[0].OperationID != "private-command" || adminRooms[0].LastError != "内部状态错误" {
		t.Fatalf("后台房间信息不完整 %+v", adminRooms)
	}
	if status := adminRooms[0].Settlement; status == nil || status.State != "retrying" || status.Failure != "grant" ||
		status.BossID != "reward-instance" || !status.CountsKnown || status.Qualified != 3 || status.Granted != 2 {
		t.Fatalf("后台结算信息无效 %+v", status)
	}
}

func TestRoomSessionAdminLifecycleHTTP(t *testing.T) {
	handler, _, _ := roomRouteHandler(t)
	adminCookie := mustAdminLoginCookie(t, handler)
	command := map[string]string{"displayName": "新房间", "commandId": "create-room"}
	requestRoom(t, handler, "POST", "/api/admin/rooms", nil, command, 401, nil)
	var room adminRoomView
	for range 2 {
		requestRoom(t, handler, "POST", "/api/admin/rooms", adminCookie, command, 200, &room)
	}
	if room.ID != "2" || room.Generation != "1" || room.Open || room.State != "closed" || room.DisplayName != "新房间" {
		t.Fatal(room)
	}
	path := "/api/admin/rooms/2/desired-state"
	open := map[string]any{"expectedGeneration": "1", "commandId": "open-room"}
	requestRoom(t, handler, "PUT", path, adminCookie, open, 400, nil)
	open["open"] = true
	requestRoom(t, handler, "PUT", path, nil, open, 401, nil)
	requestRoom(t, handler, "PUT", path, adminCookie, open, 200, &room)
	if room.Generation != "2" || !room.Open || room.State != "open" {
		t.Fatal(room)
	}
	closeRoom := map[string]any{"expectedGeneration": "1", "commandId": "close-room", "open": false}
	var failure map[string]string
	requestRoom(t, handler, "PUT", path, adminCookie, closeRoom, 409, &failure)
	if failure["error"] != "ROOM_GENERATION_CONFLICT" {
		t.Fatal(failure)
	}
	closeRoom["expectedGeneration"] = "2"
	requestRoom(t, handler, "PUT", path, adminCookie, closeRoom, 200, &room)
	if room.Generation != "3" || room.Open || room.State != "closed" {
		t.Fatal(room)
	}
}

func TestRoomSessionAdminRuntimeConfigOnlyShowsSafeFields(t *testing.T) {
	handler, _, _ := roomRouteHandler(t)
	t.Setenv("LONG_CONFIG_FILE", "")
	t.Setenv("CONSUL_ADDR", "localhost")
	t.Setenv("CONSUL_CONFIG_KEY", "test")
	cfg := config.Config{
		Redis:    config.RedisConfig{Password: "masked-redis"},
		Log:      config.LogConfig{Level: "warn"},
		Realtime: config.RealtimeConfig{DebounceMs: 71},
		AntiScript: config.AntiScriptConfig{ClickRateLimit: config.AntiScriptClickRateLimitConfig{
			NicknameWhitelist: []string{"masked-nickname"},
			Rules:             []config.RateLimitWindowConfig{{Window: 2 * time.Second, Limit: 16}},
		}},
	}
	ctx, cancel := context.WithCancel(t.Context())
	cancel()
	config.WatchRuntime(ctx, cfg, nil, nil)
	path := "/api/admin/config/runtime"
	requestRoom(t, handler, "GET", path, nil, nil, 401, nil)
	requestRoom(t, handler, "GET", path, &http.Cookie{Name: playerSessionCookieName, Value: "player-token"}, nil, 401, nil)
	var output json.RawMessage
	requestRoom(t, handler, "GET", path, mustAdminLoginCookie(t, handler), nil, 200, &output)
	body := string(output)
	if strings.Contains(body, "masked") || !strings.Contains(body, `"windowMs":2000`) || !strings.Contains(body, `"debounceMs":71`) || !strings.Contains(body, `"logLevel":"warn"`) {
		t.Fatal("未正确隔离敏感配置或热更新字段错误")
	}
}

func TestRoomTicketRequiresVerifiedSession(t *testing.T) {
	handler, store, _ := roomRouteHandler(t)
	path := "/api/rooms/battle-ticket"
	requestRoom(t, handler, "POST", path, nil, map[string]string{"nickname": "阿明"}, http.StatusUnauthorized, nil)
	player := &http.Cookie{Name: playerSessionCookieName, Value: "player-token"}
	requestRoom(t, handler, "POST", path, player, nil, http.StatusBadRequest, nil)
	store.EnableDirectBattles(nil, MarshalBattleBoss, nil)
	requestRoom(t, handler, "POST", path, player, map[string]string{"roomId": "1", "sessionId": "伪造会话"}, http.StatusConflict, nil)
	response := httptest.NewRecorder()
	req := httptest.NewRequest("POST", path, nil)
	handler.ServeHTTP(response, req)
	if got := response.Header().Get("Cache-Control"); got != "no-store" {
		t.Fatalf("票据响应不应进入缓存 %q", got)
	}
}
