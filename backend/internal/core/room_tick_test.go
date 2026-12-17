package core

import (
	"context"
	"sync/atomic"
	"testing"
	"time"

	"github.com/redis/go-redis/v9"
)

type blockedRoomHistory struct {
	failingRoomHistory
	started chan struct{}
	release chan struct{}
	calls   atomic.Int32
}

func (h *blockedRoomHistory) SaveBossHistory(ctx context.Context, entry BossHistoryEntry) error {
	if entry.RoomID != "1" {
		return nil
	}
	if h.calls.Add(1) == 1 {
		close(h.started)
	}
	select {
	case <-h.release:
		return nil
	case <-ctx.Done():
		return ctx.Err()
	}
}

func TestRoomTickIsolatesBlockedHistory(t *testing.T) {
	s, _ := newDirectoryFixture(t, 2)
	ctx, cancel := context.WithCancel(t.Context())
	defer cancel()
	current := time.Now()
	var offset atomic.Int64
	s.now = func() time.Time { return current.Add(time.Duration(offset.Load())) }
	history := &blockedRoomHistory{started: make(chan struct{}), release: make(chan struct{})}
	s.bossHistoryStore = history
	for _, room := range []string{"1", "2"} {
		member, err := s.SwitchPlayerRoom(ctx, "玩家"+room, room)
		requireRoomOK(t, err)
		id := member.Session.BossID
		requireRoomOK(t, s.client.HSet(ctx, s.bossCurrentKeyForRoom(room), "status", bossStatusDefeated, "current_hp", "0", "defeated_at", current.Unix()).Err())
		requireRoomOK(t, s.client.ZAdd(ctx, s.bossDamageKey(id), redis.Z{Score: 50, Member: "玩家" + room}).Err())
		requireRoomOK(t, s.client.HSet(ctx, s.roomControlKey(room), "phase", phaseIntermission, "window_id", id, "started_at", current.UnixMilli(), "deadline_at", current.Add(roomChoicePeriod).UnixMilli()).Err())
		if room == "2" {
			requireRoomOK(t, s.client.HSet(ctx, s.roomControlKey(room), "settled_boss", id).Err())
		}
	}
	ticks := make(chan time.Time)
	changes := make(chan StateChange, 8)
	failures := make(chan error, 8)
	done := make(chan struct{})
	go func() {
		defer close(done)
		s.RunRoomSessions(ctx, ticks, func(change StateChange) { changes <- change }, func(err error) { failures <- err })
	}()
	defer func() {
		cancel()
		select {
		case <-done:
		case <-time.After(2 * time.Second):
			t.Error("调度器关闭时未回收执行中的任务")
		}
	}()
	tick := func() {
		t.Helper()
		select {
		case ticks <- s.now():
		case <-time.After(2 * time.Second):
			t.Fatal("其他房间阻塞本轮窗口扫描")
		}
	}
	tick()
	select {
	case <-history.started:
	case <-time.After(2 * time.Second):
		t.Fatal("未触发待结算房间的历史归档")
	}
	// 第一间房在窗口到期前卡住，第二间房直到之后的扫描才需要清退。
	offset.Store(int64(roomChoicePeriod))
	for range 3 {
		tick()
	}
	select {
	case c := <-changes:
		if c.RoomID != "2" || !c.BroadcastUserAll {
			t.Fatalf("正常房间未及时广播清退 %+v", c)
		}
	case err := <-failures:
		t.Fatal(err)
	case <-time.After(2 * time.Second):
		t.Fatal("阻塞房间影响了正常房间到期清退")
	}
	other, err := s.GetRoomSession(ctx, "玩家2")
	requireRoomOK(t, err)
	if other.Session != nil {
		t.Fatal("正常房间仍在战斗锁定中")
	}
	close(history.release)
	select {
	case c := <-changes:
		if c.RoomID != "1" {
			t.Fatalf("恢复后未广播结算 %+v", c)
		}
	case err := <-failures:
		t.Fatal(err)
	case <-time.After(2 * time.Second):
		t.Fatal("待结算房间未恢复")
	}
	tick()
	close(ticks)
	select {
	case <-done:
	case <-time.After(2 * time.Second):
		t.Fatal("结束时未等待到期清退")
	}
	view, err := s.GetRoomSession(ctx, "玩家1")
	requireRoomOK(t, err)
	if view.Session != nil || history.calls.Load() != 1 || s.client.Get(ctx, s.totalBossKillsKey()).Val() != "1" {
		t.Fatalf("重复结算或未能回收原房间 %v, %d", view.Session, history.calls.Load())
	}
}

func TestRoomTickCancellationPreservesPendingSettlement(t *testing.T) {
	s, _, _ := setupSessionStore(t)
	boss := pendingBoss(t, s)
	history := &blockedRoomHistory{started: make(chan struct{}), release: make(chan struct{})}
	s.bossHistoryStore = history
	ctx, cancel := context.WithCancel(t.Context())
	defer cancel()
	ticks := make(chan time.Time, 1)
	ticks <- s.now()
	done := make(chan struct{})
	go func() {
		defer close(done)
		s.RunRoomSessions(ctx, ticks, nil, nil)
	}()
	select {
	case <-history.started:
	case <-time.After(2 * time.Second):
		t.Fatal("未能进入待归档状态")
	}
	cancel()
	select {
	case <-done:
	case <-time.After(2 * time.Second):
		t.Fatal("服务退出时未释放执行中的结算")
	}
	if s.client.Exists(t.Context(), s.bossRewardLockKey(boss.ID)).Val() != 0 {
		t.Fatal("取消中的结算被错误标记为已完成")
	}
	close(history.release)
	requireRoomOK(t, s.TickRoomSessions(t.Context()))
	plan, err := s.planBossSettlement(t.Context(), boss)
	requireRoomOK(t, err)
	verifySettlement(t, s, boss, plan)
}
