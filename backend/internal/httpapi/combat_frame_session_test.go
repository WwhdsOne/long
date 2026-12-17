package httpapi

import (
	"context"
	"fmt"
	"strings"
	"testing"
	"time"

	"github.com/hertz-contrib/websocket"

	"long/internal/core"
	"long/internal/events"
	"long/internal/realtimepb"
)

type roomButtonStore struct {
	*mockStore
	click        core.RoomClick
	target, name string
	calls        int
	err          error
}

func (m *roomButtonStore) ClickRoomButton(_ context.Context, slug, nickname string, request core.RoomClick) (core.ClickResult, error) {
	m.target, m.name, m.click = slug, nickname, request
	m.calls++
	return core.ClickResult{Delta: 1, RoomID: request.RoomID, Replayed: m.calls > 1, UserStats: core.UserStats{ClickCount: 9007199254740993}}, m.err
}

func runCombatHello(t *testing.T, s *realtimeSession, compact bool) []byte {
	t.Helper()
	raw := fmt.Sprintf(`{"type":"hello","nickname":"伪造昵称","combatV2":%t}`, compact)
	messages := captureRealtimeMessages(t, func(send func(realtimeOutboundFrame) error) error {
		return s.handleMessage(t.Context(), websocket.TextMessage, []byte(raw), send)
	})
	if len(messages) == 0 {
		t.Fatal("缺少快照")
	}
	return messages[0]
}
func sendCombatClick(t *testing.T, s *realtimeSession, payload *realtimepb.ClickRequest) []byte {
	t.Helper()
	data, err := packRealtimeBinaryMessage(realtimeBinaryTypeClickRequest, payload)
	if err != nil {
		t.Fatal(err)
	}
	messages := captureRealtimeMessages(t, func(send func(realtimeOutboundFrame) error) error {
		return s.handleMessage(t.Context(), websocket.BinaryMessage, data, send)
	})
	if len(messages) != 1 {
		t.Fatalf("预期只有一个点击回执，实际 %d", len(messages))
	}
	return messages[0]
}
func validRoomClick() *realtimepb.ClickRequest {
	return &realtimepb.ClickRequest{RoomId: "2", BossId: "boss-2", SessionId: "current-session", SlotPlusOne: 12, ComboCount: 3, CommandId: fmt.Sprintf("%d.12345678-abcd-4abc-9876-123456789123", time.Now().UnixMilli())}
}

func TestCombatSessionHandshakeClickAndRecovery(t *testing.T) {
	hub := events.NewHub()
	db := &roomButtonStore{mockStore: &mockStore{snapshot: core.Snapshot{RoomID: "2", TotalVotes: 9007199254740993, Boss: &core.Boss{ID: "boss-2", CurrentHP: 9007199254740993, MaxHP: 9007199254740993, Status: "active"}}}}
	publisher := &dispatchingChangePublisher{}
	detector := &mockClickRiskDetector{hit: true}
	risk := &mockAccountRiskManager{}
	session := newRealtimeSession(realtimeSessionOptions{
		store: db, stateView: db, hub: hub, changePublisher: publisher, combatV2Requested: true,
		authenticatorEnabled: true, authenticatedNickname: "小明", clickRiskDetector: detector, accountRisk: risk,
	})
	defer session.close()
	hello := string(runCombatHello(t, session, true))
	if !session.combatV2 || !strings.Contains(hello, `"combatV2":true`) || !strings.Contains(hello, `"serverTime":`) ||
		!strings.Contains(hello, `"totalVotes":"9007199254740993"`) || !strings.Contains(hello, `"currentHp":"9007199254740993"`) {
		t.Fatalf("握手快照不完整 %s", hello)
	}
	request := validRoomClick()
	for range 2 {
		reply := decodeRealtimeBinaryClickAckForTest(t, sendCombatClick(t, session, request))
		if reply.CommandId != request.CommandId || reply.GetButton().GetKey() != "boss-part:1-2" || reply.UserDelta != nil || reply.ClickCount != 9007199254740993 {
			t.Fatalf("回执标识错误 %v", reply)
		}
	}
	if db.calls != 2 || db.name != "小明" || db.target != "boss-part:1-2" || db.click.BossID != "boss-2" || db.click.RoomID != "2" || db.click.CommandID != request.CommandId || db.click.SessionID != request.SessionId {
		t.Fatalf("V2 攻击目标或身份错误 %+v", db)
	}
	if len(risk.recorded) != 2 || len(publisher.changes) != 1 || db.lastClickNickname != "" {
		t.Fatal("V2 必须复用风控，且不得重复广播或改走普通点击")
	}
	messages := captureRealtimeMessages(t, func(send func(realtimeOutboundFrame) error) error {
		return session.writeUpdate(t.Context(), events.ServerEvent{Resync: true}, send)
	})
	if len(messages) == 0 || !strings.Contains(string(messages[0]), `"type":"snapshot"`) || !session.combatV2 {
		t.Fatal("积压补快照应保留协商结果")
	}
}

func TestCombatOnlineCountSharedBetweenProtocols(t *testing.T) {
	hub := events.NewHub()
	updates, cancel := hub.SubscribeWebSocket("甲")
	defer cancel()
	event := <-updates
	first, ok, err := realtimeMessageForClient(event, true)
	if !ok || err != nil || first.messageType != websocket.TextMessage || !strings.Contains(string(first.payload), `"count":1`) {
		t.Fatalf("在线人数必须保留文本帧，实际 %s，错误 %v", first.payload, err)
	}
	second, ok, err := realtimeMessageForClient(event, false)
	if !ok || err != nil || &first.payload[0] != &second.payload[0] {
		t.Fatal("同一个在线人数事件应共用字节")
	}
}

func TestCombatSessionRejectsInvalidOrUnnegotiatedClicks(t *testing.T) {
	for _, test := range []struct{ url, hello bool }{{false, false}, {true, false}, {false, true}} {
		db := &roomButtonStore{mockStore: &mockStore{}}
		s := newRealtimeSession(realtimeSessionOptions{store: db, stateView: db, combatV2Requested: test.url})
		runCombatHello(t, s, test.hello)
		if s.combatV2 {
			t.Fatal("单边声明不能启用 V2")
		}
		response := decodeRealtimeMessage[realtimeErrorMessage](t, sendCombatClick(t, s, validRoomClick()))
		if response.Code != realtimeErrorCodeInvalidRequest || db.calls != 0 || db.lastClickNickname != "" {
			t.Fatalf("未协商 V2 被误受理 %+v", response)
		}
	}
	db := &roomButtonStore{mockStore: &mockStore{}}
	s := newRealtimeSession(realtimeSessionOptions{store: db, stateView: db, combatV2Requested: true})
	runCombatHello(t, s, true)
	for _, edit := range []func(*realtimepb.ClickRequest){
		func(r *realtimepb.ClickRequest) { r.SlotPlusOne = 0 }, func(r *realtimepb.ClickRequest) { r.SlotPlusOne = 26 },
		func(r *realtimepb.ClickRequest) { r.Slug = "boss-part:0-1" }, func(r *realtimepb.ClickRequest) { r.CommandId = "" },
		func(r *realtimepb.ClickRequest) { r.RoomId = "hall" }, func(r *realtimepb.ClickRequest) { r.BossId = "" },
		func(r *realtimepb.ClickRequest) { r.ComboCount = -1 },
		func(r *realtimepb.ClickRequest) { r.SessionId = "" }, func(r *realtimepb.ClickRequest) { r.SessionId = " " },
	} {
		request := validRoomClick()
		edit(request)
		if reply := decodeRealtimeMessage[realtimeErrorMessage](t, sendCombatClick(t, s, request)); reply.Code != realtimeErrorCodeInvalidRequest {
			t.Fatalf("非法攻击未拦截 %v", request)
		}
	}
	if db.lastClickNickname != "" || db.calls > 0 {
		t.Fatal("无效点击触发了伤害")
	}
	unsupported := newRealtimeSession(realtimeSessionOptions{store: db.mockStore, stateView: db, combatV2Requested: true})
	runCombatHello(t, unsupported, true)
	response := decodeRealtimeMessage[realtimeErrorMessage](t, sendCombatClick(t, unsupported, validRoomClick()))
	if response.Code != "ROOM_START_FAILED" || db.lastClickNickname != "" {
		t.Fatal("不可回退重放")
	}
}

func TestCombatSessionRoomErrors(t *testing.T) {
	db := &roomButtonStore{mockStore: &mockStore{}}
	s := newRealtimeSession(realtimeSessionOptions{store: db, stateView: db, combatV2Requested: true})
	runCombatHello(t, s, true)
	for err, want := range map[error]string{
		core.ErrRoomGenerationConflict: "ROOM_GENERATION_CONFLICT",
		core.ErrBattleLocked:           "BATTLE_LOCKED", core.ErrRoomCommandConflict: "ROOM_COMMAND_CONFLICT",
		core.ErrRoomStartFailed: "ROOM_START_FAILED", core.ErrRoomNotJoinable: "ROOM_NOT_JOINABLE",
	} {
		db.err = err
		request := validRoomClick()
		reply := decodeRealtimeMessage[realtimeErrorMessage](t, sendCombatClick(t, s, request))
		if reply.Code != want || reply.CommandID != request.CommandId || reply.Message == "" {
			t.Fatalf("错误没有绑定原攻击 %+v", reply)
		}
	}
}
