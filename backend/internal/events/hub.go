package events

import (
	"context"
	"strings"
	"sync"
	"time"

	"github.com/bytedance/sonic"
	"github.com/cloudwego/hertz/pkg/app"
	"github.com/cloudwego/hertz/pkg/protocol/consts"
	"github.com/cloudwego/hertz/pkg/protocol/sse"

	"long/internal/core"
)

const (
	PublicStateEventName = "public_state"
	PublicMetaEventName  = "public_meta"
	UserStateEventName   = "user_state"
	OnlineCountEventName = "online_count"
	RoomStateEventName   = "room_state"
)

type onlineCountPayload struct {
	Count int `json:"count"`
}

type realtimeUserStatePayload struct {
	UserStats                          *core.UserStats           `json:"userStats,omitempty"`
	MyBossStats                        *core.BossUserStats       `json:"myBossStats,omitempty"`
	MyBossKills                        int64                     `json:"myBossKills"`
	TotalBossKills                     int64                     `json:"totalBossKills"`
	RoomID                             string                    `json:"roomId,omitempty"`
	Loadout                            *core.Loadout             `json:"loadout,omitempty"`
	CombatStats                        *core.CombatStats         `json:"combatStats,omitempty"`
	Gold                               int64                     `json:"gold"`
	Stones                             int64                     `json:"stones"`
	TalentPoints                       int64                     `json:"talentPoints"`
	RecentRewards                      []core.Reward             `json:"recentRewards,omitempty"`
	TalentEvents                       []core.TalentTriggerEvent `json:"talentEvents,omitempty"`
	TalentCombatState                  *core.TalentCombatState   `json:"talentCombatState,omitempty"`
	EquippedBattleClickSkinID          string                    `json:"equippedBattleClickSkinId,omitempty"`
	EquippedBattleClickCursorImagePath string                    `json:"equippedBattleClickCursorImagePath,omitempty"`
}

type publicStatePayload struct {
	TotalVotes  int64               `json:"totalVotes"`
	RoomID      string              `json:"roomId,omitempty"`
	Boss        *core.Boss          `json:"boss,omitempty"`
	BossID      string              `json:"bossId,omitempty"`
	BossVersion int64               `json:"bossVersion,omitempty"`
	Epoch       int64               `json:"epoch,omitempty"`
	BossStatic  *bossStaticPayload  `json:"bossStatic,omitempty"`
	BossRuntime *bossRuntimePayload `json:"bossRuntime,omitempty"`
}

type publicMetaPayload struct {
	Leaderboard         *[]core.LeaderboardEntry    `json:"leaderboard,omitempty"`
	BossLeaderboard     []core.BossLeaderboardEntry `json:"bossLeaderboard"`
	AnnouncementVersion string                      `json:"announcementVersion,omitempty"`
}

type roomStatePayload = core.RoomList

// StateReader 提供 SSE 初始状态所需的公共态与个人态读取能力。
type StateReader interface {
	GetSnapshot(context.Context) (core.Snapshot, error)
	GetUserState(context.Context, string) (core.UserState, error)
	GetBossResources(context.Context) (core.BossResources, error)
	ListRooms(context.Context, string) (core.RoomList, error)
}

// ServerEvent 为同房浏览器共享的数据。纯 WebSocket 战斗广播可以不携带 JSON。
type ServerEvent struct {
	Name    string
	Payload []byte
	Combat  *CombatFrame
	Rooms   *core.RoomList
	Resync  bool
	frames  *sharedFrames
}

type subscriber struct {
	nickname  string
	ch        chan ServerEvent
	websocket bool
	mu        sync.Mutex
}

type bossStaticPayload struct {
	ID                 string                  `json:"id,omitempty"`
	TemplateID         string                  `json:"templateId,omitempty"`
	RoomID             string                  `json:"roomId,omitempty"`
	QueueID            string                  `json:"queueId,omitempty"`
	Name               string                  `json:"name,omitempty"`
	MaxHP              int64                   `json:"maxHp,omitempty"`
	GoldOnKill         int64                   `json:"goldOnKill,omitempty"`
	StoneOnKill        int64                   `json:"stoneOnKill,omitempty"`
	TalentPointsOnKill int64                   `json:"talentPointsOnKill,omitempty"`
	Parts              []bossPartStaticPayload `json:"parts,omitempty"`
	StartedAt          int64                   `json:"startedAt,omitempty"`
}

type bossPartStaticPayload struct {
	X           int    `json:"x"`
	Y           int    `json:"y"`
	Type        string `json:"type,omitempty"`
	DisplayName string `json:"displayName,omitempty"`
	ImagePath   string `json:"imagePath,omitempty"`
	MaxHP       int64  `json:"maxHp,omitempty"`
	Armor       int64  `json:"armor,omitempty"`
}

type bossRuntimePayload struct {
	Status     string                   `json:"status,omitempty"`
	CurrentHP  int64                    `json:"currentHp,omitempty"`
	Parts      []bossPartRuntimePayload `json:"parts,omitempty"`
	DefeatedAt int64                    `json:"defeatedAt,omitempty"`
}

type bossPartRuntimePayload struct {
	X         int   `json:"x"`
	Y         int   `json:"y"`
	CurrentHP int64 `json:"currentHp,omitempty"`
	Alive     bool  `json:"alive"`
}

// Hub 按事件类型向浏览器广播公共态和个人态。
type Hub struct {
	mu           sync.RWMutex
	clients      map[string]map[*subscriber]struct{}
	count        int
	battleCount  int
	bossVersionM sync.RWMutex
	bossVersions map[string]int64
	roomFrames   map[string]*CombatFrame
}

func NewHub() *Hub {
	return &Hub{
		clients:      make(map[string]map[*subscriber]struct{}),
		bossVersions: make(map[string]int64),
		roomFrames:   make(map[string]*CombatFrame),
	}
}

func (h *Hub) Subscribe(nickname string) (<-chan ServerEvent, func()) {
	return h.subscribe(nickname, false)
}

// SubscribeWebSocket 注册可重建快照的二进制连接。
func (h *Hub) SubscribeWebSocket(nickname string) (<-chan ServerEvent, func()) {
	return h.subscribe(nickname, true)
}

func (h *Hub) subscribe(nickname string, websocket bool) (<-chan ServerEvent, func()) {
	client := &subscriber{
		nickname:  strings.TrimSpace(nickname),
		ch:        make(chan ServerEvent, 4),
		websocket: websocket,
	}

	h.mu.Lock()
	byName := h.clients[client.nickname]
	if byName == nil {
		byName = make(map[*subscriber]struct{})
		h.clients[client.nickname] = byName
	}
	byName[client] = struct{}{}
	h.count++
	h.broadcastOnlineCountLocked()
	h.mu.Unlock()

	unsubscribe := func() {
		h.mu.Lock()
		if _, ok := byName[client]; ok {
			delete(byName, client)
			h.count--
			if len(byName) == 0 {
				delete(h.clients, client.nickname)
			}
			close(client.ch)
			h.broadcastOnlineCountLocked()
		}
		h.mu.Unlock()
	}

	return client.ch, unsubscribe
}

func (h *Hub) BroadcastPublic(snapshot core.Snapshot) error {
	return h.BroadcastPublicWithVersion(snapshot, h.CurrentBossVersion(currentBossID(snapshot.Boss)))
}

func (h *Hub) BroadcastPublicWithVersion(snapshot core.Snapshot, bossVersion int64) error {
	return h.broadcastJSON("", PublicStateEventName, h.buildPublicStatePayloadWithVersion(snapshot, bossVersion))
}

func (h *Hub) BroadcastPublicTo(nickname string, snapshot core.Snapshot) error {
	return h.BroadcastPublicToWithVersion(nickname, snapshot, h.CurrentBossVersion(currentBossID(snapshot.Boss)))
}

func (h *Hub) BroadcastPublicToWithVersion(nickname string, snapshot core.Snapshot, bossVersion int64) error {
	name := strings.TrimSpace(nickname)
	if name == "" {
		return nil
	}
	return h.broadcastJSON(name, PublicStateEventName, h.buildPublicStatePayloadWithVersion(snapshot, bossVersion))
}

func (h *Hub) BroadcastPublicMeta(snapshot core.Snapshot, includeLeaderboard bool) error {
	return h.broadcastJSON("", PublicMetaEventName, buildPublicMetaPayload(snapshot, includeLeaderboard))
}

func (h *Hub) BroadcastPublicMetaTo(nickname string, snapshot core.Snapshot, includeLeaderboard bool) error {
	name := strings.TrimSpace(nickname)
	if name == "" {
		return nil
	}
	return h.broadcastJSON(name, PublicMetaEventName, buildPublicMetaPayload(snapshot, includeLeaderboard))
}

func (h *Hub) broadcastJSON(name, eventName string, value any) error {
	data, err := sonic.Marshal(value)
	if err != nil {
		return err
	}
	h.sendTo(name, ServerEvent{Name: eventName, Payload: data, frames: &sharedFrames{}})
	return nil
}

func (h *Hub) sendTo(name string, event ServerEvent) {
	h.mu.RLock()
	defer h.mu.RUnlock()
	for client := range h.clients[name] {
		// 采集订阅者到分发之间新建的 SSE 连接通过自己的初始快照建立基准。
		if !client.websocket && event.Payload == nil {
			continue
		}
		client.deliver(event)
	}
}

func (h *Hub) buildPublicStatePayload(snapshot core.Snapshot) publicStatePayload {
	snapshot, version, epoch := h.SnapshotBaseline(snapshot)
	payload := h.buildPublicStatePayloadWithVersion(snapshot, version)
	payload.Epoch = epoch
	return payload
}

func (h *Hub) buildPublicStatePayloadWithVersion(snapshot core.Snapshot, bossVersion int64) publicStatePayload {
	payload := publicStatePayload{
		TotalVotes: snapshot.TotalVotes,
		RoomID:     snapshot.RoomID,
		Epoch:      h.CurrentRoomEpoch(snapshot.RoomID),
		Boss:       snapshot.Boss,
	}
	if snapshot.Boss == nil {
		return payload
	}
	payload.BossID = snapshot.Boss.ID
	payload.BossVersion = bossVersion
	payload.BossStatic = buildBossStaticPayload(snapshot.Boss)
	payload.BossRuntime = buildBossRuntimePayload(snapshot.Boss)
	return payload
}

func buildBossStaticPayload(boss *core.Boss) *bossStaticPayload {
	if boss == nil {
		return nil
	}
	parts := make([]bossPartStaticPayload, 0, len(boss.Parts))
	for _, part := range boss.Parts {
		parts = append(parts, bossPartStaticPayload{
			X:           part.X,
			Y:           part.Y,
			Type:        string(part.Type),
			DisplayName: part.DisplayName,
			ImagePath:   part.ImagePath,
			MaxHP:       part.MaxHP,
			Armor:       part.Armor,
		})
	}
	return &bossStaticPayload{
		ID:                 boss.ID,
		TemplateID:         boss.TemplateID,
		RoomID:             boss.RoomID,
		QueueID:            boss.QueueID,
		Name:               boss.Name,
		MaxHP:              boss.MaxHP,
		GoldOnKill:         boss.GoldOnKill,
		StoneOnKill:        boss.StoneOnKill,
		TalentPointsOnKill: boss.TalentPointsOnKill,
		Parts:              parts,
		StartedAt:          boss.StartedAt,
	}
}

func buildBossRuntimePayload(boss *core.Boss) *bossRuntimePayload {
	if boss == nil {
		return nil
	}
	parts := make([]bossPartRuntimePayload, 0, len(boss.Parts))
	for _, part := range boss.Parts {
		parts = append(parts, bossPartRuntimePayload{
			X:         part.X,
			Y:         part.Y,
			CurrentHP: part.CurrentHP,
			Alive:     part.Alive,
		})
	}
	return &bossRuntimePayload{
		Status:     boss.Status,
		CurrentHP:  boss.CurrentHP,
		Parts:      parts,
		DefeatedAt: boss.DefeatedAt,
	}
}

func currentBossID(boss *core.Boss) string {
	if boss == nil {
		return ""
	}
	return strings.TrimSpace(boss.ID)
}

func (h *Hub) CurrentBossVersion(bossID string) int64 {
	if h == nil || strings.TrimSpace(bossID) == "" {
		return 0
	}
	h.bossVersionM.RLock()
	defer h.bossVersionM.RUnlock()
	return h.bossVersions[bossID]
}

func buildPublicMetaPayload(snapshot core.Snapshot, includeLeaderboard bool) publicMetaPayload {
	payload := publicMetaPayload{
		BossLeaderboard:     snapshot.BossLeaderboard,
		AnnouncementVersion: snapshot.AnnouncementVersion,
	}
	if payload.BossLeaderboard == nil {
		payload.BossLeaderboard = []core.BossLeaderboardEntry{}
	}
	if includeLeaderboard {
		leaderboard := snapshot.Leaderboard
		if leaderboard == nil {
			leaderboard = []core.LeaderboardEntry{}
		}
		payload.Leaderboard = &leaderboard
	}
	return payload
}

func (h *Hub) BroadcastUser(nickname string, state core.UserState, includeProfile bool) error {
	name := strings.TrimSpace(nickname)
	if name == "" {
		return nil
	}
	return h.broadcastJSON(name, UserStateEventName, buildRealtimeUserStatePayload(state, includeProfile))
}

func (h *Hub) BroadcastRoomState(nickname string, rooms core.RoomList) error {
	return h.broadcastJSON(strings.TrimSpace(nickname), RoomStateEventName, roomStatePayload(rooms))
}

func buildRealtimeUserStatePayload(state core.UserState, includeProfile bool) realtimeUserStatePayload {
	payload := realtimeUserStatePayload{
		UserStats:                          state.UserStats,
		MyBossStats:                        state.MyBossStats,
		MyBossKills:                        state.MyBossKills,
		TotalBossKills:                     state.TotalBossKills,
		RoomID:                             state.RoomID,
		Gold:                               state.Gold,
		Stones:                             state.Stones,
		TalentPoints:                       state.TalentPoints,
		RecentRewards:                      state.RecentRewards,
		TalentEvents:                       state.TalentEvents,
		TalentCombatState:                  state.TalentCombatState,
		EquippedBattleClickSkinID:          state.EquippedBattleClickSkinID,
		EquippedBattleClickCursorImagePath: state.EquippedBattleClickCursorImagePath,
	}
	if includeProfile {
		loadout := state.Loadout
		combatStats := state.CombatStats
		payload.Loadout = &loadout
		payload.CombatStats = &combatStats
	}
	return payload
}

// 战斗连接由各房间随续租上报，大厅断开不能把仍在战斗的玩家当作离线。
func (h *Hub) AddBattleSubscribers(delta int) {
	if delta == 0 {
		return
	}
	h.mu.Lock()
	defer h.mu.Unlock()
	h.battleCount += delta
	h.broadcastOnlineCountLocked()
}

func (h *Hub) SubscriberCount() int {
	h.mu.RLock()
	defer h.mu.RUnlock()
	return h.count + h.battleCount
}

func (h *Hub) ActiveNicknames() []string {
	h.mu.RLock()
	defer h.mu.RUnlock()
	names := make([]string, 0, len(h.clients))
	for name := range h.clients {
		if name != "" {
			names = append(names, name)
		}
	}
	return names
}

// 收集同一批订阅关系，避免取 Redis 快照或序列化期间持有订阅锁。
func (h *Hub) targets() (names []string, needJSON map[string]bool) {
	h.mu.RLock()
	defer h.mu.RUnlock()
	names = make([]string, 0, len(h.clients))
	needJSON = make(map[string]bool)
	for name, clients := range h.clients {
		if name != "" {
			names = append(names, name)
		}
		for client := range clients {
			if !client.websocket {
				needJSON[name] = true
				break
			}
		}
	}
	return names, needJSON
}

func (h *Hub) broadcastOnlineCountLocked() {
	payload, err := sonic.Marshal(onlineCountPayload{Count: h.count + h.battleCount})
	if err != nil {
		return
	}
	event := ServerEvent{Name: OnlineCountEventName, Payload: payload, frames: &sharedFrames{}}
	for _, clients := range h.clients {
		for client := range clients {
			client.deliver(event)
		}
	}
}

// NewHandler 暴露浏览器 EventSource 使用的 Hertz 原生 SSE 入口。
func NewHandler(hub *Hub, reader StateReader, resolveNickname func(context.Context, *app.RequestContext) string) app.HandlerFunc {
	return func(ctx context.Context, c *app.RequestContext) {
		nickname := strings.TrimSpace(c.Query("nickname"))
		if resolveNickname != nil {
			nickname = strings.TrimSpace(resolveNickname(ctx, c))
		}

		client, unsubscribe := hub.Subscribe(nickname)
		defer unsubscribe()
		var snapshot core.Snapshot
		var err error
		if roomReader, ok := reader.(interface {
			GetSnapshotForNickname(context.Context, string) (core.Snapshot, error)
		}); ok && nickname != "" {
			snapshot, err = roomReader.GetSnapshotForNickname(ctx, nickname)
		} else {
			snapshot, err = reader.GetSnapshot(ctx)
		}
		if err != nil {
			c.JSON(consts.StatusInternalServerError, map[string]string{"error": "STATE_FETCH_FAILED"})
			return
		}

		writer := sse.NewWriter(c)
		defer writer.Close()

		if err := writeEvent(writer, PublicStateEventName, hub.buildPublicStatePayload(snapshot)); err != nil {
			return
		}
		if err := writeEvent(writer, PublicMetaEventName, buildPublicMetaPayload(snapshot, true)); err != nil {
			return
		}

		if roomState, err := reader.ListRooms(ctx, nickname); err == nil {
			if err := writeEvent(writer, RoomStateEventName, roomState); err != nil {
				return
			}
		}

		if nickname != "" {
			userState, err := reader.GetUserState(ctx, nickname)
			if err != nil {
				c.JSON(consts.StatusInternalServerError, map[string]string{"error": "STATE_FETCH_FAILED"})
				return
			}
			if err := writeEvent(writer, UserStateEventName, buildRealtimeUserStatePayload(userState, true)); err != nil {
				return
			}
		}

		heartbeat := time.NewTicker(25 * time.Second)
		defer heartbeat.Stop()

		for {
			select {
			case <-ctx.Done():
				return
			case event, ok := <-client:
				if !ok {
					return
				}
				if err := writer.WriteEvent("", event.Name, event.browserJSON()); err != nil {
					return
				}
			case <-heartbeat.C:
				if err := writer.WriteComment("ping"); err != nil {
					return
				}
			}
		}
	}
}

func (client *subscriber) deliver(event ServerEvent) {
	client.mu.Lock()
	defer client.mu.Unlock()
	select {
	case client.ch <- event:
		return
	default:
	}
	// 在线人数是低优先级信息，不能挤掉最后一次击杀或让加入潮触发全员补包。
	if event.Name == OnlineCountEventName {
		return
	}
	var discarded ServerEvent
	select {
	case discarded = <-client.ch:
	default:
	}
	if client.websocket && (discarded.Resync || (discarded.Name != "" && discarded.Name != OnlineCountEventName)) {
		for range len(client.ch) {
			select {
			case <-client.ch:
			default:
			}
		}
		event = ServerEvent{Resync: true}
	}
	// 同一队列只允许一个生产者执行丢弃和写入，读端只会腾出更多容量。
	client.ch <- event
}

func writeEvent(writer *sse.Writer, name string, payload any) error {
	encoded, err := MarshalBrowserJSON(payload)
	if err != nil {
		return err
	}
	return writer.WriteEvent("", name, encoded)
}
