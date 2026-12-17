package events

import (
	"context"
	"errors"
	"sync"
	"time"

	"github.com/bytedance/sonic"

	"long/internal/core"
)

// Dispatcher 将业务变更转换成公共态和个人态推送。
type Dispatcher struct {
	cache      *Cache
	hub        *Hub
	debounceMs int

	mu                sync.Mutex
	broadcastMu       sync.Mutex
	publicDirty       bool
	publicMeta        bool
	publicRoomState   bool
	publicTimer       *time.Timer
	lastPublicFlushAt time.Time
}

// NewDispatcher 创建一个实时分发器。
func NewDispatcher(cache *Cache, hub *Hub, debounceMs ...int) *Dispatcher {
	ms := 50
	if len(debounceMs) > 0 && debounceMs[0] > 0 {
		ms = debounceMs[0]
	}
	return &Dispatcher{
		cache:      cache,
		hub:        hub,
		debounceMs: ms,
	}
}

// HandleChange 刷新受影响的缓存并推送到对应订阅者。
func (d *Dispatcher) HandleChange(ctx context.Context, change core.StateChange) error {
	if d == nil || d.cache == nil || d.hub == nil {
		return nil
	}

	if affectsPublicState(change.Type) {
		d.schedulePublicFlush(change)
	}

	var active []string
	if change.BroadcastUserAll {
		active = d.hub.ActiveNicknames()
	}
	targetNicknames := userTargetsForChange(change, active)
	if len(targetNicknames) == 0 {
		return nil
	}

	includeProfile := shouldBroadcastUserProfile(change.Type)
	userStates, firstErr := d.cache.RefreshUsers(ctx, targetNicknames, includeProfile)
	for nickname, userState := range userStates {
		if err := d.hub.BroadcastUser(nickname, userState, includeProfile); err != nil && firstErr == nil {
			firstErr = err
		}
	}

	return firstErr
}

func (d *Dispatcher) schedulePublicFlush(change core.StateChange) {
	d.mu.Lock()
	defer d.mu.Unlock()
	d.publicDirty = true
	d.publicMeta = d.publicMeta || shouldBroadcastPublicMeta(change.Type)
	d.publicRoomState = d.publicRoomState || shouldBroadcastRoomState(change)
	if d.publicTimer == nil {
		d.scheduleLocked()
	}
}

func (d *Dispatcher) scheduleLocked() {
	delay := time.Duration(d.debounceMs)*time.Millisecond - time.Since(d.lastPublicFlushAt)
	d.publicTimer = time.AfterFunc(max(delay, 0), d.flushPublic)
}

func (d *Dispatcher) flushPublic() {
	d.mu.Lock()
	d.publicDirty = false
	includeMeta := d.publicMeta
	d.publicMeta = false
	includeRoomState := d.publicRoomState
	d.publicRoomState = false
	d.lastPublicFlushAt = time.Now()
	d.mu.Unlock()

	// 慢查询期间继续合并变更，避免每个限流窗口创建一个排队的广播协程。
	_ = d.broadcastPublic(context.Background(), includeMeta, includeRoomState, false)
	d.mu.Lock()
	defer d.mu.Unlock()
	d.publicTimer = nil
	if d.publicDirty {
		d.scheduleLocked()
	}
}

// BroadcastLeaderboard 主动广播一份带点击总榜的公共态。
func (d *Dispatcher) BroadcastLeaderboard(ctx context.Context) error {
	if d == nil || d.cache == nil || d.hub == nil {
		return nil
	}

	return d.broadcastPublic(ctx, true, true, true)
}

type roomSnapshotReader interface {
	ResolvePlayerRooms(context.Context, []string) (map[string]string, error)
	GetBroadcastRoomSnapshots(context.Context, []string, core.Snapshot, bool) (map[string]core.Snapshot, error)
}

type roomDirectoryReader interface {
	GetBroadcastRoomLists(context.Context, []string) (map[string]core.BroadcastRoomList, error)
}

type roomAudience struct {
	snapshot core.Snapshot
	names    []string
	json     bool
}

func (d *Dispatcher) broadcastPublic(ctx context.Context, includeMeta, includeRoomState, includeLeaderboard bool) error {
	// 串行生成同一批房间的版本，避免慢查询的旧快照覆盖已经发布的基准。
	d.broadcastMu.Lock()
	defer d.broadcastMu.Unlock()
	names, needsJSON := d.hub.targets()
	snapshot, err := d.cache.RefreshSnapshot(ctx)
	if err != nil {
		return err
	}
	if snapshot.Boss != nil && (includeRoomState || includeLeaderboard) {
		_, _ = d.cache.RefreshBossResources(ctx)
	}

	groups := make(map[string]*roomAudience)
	add := func(name string, roomID string) *roomAudience {
		group := groups[roomID]
		if group == nil {
			group = &roomAudience{}
			groups[roomID] = group
		}
		group.names = append(group.names, name)
		group.json = group.json || needsJSON[name]
		return group
	}
	add("", snapshot.RoomID).snapshot = snapshot
	var broadcastErr error
	var lists map[string]core.BroadcastRoomList
	directory, batch := d.cache.reader.(roomDirectoryReader)
	batch = batch && includeRoomState && len(names) > 0
	if batch {
		lists, broadcastErr = directory.GetBroadcastRoomLists(ctx, names)
	}
	if reader, ok := d.cache.reader.(roomSnapshotReader); ok && len(names) > 0 {
		var byName map[string]string
		if !batch || lists == nil {
			// 全局目录故障时仍要尽量推送已提交的战斗结果。
			byName, err = reader.ResolvePlayerRooms(ctx, names)
			broadcastErr = errors.Join(broadcastErr, err)
		}
		var rooms []string
		for _, name := range names {
			roomID := byName[name]
			if list := lists[name].Directory; list != nil {
				roomID = list.CurrentRoomID
			}
			if roomID == "" {
				continue
			}
			if groups[roomID] == nil {
				rooms = append(rooms, roomID)
			}
			add(name, roomID)
		}
		if len(rooms) > 0 {
			states, err := reader.GetBroadcastRoomSnapshots(ctx, rooms, snapshot, includeMeta)
			if err != nil {
				broadcastErr = errors.Join(broadcastErr, err)
			}
			for _, roomID := range rooms {
				if state, ok := states[roomID]; ok && state.RoomID == roomID {
					groups[roomID].snapshot = state
				} else {
					delete(groups, roomID)
				}
			}
		}
	} else {
		for _, name := range names {
			state, err := d.cache.GetSnapshotForNickname(ctx, name)
			if err != nil {
				broadcastErr = errors.Join(broadcastErr, err)
				continue
			}
			add(name, state.RoomID).snapshot = state
		}
	}
	for _, group := range groups {
		if err := d.broadcastRoom(ctx, group, includeMeta, includeLeaderboard); err != nil {
			broadcastErr = errors.Join(broadcastErr, err)
		}
	}
	if batch {
		broadcastErr = errors.Join(broadcastErr, d.broadcastRoomLists(lists, needsJSON))
	} else if includeRoomState {
		for _, name := range names {
			rooms, err := d.cache.ListRooms(ctx, name)
			if err == nil {
				err = d.hub.BroadcastRoomState(name, rooms)
			}
			if err != nil {
				broadcastErr = errors.Join(broadcastErr, err)
			}
		}
	}
	return broadcastErr
}

func (d *Dispatcher) broadcastRoomLists(lists map[string]core.BroadcastRoomList, needsJSON map[string]bool) error {
	shared := make(map[*core.RoomList]*sharedFrames)
	var broadcastErr error
	for name, list := range lists {
		if list.Directory == nil {
			continue
		}
		event := ServerEvent{Name: RoomStateEventName, Rooms: list.Directory}
		if needsJSON[name] {
			// SSE 保留本人的场间选择与会话，JSON 缓存不能跨玩家复用。
			view := *list.Directory
			view.Session = list.Session
			raw, err := sonic.Marshal(view)
			if err != nil {
				broadcastErr = errors.Join(broadcastErr, err)
				continue
			}
			event.Payload, event.frames = raw, &sharedFrames{}
		} else {
			if shared[event.Rooms] == nil {
				shared[event.Rooms] = &sharedFrames{}
			}
			event.frames = shared[event.Rooms]
		}
		d.hub.sendTo(name, event)
	}
	return broadcastErr
}

func (d *Dispatcher) broadcastRoom(ctx context.Context, group *roomAudience, includeMeta, includeLeaderboard bool) error {
	snapshot := group.snapshot
	var epoch int64
	if provider, ok := d.cache.reader.(interface {
		RoomEpoch(context.Context, string) uint64
	}); ok {
		epoch = int64(provider.RoomEpoch(ctx, snapshot.RoomID))
	}
	frame := d.hub.combatFrame(snapshot, epoch)
	state := ServerEvent{Name: PublicStateEventName, Combat: frame, frames: &sharedFrames{}}
	if group.json {
		raw, err := sonic.Marshal(d.hub.buildPublicStatePayloadWithVersion(snapshot, frame.BossVersion))
		if err != nil {
			return err
		}
		state.Payload = raw
	}
	var meta ServerEvent
	if includeMeta {
		raw, err := sonic.Marshal(buildPublicMetaPayload(snapshot, includeLeaderboard))
		if err != nil {
			return err
		}
		meta = ServerEvent{Name: PublicMetaEventName, Payload: raw, frames: &sharedFrames{}}
	}
	for _, name := range group.names {
		d.hub.sendTo(name, state)
		if includeMeta {
			d.hub.sendTo(name, meta)
		}
	}
	return nil
}

func affectsPublicState(changeType core.StateChangeType) bool {
	switch changeType {
	case core.StateChangeButtonClicked,
		core.StateChangeRoomMembership,
		core.StateChangeBossChanged,
		core.StateChangeAnnouncementChanged,
		core.StateChangeEquipmentMetaChanged:
		return true
	default:
		return false
	}
}

func userTargetsForChange(change core.StateChange, activeNicknames []string) []string {
	if change.BroadcastUserAll {
		return activeNicknames
	}
	if change.Type == core.StateChangeButtonClicked {
		return nil
	}
	if change.Nickname == "" {
		return nil
	}
	return []string{change.Nickname}
}

func shouldBroadcastUserProfile(changeType core.StateChangeType) bool {
	switch changeType {
	case core.StateChangeEquipmentChanged, core.StateChangeEquipmentMetaChanged:
		return true
	default:
		return false
	}
}

func shouldBroadcastPublicMeta(changeType core.StateChangeType) bool {
	switch changeType {
	case core.StateChangeButtonClicked, core.StateChangeBossChanged, core.StateChangeRoomMembership, core.StateChangeAnnouncementChanged:
		return true
	default:
		return false
	}
}

func shouldBroadcastRoomState(change core.StateChange) bool {
	return change.Type == core.StateChangeRoomMembership || change.Type == core.StateChangeBossChanged && change.BroadcastUserAll
}
