package events

import (
	"context"
	"strings"
	"sync"

	"long/internal/core"
)

type realtimeUserStateReader interface {
	GetRealtimeUserState(context.Context, string) (core.UserState, error)
}

// Cache 在进程内缓存公共快照。个人态按需加载，避免永久保留已离线玩家的档案。
type Cache struct {
	reader             StateReader
	mu                 sync.RWMutex
	snapshot           core.Snapshot
	snapshotReady      bool
	bossResources      core.BossResources
	bossResourcesReady bool
}

// NewCache 创建一个可作为只读视图使用的状态缓存。
func NewCache(reader StateReader) *Cache {
	return &Cache{reader: reader}
}

// GetSnapshot 返回缓存中的公共快照；未命中时回源加载。
func (c *Cache) GetSnapshot(ctx context.Context) (core.Snapshot, error) {
	c.mu.RLock()
	if c.snapshotReady {
		snapshot := c.snapshot
		c.mu.RUnlock()
		return snapshot, nil
	}
	c.mu.RUnlock()

	return c.RefreshSnapshot(ctx)
}

// GetSnapshotForNickname 返回指定玩家当前房间的公共快照。
func (c *Cache) GetSnapshotForNickname(ctx context.Context, nickname string) (core.Snapshot, error) {
	normalizedNickname := strings.TrimSpace(nickname)
	if normalizedNickname == "" {
		return c.GetSnapshot(ctx)
	}
	if reader, ok := c.reader.(interface {
		GetSnapshotForNickname(context.Context, string) (core.Snapshot, error)
	}); ok {
		return reader.GetSnapshotForNickname(ctx, normalizedNickname)
	}
	return c.GetSnapshot(ctx)
}

// RefreshSnapshot 强制回源刷新公共快照。
func (c *Cache) RefreshSnapshot(ctx context.Context) (core.Snapshot, error) {
	snapshot, err := c.reader.GetSnapshot(ctx)
	if err != nil {
		return core.Snapshot{}, err
	}

	c.mu.Lock()
	c.snapshot = snapshot
	c.snapshotReady = true
	if snapshot.Boss == nil {
		c.bossResources = core.BossResources{
			BossLoot: []core.BossLootEntry{},
		}
		c.bossResourcesReady = true
	} else if c.bossResources.BossID != snapshot.Boss.ID {
		c.bossResourcesReady = false
	}
	c.mu.Unlock()

	return snapshot, nil
}

// GetBossResources 返回当前 Boss 的低频公共资源；未命中时回源加载。
func (c *Cache) GetBossResources(ctx context.Context) (core.BossResources, error) {
	c.mu.RLock()
	if c.bossResourcesReady {
		resources := c.bossResources
		c.mu.RUnlock()
		return resources, nil
	}
	c.mu.RUnlock()

	return c.RefreshBossResources(ctx)
}

// GetBossResourcesForNickname 返回指定玩家当前房间的 Boss 低频资源。
func (c *Cache) GetBossResourcesForNickname(ctx context.Context, nickname string) (core.BossResources, error) {
	normalizedNickname := strings.TrimSpace(nickname)
	if normalizedNickname == "" {
		return c.GetBossResources(ctx)
	}
	if reader, ok := c.reader.(interface {
		GetBossResourcesForNickname(context.Context, string) (core.BossResources, error)
	}); ok {
		return reader.GetBossResourcesForNickname(ctx, normalizedNickname)
	}
	return c.GetBossResources(ctx)
}

// RefreshBossResources 强制回源刷新 Boss 低频资源。
func (c *Cache) RefreshBossResources(ctx context.Context) (core.BossResources, error) {
	resources, err := c.reader.GetBossResources(ctx)
	if err != nil {
		return core.BossResources{}, err
	}

	c.mu.Lock()
	c.bossResources = resources
	c.bossResourcesReady = true
	c.mu.Unlock()

	return resources, nil
}

// GetUserState 返回指定昵称的最新个人态。
func (c *Cache) GetUserState(ctx context.Context, nickname string) (core.UserState, error) {
	normalizedNickname := strings.TrimSpace(nickname)
	if normalizedNickname == "" {
		return c.reader.GetUserState(ctx, "")
	}
	return c.RefreshUser(ctx, normalizedNickname)
}

// RefreshUser 强制回源刷新一个昵称的个人态。
func (c *Cache) RefreshUser(ctx context.Context, nickname string) (core.UserState, error) {
	return c.refreshUser(ctx, nickname, true)
}

func (c *Cache) refreshUser(ctx context.Context, nickname string, includeProfile bool) (core.UserState, error) {
	normalizedNickname := strings.TrimSpace(nickname)
	if realtimeReader, ok := c.reader.(realtimeUserStateReader); ok && !includeProfile {
		return realtimeReader.GetRealtimeUserState(ctx, normalizedNickname)
	}
	return c.reader.GetUserState(ctx, normalizedNickname)
}

// RefreshUsers 返回成功读取的个人态和首个错误，单人故障不能取消其他人的奖励通知。
func (c *Cache) RefreshUsers(ctx context.Context, nicknames []string, includeProfile bool) (map[string]core.UserState, error) {
	refreshed := make(map[string]core.UserState, len(nicknames))
	seen := make(map[string]struct{}, len(nicknames))
	var firstErr error

	for _, nickname := range nicknames {
		if ctx.Err() != nil {
			return refreshed, ctx.Err()
		}
		normalizedNickname := strings.TrimSpace(nickname)
		if normalizedNickname == "" {
			continue
		}
		if _, ok := seen[normalizedNickname]; ok {
			continue
		}
		seen[normalizedNickname] = struct{}{}

		userState, err := c.refreshUser(ctx, normalizedNickname, includeProfile)
		if err != nil {
			if firstErr == nil {
				firstErr = err
			}
			continue
		}
		refreshed[normalizedNickname] = userState
	}

	return refreshed, firstErr
}

// GetState 返回公共快照与个人态组合后的完整状态。
func (c *Cache) GetState(ctx context.Context, nickname string) (core.State, error) {
	snapshot, err := c.GetSnapshotForNickname(ctx, nickname)
	if err != nil {
		return core.State{}, err
	}

	userState, err := c.GetUserState(ctx, nickname)
	if err != nil {
		return core.State{}, err
	}

	return core.ComposeState(snapshot, userState), nil
}

// ListRooms 返回指定玩家视角的房间列表。
func (c *Cache) ListRooms(ctx context.Context, nickname string) (core.RoomList, error) {
	return c.reader.ListRooms(ctx, nickname)
}
