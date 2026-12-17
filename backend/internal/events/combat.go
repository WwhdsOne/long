package events

import (
	"slices"
	"sync"

	"long/internal/core"
)

// CombatFrame 是同房间所有连接共享的一份只读运行态，Changed 的第 y*5+x 位代表部位变化。
type CombatFrame struct {
	TotalVotes                      int64
	RoomID, BossID                  string
	Epoch, BossVersion, BaseVersion int64
	Runtime                         *bossRuntimePayload
	Full, Compact                   bool
	Changed                         uint32
}

type binaryFrame struct {
	once sync.Once
	data []byte
	err  error
}
type sharedFrames struct {
	normal, compact, browser binaryFrame
}

func (e ServerEvent) browserJSON() []byte {
	if e.frames == nil {
		return protectIntegers(e.Payload)
	}
	cache := &e.frames.browser
	cache.once.Do(func() { cache.data = protectIntegers(e.Payload) })
	return cache.data
}

// Binary 只在第一个对应协议的订阅者写入时编码，缓存随队列中最后一份事件释放。
func (e ServerEvent) Binary(compact bool, encode func() ([]byte, error)) ([]byte, error) {
	if e.frames == nil {
		return encode()
	}
	cache := &e.frames.normal
	if compact {
		cache = &e.frames.compact
	}
	cache.once.Do(func() { cache.data, cache.err = encode() })
	return cache.data, cache.err
}

// 旧版运行态可能不满足 5×5 网格约束，此时保留可用的 V1 全量。
func combatSlots(runtime *bossRuntimePayload) (uint32, bool) {
	if runtime == nil || runtime.Status == "" || runtime.CurrentHP < 0 || len(runtime.Parts) > 25 {
		return 0, false
	}
	var used uint32
	for _, part := range runtime.Parts {
		if part.X < 0 || part.X >= 5 || part.Y < 0 || part.Y >= 5 || part.CurrentHP < 0 || part.Alive != (part.CurrentHP > 0) {
			return 0, false
		}
		mask := uint32(1) << (part.Y*5 + part.X)
		if used&mask != 0 {
			return 0, false
		}
		used |= mask
	}
	return used, true
}

func (f *CombatFrame) compare(previous *CombatFrame) {
	used, valid := combatSlots(f.Runtime)
	f.Full = true
	f.Compact = valid && f.RoomID != "" && f.BossID != "" && f.Epoch >= 0
	f.Changed = used
	f.BossVersion = 1
	if previous == nil || previous.BossID != f.BossID {
		return
	}
	f.BossVersion = previous.BossVersion + 1
	if previous.Epoch != f.Epoch {
		return
	}
	current, old := f.Runtime, previous.Runtime
	if current.Status == old.Status && current.CurrentHP == old.CurrentHP && current.DefeatedAt == old.DefeatedAt && slices.Equal(current.Parts, old.Parts) {
		f.BossVersion = previous.BossVersion
	}
	if !f.Compact || !previous.Compact || old.Status != current.Status || len(old.Parts) != len(current.Parts) || old.CurrentHP < current.CurrentHP {
		return
	}
	var changed uint32
	for i, part := range current.Parts {
		prev := old.Parts[i]
		if part.X != prev.X || part.Y != prev.Y || part.CurrentHP > prev.CurrentHP {
			return
		}
		if prev != part {
			changed |= 1 << (part.Y*5 + part.X)
		}
	}
	f.Full = false
	f.Changed = changed
	f.BaseVersion = previous.BossVersion
}

func (h *Hub) combatFrame(snapshot core.Snapshot, epoch int64) *CombatFrame {
	frame := &CombatFrame{RoomID: snapshot.RoomID, TotalVotes: snapshot.TotalVotes, BossID: currentBossID(snapshot.Boss), Runtime: buildBossRuntimePayload(snapshot.Boss), Epoch: epoch}
	h.bossVersionM.Lock()
	defer h.bossVersionM.Unlock()
	old := h.roomFrames[snapshot.RoomID]
	if old != nil && old.BossID != frame.BossID {
		delete(h.bossVersions, old.BossID)
	}
	if frame.Runtime != nil && frame.BossID != "" {
		frame.compare(old)
		h.bossVersions[frame.BossID] = frame.BossVersion
	}
	h.roomFrames[snapshot.RoomID] = frame
	return frame
}

// CurrentRoomEpoch 供 WebSocket 和 SSE 重建快照基准时读取。
func (h *Hub) CurrentRoomEpoch(roomID string) int64 {
	h.bossVersionM.RLock()
	defer h.bossVersionM.RUnlock()
	if frame := h.roomFrames[roomID]; frame != nil {
		return frame.Epoch
	}
	return 0
}

// SnapshotBaseline 处理读取快照期间广播先到的情况。只有同一 Boss 的已发布状态
// 明确更新时才复制运行态，避免把旧血量标成新版本导致下一次单格增量永远漏格。
func (h *Hub) SnapshotBaseline(snapshot core.Snapshot) (core.Snapshot, int64, int64) {
	h.bossVersionM.RLock()
	frame := h.roomFrames[snapshot.RoomID]
	h.bossVersionM.RUnlock()
	if frame == nil {
		return snapshot, 0, 0
	}
	boss := snapshot.Boss
	if boss == nil || frame.Runtime == nil || boss.ID != frame.BossID {
		return snapshot, 0, frame.Epoch
	}
	runtime := frame.Runtime
	if boss.CurrentHP > runtime.CurrentHP || (boss.Status == "active" && runtime.Status == "defeated") {
		if len(runtime.Parts) != len(boss.Parts) {
			return snapshot, 0, frame.Epoch
		}
		latest := *boss
		latest.Parts = slices.Clone(boss.Parts)
		latest.Status, latest.CurrentHP, latest.DefeatedAt = runtime.Status, runtime.CurrentHP, runtime.DefeatedAt
		for i, part := range runtime.Parts {
			if part.X != latest.Parts[i].X || part.Y != latest.Parts[i].Y {
				return snapshot, 0, frame.Epoch
			}
			latest.Parts[i].CurrentHP, latest.Parts[i].Alive = part.CurrentHP, part.Alive
		}
		snapshot.Boss = &latest
		snapshot.TotalVotes = max(snapshot.TotalVotes, frame.TotalVotes)
	}
	return snapshot, frame.BossVersion, frame.Epoch
}

func (h *Hub) AdvanceBossVersion(snapshot core.Snapshot) int64 {
	if h == nil || snapshot.Boss == nil {
		return 0
	}
	return h.combatFrame(snapshot, h.CurrentRoomEpoch(snapshot.RoomID)).BossVersion
}
