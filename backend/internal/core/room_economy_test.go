package core

import (
	"context"
	"errors"
	"math"
	"sync/atomic"
	"testing"
	"time"

	"github.com/redis/go-redis/v9"
)

// 延迟第一项请求的 WATCH，使另一个 Go 实例在其读完资产后先提交。
type pauseAssetWrite struct {
	started, resume chan struct{}
	first           atomic.Bool
}

func (*pauseAssetWrite) DialHook(next redis.DialHook) redis.DialHook { return next }
func (*pauseAssetWrite) ProcessPipelineHook(next redis.ProcessPipelineHook) redis.ProcessPipelineHook {
	return next
}
func (h *pauseAssetWrite) ProcessHook(next redis.ProcessHook) redis.ProcessHook {
	return func(ctx context.Context, cmd redis.Cmder) error {
		if cmd.Name() == "watch" && h.first.CompareAndSwap(false, true) {
			close(h.started)
			select {
			case <-h.resume:
			case <-ctx.Done():
				return ctx.Err()
			}
		}
		return next(ctx, cmd)
	}
}

func concurrentAssetRequests(t *testing.T, s *Store, slow, fast func(*Store) error) error {
	t.Helper()
	other := NewStore(s.client, s.namespace, StoreOptions{Room: s.roomConfig, ShopCatalogStore: s.shopCatalogStore, TaskDefinitionStore: s.taskDefinitionStore}, s.validator)
	other.SetRoomLifecycle(s.roomLifecycle)
	other.now = s.now
	hook := &pauseAssetWrite{started: make(chan struct{}), resume: make(chan struct{})}
	s.client.AddHook(hook)
	done := make(chan error, 1)
	go func() { done <- slow(s) }()
	select {
	case <-hook.started:
	case err := <-done:
		t.Fatalf("未进入写入校验 %v", err)
	case <-time.After(2 * time.Second):
		close(hook.resume)
		t.Fatal("等待写入校验超时")
	}
	err := fast(other)
	close(hook.resume)
	failed := <-done
	requireRoomOK(t, err)
	return failed
}

func TestRoomEconomyConcurrentClaimAndPurchase(t *testing.T) {
	t.Run("同一周期只发一次", func(t *testing.T) {
		s, _, _ := setupSessionStore(t)
		ctx := t.Context()
		def := TaskDefinition{TaskID: "task", Title: "点击", Status: TaskStatusActive, EventKind: TaskEventClick, WindowKind: TaskWindowLifetime, TargetValue: 1, Rewards: TaskRewards{Gold: 50}}
		s.taskDefinitionStore = &stubTaskDefinitionStore{items: []TaskDefinition{def}}
		requireRoomOK(t, s.recordTaskEvent(ctx, "玩家", TaskEventClick, 1))
		claim := func(store *Store) error { _, err := store.ClaimTaskReward(ctx, "玩家", def.TaskID); return err }
		if err := concurrentAssetRequests(t, s, claim, claim); !errors.Is(err, ErrTaskAlreadyClaimed) {
			t.Fatalf("同周期重复领奖 %v", err)
		}
		if v := s.client.HGet(ctx, s.resourceKey("玩家"), "gold").Val(); v != "50" {
			t.Fatalf("奖励重复到账 %s", v)
		}
	})
	t.Run("同一外观只能购买一次", func(t *testing.T) {
		s, _, _ := setupSessionStore(t)
		ctx := t.Context()
		s.shopCatalogStore = &stubShopCatalogStore{items: []ShopItem{{ItemID: "skin", ItemType: ShopItemTypeBattleClickSkin, Active: true, PriceGold: 50}}}
		requireRoomOK(t, s.client.HSet(ctx, s.resourceKey("玩家"), "gold", 50).Err())
		joinSession(t, s, "玩家")
		buy := func(store *Store) error { _, err := store.PurchaseShopItem(ctx, "玩家", "skin"); return err }
		if err := concurrentAssetRequests(t, s, buy, buy); !errors.Is(err, ErrShopItemAlreadyOwned) {
			t.Fatalf("同一商品重复购买 %v", err)
		}
		if v := s.client.HGet(ctx, s.resourceKey("玩家"), "gold").Val(); v != "0" {
			t.Fatalf("金币重复扣除 %s", v)
		}
	})
}

func TestRoomEconomyConcurrentEquipmentAndTalent(t *testing.T) {
	const name = "玩家"
	t.Run("分解仅返还一次", func(t *testing.T) {
		s, _, _ := setupSessionStore(t)
		ctx := t.Context()
		seedEquipmentDefinition(t, s, ctx, "blade", "weapon", 10)
		id := seedOwnedInstance(t, s, ctx, name, "blade")
		salvage := func(store *Store) error { _, err := store.SalvageItem(ctx, name, id); return err }
		if err := concurrentAssetRequests(t, s, salvage, salvage); !errors.Is(err, ErrAssetChanged) {
			t.Fatalf("分解重入 %v", err)
		}
		gold, stones := salvageBaseReward("普通")
		resources, err := s.resourcesForNickname(ctx, name)
		requireRoomOK(t, err)
		if resources.Gold != gold || resources.Stones != stones {
			t.Fatalf("重复返还 %+v", resources)
		}
	})
	t.Run("强化不能重复扣款", func(t *testing.T) {
		s, _, _ := setupSessionStore(t)
		ctx := t.Context()
		seedEquipmentDefinition(t, s, ctx, "blade", "weapon", 10)
		id := seedOwnedInstance(t, s, ctx, name, "blade")
		requireRoomOK(t, s.client.HSet(ctx, s.resourceKey(name), "gold", enhanceGoldCost(0), "stones", enhanceStoneCost(0)).Err())
		enhance := func(store *Store) error { _, err := store.EnhanceItem(ctx, name, id); return err }
		if err := concurrentAssetRequests(t, s, enhance, enhance); !errors.Is(err, ErrAssetChanged) {
			t.Fatalf("强化重入 %v", err)
		}
		resources, err := s.resourcesForNickname(ctx, name)
		requireRoomOK(t, err)
		if resources.Gold != 0 || resources.Stones != 0 || s.client.HGet(ctx, s.equipmentInstanceKey(id), "enhance_level").Val() != "1" {
			t.Fatal("并发强化透支余额或等级不一致")
		}
	})
	t.Run("锁定不能被旧分解方案绕过", func(t *testing.T) {
		s, _, _ := setupSessionStore(t)
		ctx := t.Context()
		seedEquipmentDefinition(t, s, ctx, "blade", "weapon", 10)
		id := seedOwnedInstance(t, s, ctx, name, "blade")
		salvage := func(store *Store) error { _, err := store.SalvageItem(ctx, name, id); return err }
		lock := func(store *Store) error { _, err := store.LockItem(ctx, name, id); return err }
		if err := concurrentAssetRequests(t, s, salvage, lock); !errors.Is(err, ErrAssetChanged) {
			t.Fatalf("旧方案仍能分解 %v", err)
		}
		if s.client.HGet(ctx, s.equipmentInstanceKey(id), "locked").Val() != "1" {
			t.Fatal("锁定的装备丢失")
		}
	})
	t.Run("重置天赋仅返还一次", func(t *testing.T) {
		s, _, _ := setupSessionStore(t)
		ctx := t.Context()
		requireRoomOK(t, s.client.HSet(ctx, s.resourceKey(name), "talent_points", 5000).Err())
		requireRoomOK(t, s.UpgradeTalent(ctx, name, "normal_core", 1))
		reset := func(store *Store) error { return store.ResetTalents(ctx, name) }
		if err := concurrentAssetRequests(t, s, reset, reset); !errors.Is(err, ErrAssetChanged) {
			t.Fatalf("重置重入 %v", err)
		}
		if v := s.client.HGet(ctx, s.resourceKey(name), "talent_points").Val(); v != "5000" {
			t.Fatalf("天赋点返还错误 %s", v)
		}
	})
}

func TestRoomEconomyInvalidCountersLeaveAssetsUnchanged(t *testing.T) {
	s, _, _ := setupSessionStore(t)
	ctx := t.Context()
	seedEquipmentDefinition(t, s, ctx, "blade", "weapon", 10)
	for _, invalid := range []string{"损坏", "01", "9223372036854775807"} {
		const name = "玩家"
		id := seedOwnedInstance(t, s, ctx, name, "blade")
		requireRoomOK(t, s.client.HSet(ctx, s.resourceKey(name), "gold", 500, "stones", 3).Err())
		requireRoomOK(t, s.client.HSet(ctx, s.equipmentInstanceKey(id), "spent_stones", invalid).Err())
		if _, err := s.EnhanceItem(ctx, name, id); err == nil {
			t.Fatal("损坏的强化记录仍可扣费")
		}
		resources, err := s.resourcesForNickname(ctx, name)
		requireRoomOK(t, err)
		if resources.Gold != 500 || resources.Stones != 3 || s.client.HGet(ctx, s.equipmentInstanceKey(id), "enhance_level").Val() != "0" {
			t.Fatalf("强化异常发生了部分扣款 %+v", resources)
		}
	}
	def := TaskDefinition{TaskID: "task", Title: "点击", Status: TaskStatusActive, EventKind: TaskEventClick, WindowKind: TaskWindowLifetime, TargetValue: 1, Rewards: TaskRewards{Gold: 1, Stones: 3}}
	s.taskDefinitionStore = &stubTaskDefinitionStore{items: []TaskDefinition{def}}
	requireRoomOK(t, s.recordTaskEvent(ctx, "领奖", TaskEventClick, 1))
	requireRoomOK(t, s.client.HSet(ctx, s.resourceKey("领奖"), "gold", math.MaxInt64).Err())
	if _, err := s.ClaimTaskReward(ctx, "领奖", def.TaskID); !errors.Is(err, ErrAssetChanged) {
		t.Fatalf("余额溢出未拒绝 %+v", err)
	}
	if s.client.HGet(ctx, s.resourceKey("领奖"), "stones").Val() != "" ||
		s.client.HGet(ctx, s.taskProgressKey("领奖", def.TaskID, def.TaskID), "claimed_at").Val() != "" {
		t.Fatal("余额溢出后仍部分发奖或标记已领")
	}
}

func TestRoomEconomyTaskProgressDoesNotOverwriteClaim(t *testing.T) {
	s, _, _ := setupSessionStore(t)
	ctx := t.Context()
	def := TaskDefinition{TaskID: "weekly", Title: "点击", Status: TaskStatusActive, EventKind: TaskEventClick, WindowKind: TaskWindowLifetime, TargetValue: 1, Rewards: TaskRewards{Gold: 50}}
	s.taskDefinitionStore = &stubTaskDefinitionStore{items: []TaskDefinition{def}}
	requireRoomOK(t, s.recordTaskEvent(ctx, "玩家", TaskEventClick, 1))
	_, err := s.ClaimTaskReward(ctx, "玩家", def.TaskID)
	requireRoomOK(t, err)
	done := make(chan error, 16)
	for range cap(done) {
		go func() { done <- s.recordTaskEvent(ctx, "玩家", TaskEventClick, 1) }()
	}
	for range cap(done) {
		requireRoomOK(t, <-done)
	}
	progress, status, _, claimedAt, err := s.taskProgressForPlayer(ctx, "玩家", def, def.TaskID)
	requireRoomOK(t, err)
	if progress != 17 || status != TaskPlayerStatusClaimed || claimedAt == 0 {
		t.Fatalf("重复事件覆盖进度或已领状态 %d %s %d", progress, status, claimedAt)
	}
}
