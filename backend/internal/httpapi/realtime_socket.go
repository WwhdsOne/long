package httpapi

import (
	"context"
	"encoding/json"
	"strings"
	"time"

	"github.com/bytedance/sonic"
	"github.com/cloudwego/hertz/pkg/app"
	"github.com/hertz-contrib/websocket"

	"long/internal/core"
	"long/internal/events"
)

const (
	realtimeMessageTypeHello       = "hello"
	realtimeMessageTypeClick       = "click"
	realtimeMessageTypeSyncRequest = "sync_request"
	realtimeMessageTypePing        = "ping"

	realtimeMessageTypeSnapshot    = "snapshot"
	realtimeMessageTypePublicDelta = "public_delta"
	realtimeMessageTypePublicMeta  = "public_meta"
	realtimeMessageTypeUserDelta   = "user_delta"
	realtimeMessageTypeRoomState   = "room_state"
	realtimeMessageTypeOnlineCount = "online_count"
	realtimeMessageTypeClickAck    = "click_ack"
	realtimeMessageTypeError       = "error"
	realtimeMessageTypePong        = "pong"

	realtimeErrorCodeInvalidMessage = "INVALID_MESSAGE"
	realtimeErrorCodeInvalidRequest = "INVALID_REQUEST"
	realtimeErrorCodeStateFetchFail = "STATE_FETCH_FAILED"
)

type realtimeClientMessage struct {
	CombatV2   bool   `json:"combatV2"`
	Type       string `json:"type"`
	RequestID  string `json:"requestId"`
	Nickname   string `json:"nickname"`
	Slug       string `json:"slug"`
	ComboCount int64  `json:"comboCount"`
}

type realtimeSnapshotMessage struct {
	CombatV2   bool                   `json:"combatV2,omitempty"`
	ServerTime int64                  `json:"serverTime"`
	Type       string                 `json:"type"`
	Public     realtimeSnapshotPublic `json:"public"`
	User       any                    `json:"user"`
	RoomState  core.RoomList          `json:"roomState"`
}

type realtimeSnapshotPublic struct {
	Epoch               int64                       `json:"epoch,omitempty"`
	TotalVotes          int64                       `json:"totalVotes"`
	Leaderboard         []core.LeaderboardEntry     `json:"leaderboard"`
	RoomID              string                      `json:"roomId,omitempty"`
	BossID              string                      `json:"bossId,omitempty"`
	BossVersion         int64                       `json:"bossVersion,omitempty"`
	BossStatic          *realtimeBossStaticPayload  `json:"bossStatic,omitempty"`
	BossRuntime         *realtimeBossRuntimePayload `json:"bossRuntime,omitempty"`
	AnnouncementVersion string                      `json:"announcementVersion,omitempty"`
}

type realtimeDeltaMessage struct {
	Type    string          `json:"type"`
	Payload json.RawMessage `json:"payload"`
}

type realtimeSnapshotUser struct {
	UserStats                          *core.UserStats     `json:"userStats,omitempty"`
	MyBossStats                        *core.BossUserStats `json:"myBossStats,omitempty"`
	MyBossKills                        int64               `json:"myBossKills"`
	TotalBossKills                     int64               `json:"totalBossKills"`
	RoomID                             string              `json:"roomId,omitempty"`
	Loadout                            core.Loadout        `json:"loadout"`
	CombatStats                        core.CombatStats    `json:"combatStats"`
	Gold                               int64               `json:"gold"`
	Stones                             int64               `json:"stones"`
	TalentPoints                       int64               `json:"talentPoints"`
	RecentRewards                      []core.Reward       `json:"recentRewards,omitempty"`
	EquippedBattleClickSkinID          string              `json:"equippedBattleClickSkinId,omitempty"`
	EquippedBattleClickCursorImagePath string              `json:"equippedBattleClickCursorImagePath,omitempty"`
}

type realtimeClickAckPayload struct {
	ClickCount           int64                     `json:"clickCount,omitempty"`
	CommandID            string                    `json:"commandId,omitempty"`
	Delta                int64                     `json:"delta"`
	Critical             bool                      `json:"critical"`
	BossDamage           int64                     `json:"bossDamage,omitempty"`
	MyBossDamage         int64                     `json:"myBossDamage,omitempty"`
	BossLeaderboardCount int                       `json:"bossLeaderboardCount,omitempty"`
	DamageType           string                    `json:"damageType,omitempty"`
	TalentEvents         []core.TalentTriggerEvent `json:"talentEvents,omitempty"`
	PartStateDeltas      []core.BossPartStateDelta `json:"partStateDeltas,omitempty"`
	TalentCombatState    *core.TalentCombatState   `json:"talentCombatState,omitempty"`
	UserDelta            *realtimeUserDelta        `json:"userDelta,omitempty"`
	Button               struct {
		Key string `json:"key"`
	} `json:"button"`
}

type realtimeUserDelta struct {
	Gold         *int64 `json:"gold,omitempty"`
	Stones       *int64 `json:"stones,omitempty"`
	TalentPoints *int64 `json:"talentPoints,omitempty"`
}

type realtimeClickAckMessage struct {
	Type    string                  `json:"type"`
	Payload realtimeClickAckPayload `json:"payload"`
}

type realtimeErrorMessage struct {
	CommandID string `json:"commandId,omitempty"`
	Type      string `json:"type"`
	Code      string `json:"code"`
	Message   string `json:"message"`
}

type realtimePongMessage struct {
	Type string `json:"type"`
}

type realtimeSessionOptions struct {
	combatV2Requested          bool
	stateView                  StateView
	store                      ButtonStore
	hub                        RealtimeHub
	changePublisher            ChangePublisher
	clickRiskDetector          ClickRiskDetector
	accountRisk                AccountRiskManager
	rateLimitNicknameWhitelist []string
	authenticatorEnabled       bool
	authenticatedNickname      string
	clientID                   string
}

type realtimeSession struct {
	combatV2Requested          bool
	combatV2                   bool
	stateView                  StateView
	store                      ButtonStore
	hub                        RealtimeHub
	changePublisher            ChangePublisher
	clickRiskDetector          ClickRiskDetector
	accountRisk                AccountRiskManager
	rateLimitNicknameWhitelist []string
	authenticatorEnabled       bool
	authenticatedNickname      string
	clientID                   string
	nickname                   string
	updates                    <-chan events.ServerEvent
	unsubscribe                func()
	lastActiveAt               time.Time
}

type realtimeInboundFrame struct {
	messageType int
	payload     []byte
}

type realtimeOutboundFrame struct {
	messageType int
	payload     []byte
}

func newRealtimeSession(options realtimeSessionOptions) *realtimeSession {
	return &realtimeSession{
		combatV2Requested:          options.combatV2Requested,
		stateView:                  options.stateView,
		store:                      options.store,
		hub:                        options.hub,
		changePublisher:            options.changePublisher,
		clickRiskDetector:          options.clickRiskDetector,
		accountRisk:                options.accountRisk,
		rateLimitNicknameWhitelist: append([]string(nil), options.rateLimitNicknameWhitelist...),
		authenticatorEnabled:       options.authenticatorEnabled,
		authenticatedNickname:      strings.TrimSpace(options.authenticatedNickname),
		clientID:                   strings.TrimSpace(options.clientID),
	}
}

func newRealtimeSocketHandler(options Options) app.HandlerFunc {
	upgrader := websocket.HertzUpgrader{
		CheckOrigin:       func(_ *app.RequestContext) bool { return true },
		EnableCompression: false,
	}

	return func(ctx context.Context, c *app.RequestContext) {
		authenticatedNickname := authenticatedPlayerNickname(ctx, c, options.PlayerAuthenticator)
		session := newRealtimeSession(realtimeSessionOptions{
			combatV2Requested:          c.Query("combat") == "v2",
			stateView:                  effectiveStateView(options),
			store:                      options.Store,
			hub:                        options.RealtimeHub,
			changePublisher:            options.ChangePublisher,
			clickRiskDetector:          options.ClickRiskDetector,
			accountRisk:                options.AccountRisk,
			rateLimitNicknameWhitelist: options.RateLimitNicknameWhitelist,
			authenticatorEnabled:       options.PlayerAuthenticator != nil,
			authenticatedNickname:      authenticatedNickname,
			clientID:                   clientIdentifier(c),
		})

		_ = upgrader.Upgrade(c, func(conn *websocket.Conn) {
			runRealtimeConnection(conn, session)
		})
	}
}

func effectiveStateView(options Options) StateView {
	if options.StateView != nil {
		return options.StateView
	}
	if stateView, ok := options.Store.(StateView); ok {
		return stateView
	}
	return nil
}

func runRealtimeConnection(conn *websocket.Conn, session *realtimeSession) {
	connectionCtx, cancel := context.WithCancel(context.Background())
	defer cancel()
	defer session.close()
	defer conn.Close()

	readCh := make(chan realtimeInboundFrame)
	readDone := make(chan struct{})
	conn.SetReadLimit(4096)
	send := func(message realtimeOutboundFrame) error {
		conn.SetWriteDeadline(time.Now().Add(5 * time.Second))
		return conn.WriteMessage(message.messageType, message.payload)
	}

	go func() {
		defer close(readDone)
		for {
			messageType, payload, err := conn.ReadMessage()
			if err != nil {
				return
			}
			select {
			case readCh <- realtimeInboundFrame{
				messageType: messageType,
				payload:     payload,
			}:
			case <-connectionCtx.Done():
				return
			}
		}
	}()

	for {
		select {
		case <-readDone:
			return
		case frame := <-readCh:
			if err := session.handleMessage(connectionCtx, frame.messageType, frame.payload, send); err != nil {
				return
			}
		case update, ok := <-session.updates:
			if !ok {
				session.updates = nil
				continue
			}
			if err := session.writeUpdate(connectionCtx, update, send); err != nil {
				return
			}
		}
	}
}

func (s *realtimeSession) handleMessage(ctx context.Context, messageType int, payload []byte, send func(realtimeOutboundFrame) error) error {
	s.lastActiveAt = time.Now()

	if messageType == websocket.BinaryMessage {
		return s.handleBinaryMessage(ctx, payload, send)
	}

	var message realtimeClientMessage
	if err := sonic.Unmarshal(payload, &message); err != nil {
		return send(s.protocolError(realtimeErrorCodeInvalidMessage, "实时消息格式不对，请刷新页面后重试。"))
	}

	switch strings.TrimSpace(message.Type) {
	case realtimeMessageTypeHello:
		s.combatV2 = s.combatV2Requested && message.CombatV2
		s.setNickname(resolveRealtimeReadNickname(s.authenticatorEnabled, s.authenticatedNickname, message.Nickname))
		return s.sendSnapshot(ctx, send)
	case realtimeMessageTypeSyncRequest:
		return s.sendSnapshot(ctx, send)
	case realtimeMessageTypePing:
		return sendText(send, realtimePongMessage{Type: realtimeMessageTypePong})
	case realtimeMessageTypeClick:
		if s.combatV2 {
			return send(s.protocolError(realtimeErrorCodeInvalidRequest, "战斗连接请使用已协商的二进制攻击。"))
		}
		return s.executeClick(ctx, strings.TrimSpace(message.Slug), message.ComboCount, nil, send)
	default:
		return send(s.protocolError(realtimeErrorCodeInvalidMessage, "不支持的实时消息类型。"))
	}
}

func (s *realtimeSession) handleBinaryMessage(ctx context.Context, payload []byte, send func(realtimeOutboundFrame) error) error {
	request, err := decodeRealtimeBinaryClickRequest(payload)
	if err != nil {
		return send(s.protocolError(realtimeErrorCodeInvalidMessage, "实时二进制消息格式不对，请刷新页面后重试。"))
	}
	if s.combatV2 {
		slot := request.GetSlotPlusOne()
		room := request.GetRoomId()
		boss := request.GetBossId()
		sessionID := request.GetSessionId()
		command := request.GetCommandId()
		if slot == 0 || slot > 25 || request.GetSlug() != "" || request.GetComboCount() < 0 ||
			room == "" || room == "hall" || strings.TrimSpace(room) != room || boss == "" || strings.TrimSpace(boss) != boss ||
			command == "" || len(command) > 96 || sessionID == "" || len(sessionID) > 96 || strings.TrimSpace(sessionID) != sessionID {
			return send(s.protocolError(realtimeErrorCodeInvalidRequest, "战斗目标或命令标识无效。"))
		}
		// 格号从 1 开始，0 保留给旧版缺省字段。
		slug := "boss-part:" + string(rune('0'+(slot-1)%5)) + "-" + string(rune('0'+(slot-1)/5))
		return s.executeClick(ctx, slug, request.GetComboCount(), &core.RoomClick{CommandID: command, RoomID: room, BossID: boss, SessionID: sessionID}, send)
	}
	if request.GetSlotPlusOne() != 0 || request.GetCommandId() != "" || request.GetRoomId() != "" || request.GetBossId() != "" || request.GetSessionId() != "" {
		return send(s.protocolError(realtimeErrorCodeInvalidRequest, "请先协商战斗协议版本。"))
	}
	return s.executeClick(ctx, strings.TrimSpace(request.GetSlug()), request.GetComboCount(), nil, send)
}

func (s *realtimeSession) executeClick(ctx context.Context, slug string, comboCount int64, roomClick *core.RoomClick, send func(realtimeOutboundFrame) error) error {
	if store, ok := s.store.(interface{ DirectBattles() bool }); ok && store.DirectBattles() {
		return send(s.protocolError(realtimeErrorCodeInvalidRequest, "请连接独立战斗房间。"))
	}
	if slug == "" {
		return send(s.protocolError(realtimeErrorCodeInvalidRequest, "点击消息缺少按钮标识。"))
	}

	nickname, result, apiErr := executeButtonClick(ctx, Options{
		Store:                      s.store,
		ClickRiskDetector:          s.clickRiskDetector,
		AccountRisk:                s.accountRisk,
		RateLimitNicknameWhitelist: s.rateLimitNicknameWhitelist,
		ChangePublisher:            s.changePublisher,
	}, clickRequestContext{
		Slug:                  slug,
		NicknameHint:          s.nickname,
		AuthenticatedNickname: s.authenticatedNickname,
		AuthenticatorEnabled:  s.authenticatorEnabled,
		ClientID:              s.clientID,
		ComboCount:            comboCount,
		RoomClick:             roomClick,
	})
	var commandID string
	if roomClick != nil {
		commandID = roomClick.CommandID
	}
	if apiErr != nil {
		return sendText(send, realtimeErrorMessage{Type: realtimeMessageTypeError, Code: apiErr.Code, Message: apiErr.Message, CommandID: commandID})
	}

	s.setNickname(resolveRealtimeReadNickname(s.authenticatorEnabled, nickname, nickname))

	change := core.StateChange{
		Type:      core.StateChangeButtonClicked,
		Nickname:  nickname,
		RoomID:    result.RoomID,
		Timestamp: time.Now().Unix(),
	}
	if result.BroadcastUserAll {
		change.BroadcastUserAll = true
	}
	if !result.Replayed {
		publishChange(ctx, s.changePublisher, change)
	}

	ack := realtimeClickAckPayload{
		ClickCount:           result.UserStats.ClickCount,
		CommandID:            commandID,
		Delta:                result.Delta,
		Critical:             result.Critical,
		BossDamage:           result.BossDamage,
		MyBossDamage:         result.MyBossDamage,
		BossLeaderboardCount: result.BossLeaderboardCount,
		DamageType:           result.DamageType,
		TalentEvents:         result.TalentEvents,
		PartStateDeltas:      result.PartStateDeltas,
		TalentCombatState:    result.TalentCombatState,
		Button: struct {
			Key string `json:"key"`
		}{
			Key: slug,
		},
	}
	// V2 的战斗资料由入场快照和击杀结算更新，无需每次攻击都回读玩家资产。
	if roomClick == nil && s.nickname != "" && s.store != nil {
		if resources, err := s.store.GetPlayerResources(ctx, s.nickname); err == nil {
			ack.UserDelta = &realtimeUserDelta{
				Gold:         &resources.Gold,
				Stones:       &resources.Stones,
				TalentPoints: &resources.TalentPoints,
			}
		}
	}
	encoded, err := encodeRealtimeBinaryClickAck(ack)
	if err != nil {
		return err
	}
	return send(realtimeOutboundFrame{
		messageType: websocket.BinaryMessage,
		payload:     encoded,
	})
}

func (s *realtimeSession) sendSnapshot(ctx context.Context, send func(realtimeOutboundFrame) error) error {
	if s.stateView == nil {
		return send(s.protocolError(realtimeErrorCodeStateFetchFail, "实时状态同步失败，请稍后重试。"))
	}

	var snapshot core.Snapshot
	var err error
	if reader, ok := s.stateView.(interface {
		GetSnapshotForNickname(context.Context, string) (core.Snapshot, error)
	}); ok && s.nickname != "" {
		snapshot, err = reader.GetSnapshotForNickname(ctx, s.nickname)
	} else {
		snapshot, err = s.stateView.GetSnapshot(ctx)
	}
	if err != nil {
		return send(s.protocolError(realtimeErrorCodeStateFetchFail, "实时状态同步失败，请稍后重试。"))
	}
	roomState, _ := s.stateView.ListRooms(ctx, s.nickname)

	var userState any
	if s.nickname != "" {
		state, err := s.stateView.GetUserState(ctx, s.nickname)
		if err != nil {
			return send(s.protocolError(realtimeErrorCodeStateFetchFail, "实时状态同步失败，请稍后重试。"))
		}
		payload := buildRealtimeSnapshotUser(state)
		userState = &payload
	}

	var version, epoch int64
	if provider, ok := s.hub.(interface {
		SnapshotBaseline(core.Snapshot) (core.Snapshot, int64, int64)
	}); ok {
		snapshot, version, epoch = provider.SnapshotBaseline(snapshot)
	} else {
		version = s.currentBossVersion(snapshot.Boss)
	}
	public := buildRealtimeSnapshotPublic(snapshot, version)
	public.Epoch = epoch
	if err := sendText(send, realtimeSnapshotMessage{
		Type:       realtimeMessageTypeSnapshot,
		CombatV2:   s.combatV2,
		ServerTime: time.Now().UnixMilli(),
		Public:     public,
		User:       userState,
		RoomState:  roomState,
	}); err != nil {
		return err
	}
	if !s.combatV2 && roomState.Rooms != nil {
		encoded, err := encodeRealtimeBinaryRoomState(realtimeRoomStatePayload{
			CurrentRoomID:                  roomState.CurrentRoomID,
			SwitchCooldownRemainingSeconds: roomState.SwitchCooldownRemainingSeconds,
			Rooms:                          roomState.Rooms,
		})
		if err != nil {
			return err
		}
		if err := send(realtimeOutboundFrame{
			messageType: websocket.BinaryMessage,
			payload:     encoded,
		}); err != nil {
			return err
		}
	}
	return nil
}

func (s *realtimeSession) currentBossVersion(boss *core.Boss) int64 {
	if boss == nil || s.hub == nil {
		return 0
	}
	if provider, ok := s.hub.(interface{ CurrentBossVersion(string) int64 }); ok {
		return provider.CurrentBossVersion(boss.ID)
	}
	return 0
}

func buildRealtimeSnapshotPublic(snapshot core.Snapshot, bossVersion int64) realtimeSnapshotPublic {
	payload := realtimeSnapshotPublic{
		TotalVotes:          snapshot.TotalVotes,
		Leaderboard:         snapshot.Leaderboard,
		RoomID:              snapshot.RoomID,
		AnnouncementVersion: snapshot.AnnouncementVersion,
	}
	if snapshot.Boss == nil {
		return payload
	}
	payload.BossID = snapshot.Boss.ID
	payload.BossVersion = bossVersion
	payload.BossStatic = buildRealtimeBossStaticPayload(snapshot.Boss)
	payload.BossRuntime = buildRealtimeBossRuntimePayload(snapshot.Boss)
	return payload
}

func buildRealtimeSnapshotUser(state core.UserState) realtimeSnapshotUser {
	return realtimeSnapshotUser{
		UserStats:                          state.UserStats,
		MyBossStats:                        state.MyBossStats,
		MyBossKills:                        state.MyBossKills,
		TotalBossKills:                     state.TotalBossKills,
		RoomID:                             state.RoomID,
		Loadout:                            state.Loadout,
		CombatStats:                        state.CombatStats,
		Gold:                               state.Gold,
		Stones:                             state.Stones,
		TalentPoints:                       state.TalentPoints,
		RecentRewards:                      state.RecentRewards,
		EquippedBattleClickSkinID:          state.EquippedBattleClickSkinID,
		EquippedBattleClickCursorImagePath: state.EquippedBattleClickCursorImagePath,
	}
}

func (s *realtimeSession) setNickname(nickname string) {
	normalizedNickname := strings.TrimSpace(nickname)
	if s.nickname == normalizedNickname && s.updates != nil {
		return
	}

	if s.unsubscribe != nil {
		s.unsubscribe()
		s.unsubscribe = nil
		s.updates = nil
	}
	s.nickname = normalizedNickname

	if s.hub == nil {
		return
	}

	if hub, ok := s.hub.(interface {
		SubscribeWebSocket(string) (<-chan events.ServerEvent, func())
	}); ok {
		s.updates, s.unsubscribe = hub.SubscribeWebSocket(normalizedNickname)
	} else {
		s.updates, s.unsubscribe = s.hub.Subscribe(normalizedNickname)
	}
}

func (s *realtimeSession) close() {
	if s.unsubscribe != nil {
		s.unsubscribe()
		s.unsubscribe = nil
	}
}

func (s *realtimeSession) writeUpdate(ctx context.Context, update events.ServerEvent, send func(realtimeOutboundFrame) error) error {
	if update.Resync {
		return s.sendSnapshot(ctx, send)
	}
	message, ok, err := realtimeMessageForClient(update, s.combatV2)
	if err != nil {
		return err
	}
	if !ok {
		return nil
	}
	return send(message)
}

func (s *realtimeSession) protocolError(code string, message string) realtimeOutboundFrame {
	payload, _ := sonic.Marshal(realtimeErrorMessage{
		Type:    realtimeMessageTypeError,
		Code:    code,
		Message: message,
	})
	return realtimeOutboundFrame{
		messageType: websocket.TextMessage,
		payload:     payload,
	}
}

func sendText(send func(realtimeOutboundFrame) error, message any) error {
	payload, err := events.MarshalBrowserJSON(message)
	if err != nil {
		return err
	}
	return send(realtimeOutboundFrame{
		messageType: websocket.TextMessage,
		payload:     payload,
	})
}

func realtimeMessageFromEvent(event events.ServerEvent) (realtimeOutboundFrame, bool, error) {
	switch event.Name {
	case events.PublicStateEventName:
		payload, err := encodeRealtimeBinaryBossDeltaFromJSON(event.Payload)
		if err != nil {
			return realtimeOutboundFrame{}, false, err
		}
		return realtimeOutboundFrame{
			messageType: websocket.BinaryMessage,
			payload:     payload,
		}, true, nil
	case events.PublicMetaEventName:
		payload, err := encodeRealtimeBinaryPublicMetaFromJSON(event.Payload)
		if err != nil {
			return realtimeOutboundFrame{}, false, err
		}
		return realtimeOutboundFrame{
			messageType: websocket.BinaryMessage,
			payload:     payload,
		}, true, nil
	case events.UserStateEventName:
		payload, err := encodeRealtimeBinaryUserDeltaFromJSON(event.Payload)
		if err != nil {
			return realtimeOutboundFrame{}, false, err
		}
		return realtimeOutboundFrame{
			messageType: websocket.BinaryMessage,
			payload:     payload,
		}, true, nil
	case events.RoomStateEventName:
		payload, err := encodeRealtimeBinaryRoomStateFromJSON(event.Payload)
		if err != nil {
			return realtimeOutboundFrame{}, false, err
		}
		return realtimeOutboundFrame{
			messageType: websocket.BinaryMessage,
			payload:     payload,
		}, true, nil
	case events.OnlineCountEventName:
		payload, err := sonic.Marshal(realtimeDeltaMessage{
			Type:    realtimeMessageTypeOnlineCount,
			Payload: event.Payload,
		})
		if err != nil {
			return realtimeOutboundFrame{}, false, err
		}
		return realtimeOutboundFrame{
			messageType: websocket.TextMessage,
			payload:     payload,
		}, true, nil
	default:
		return realtimeOutboundFrame{}, false, nil
	}
}
