package core

import (
	"context"
	"fmt"
	"maps"
	"reflect"
	"sync/atomic"
	"testing"

	"github.com/redis/go-redis/v9"
)

type directoryMeter struct {
	loadRedisTrips
	commands atomic.Int64
}

func (m *directoryMeter) ProcessHook(next redis.ProcessHook) redis.ProcessHook {
	return m.loadRedisTrips.ProcessHook(func(ctx context.Context, cmd redis.Cmder) error {
		m.commands.Add(1)
		return next(ctx, cmd)
	})
}

func (m *directoryMeter) ProcessPipelineHook(next redis.ProcessPipelineHook) redis.ProcessPipelineHook {
	return m.loadRedisTrips.ProcessPipelineHook(func(ctx context.Context, cmds []redis.Cmder) error {
		m.commands.Add(int64(len(cmds)))
		return next(ctx, cmds)
	})
}

func TestBroadcastRoomListsBatch(t *testing.T) {
	ctx := t.Context()
	s, _, now := setupSessionStore(t)
	// 两个房间、两个队列模板，32 人在场间，另 32 人在大厅。
	names := make([]string, 64)
	for i := range names {
		names[i] = fmt.Sprintf("玩家%d", i)
		if i >= 32 {
			continue
		}
		requireRoomOK(t, s.client.HSet(ctx, s.roomSessionKey(names[i]), "room_id", "1", "id", names[i], "generation", "1", "version", i+1).Err())
	}
	requireRoomOK(t, s.client.HSet(ctx, s.roomControlKey("1"), "phase", phaseIntermission, "window_id", "window", "deadline_at", now.UnixMilli()+30_000).Err())
	requireRoomOK(t, s.client.HSet(ctx, s.roomSessionKey(names[0]), "choice_window", "window").Err())
	requireRoomOK(t, s.client.HSet(ctx, s.roomSessionKey(names[2]), "generation", "old").Err())
	requireRoomOK(t, s.client.Set(ctx, s.playerRoomCooldownKey(names[3]), now.UnixMilli()+3000, 0).Err())
	// 预热 go-redis 单命令和管线连接池，排除连接建立时的额外握手。
	_, err := s.ListRooms(ctx, names[0])
	requireRoomOK(t, err)
	_, err = s.GetBroadcastRoomLists(ctx, names)
	requireRoomOK(t, err)
	var count directoryMeter
	s.client.AddHook(&count)
	expected := make([]RoomList, len(names))
	for i, name := range names {
		expected[i], err = s.ListRooms(ctx, name)
		requireRoomOK(t, err)
	}
	oldBatches, oldCommands := count.n.Swap(0), count.commands.Swap(0)
	got, err := s.GetBroadcastRoomLists(ctx, names)
	requireRoomOK(t, err)
	t.Logf("64 人目录请求由 %d 批 %d 条命令降至 %d 批 %d 条命令", oldBatches, oldCommands, count.n.Load(), count.commands.Load())
	if count.n.Load() != 3 || count.commands.Load() != 64*2+1+2*4+2 {
		t.Fatal("应只有个人状态、房间目录和队列模板三批请求")
	}
	for i, name := range names {
		list := got[name]
		if list.Directory == nil || list.Directory.Session != nil {
			t.Fatalf("玩家 %s 的只读目录缺失或混入了个人数据", name)
		}
		actual := *list.Directory
		actual.Session = list.Session
		if !reflect.DeepEqual(actual, expected[i]) {
			t.Fatalf("%s 的目录或会话与 HTTP 读取结果不一致，得到 %+v，期望 %+v", name, actual, expected[i])
		}
	}
	a, b := got[names[0]], got[names[1]]
	if a.Directory != b.Directory || a.Session.Choice != "continue" || b.Session.Choice != "" || a.Session.SessionID == b.Session.SessionID {
		t.Fatal("同目录玩家应共享目录但隔离场间选择和会话")
	}
	if got[names[2]].Session.Phase != phaseSettling || got[names[3]].Directory == a.Directory || got[names[32]].Directory == a.Directory {
		t.Fatal("代次、冷却或大厅视角错误")
	}
	requireRoomOK(t, s.client.Set(ctx, s.roomSessionKey(names[2]), "错误数据", 0).Err())
	if lists, err := s.GetBroadcastRoomLists(ctx, names[:4]); err == nil || len(lists) != 3 || lists[names[2]].Directory != nil {
		t.Fatal("单人会话故障不得误解锁或影响其他玩家")
	}
}

func TestResolvePlayerRooms(t *testing.T) {
	ctx := t.Context()
	s, cleanup := newTestStoreWithRoomConfig(t, RoomConfig{Enabled: true, Count: 2, DefaultRoom: "1"})
	defer cleanup()
	if err := s.client.Set(ctx, s.playerRoomKey("甲"), "2", 0).Err(); err != nil {
		t.Fatal(err)
	}
	if err := s.client.Set(ctx, s.playerRoomKey("乙"), "999", 0).Err(); err != nil {
		t.Fatal(err)
	}
	check := func() {
		t.Helper()
		names := []string{"甲", "乙", "甲", "丙", "", "  丁 "}
		want := map[string]string{}
		for _, name := range names {
			room, err := s.ResolvePlayerRoom(ctx, name)
			if err != nil {
				t.Fatal(err)
			}
			want[name] = room
		}
		got, err := s.ResolvePlayerRooms(ctx, names)
		if err != nil || !maps.Equal(got, want) {
			t.Fatalf("批量解析与逐玩家不一致 %#v，期望 %#v，错误 %v", got, want, err)
		}
	}
	check()
	s.SetRoomLifecycle(&roomTestRunner{})
	if err := s.client.HSet(ctx, s.roomSessionKey("丙"), "room_id", "2").Err(); err != nil {
		t.Fatal(err)
	}
	if err := s.client.HSet(ctx, s.roomSessionKey("丁"), "room_id", "99").Err(); err != nil {
		t.Fatal(err)
	}
	check()
	if err := s.client.Set(ctx, s.roomSessionKey("丙"), "错误数据", 0).Err(); err != nil {
		t.Fatal(err)
	}
	if rooms, err := s.ResolvePlayerRooms(ctx, []string{"甲", "丙"}); err == nil || rooms["甲"] != hallRoomID || rooms["丙"] != "" {
		t.Fatal("不能把存储错误当作无会话")
	}
}

func TestBroadcastRoomSnapshotsBatch(t *testing.T) {
	ctx := t.Context()
	s, cleanup := newTestStoreWithRoomConfig(t, RoomConfig{Enabled: true, Count: 3, DefaultRoom: "1"})
	defer cleanup()
	s.SetRoomLifecycle(&roomTestRunner{})
	rooms := []string{"1", "2", "3"}
	for _, id := range rooms {
		if err := s.client.HSet(ctx, s.bossCurrentKeyForRoom(id), "id", "boss"+id, "room_id", id, "current_hp", 100).Err(); err != nil {
			t.Fatal(err)
		}
		if err := s.client.ZAdd(ctx, s.bossDamageKey("boss"+id), redis.Z{Member: "玩家" + id, Score: 90}).Err(); err != nil {
			t.Fatal(err)
		}
	}
	if err := s.client.Set(ctx, s.totalVotesKey, 123, 0).Err(); err != nil {
		t.Fatal(err)
	}
	base, err := s.GetSnapshot(ctx)
	if err != nil || base.RoomID != hallRoomID {
		t.Fatalf("大厅状态错误 %v", err)
	}
	// go-redis 单独维护管线连接池，排除首次连接握手。
	if _, err := s.GetBroadcastRoomSnapshots(ctx, rooms, base, false); err != nil {
		t.Fatal(err)
	}
	var trips loadRedisTrips
	s.client.AddHook(&trips)
	before := trips.n.Load()
	states, err := s.GetBroadcastRoomSnapshots(ctx, rooms, base, true)
	if err != nil || trips.n.Load()-before != 2 {
		t.Fatalf("三房战斗和榜单应仅有两批请求，实际 %d，错误 %v", trips.n.Load()-before, err)
	}
	before = trips.n.Load()
	for _, id := range rooms {
		expected, err := s.GetSnapshotForRoom(ctx, id)
		if err != nil || !reflect.DeepEqual(states[id], expected) {
			t.Fatalf("房间 %s 批量与单独查询不一致，实际 %+v，期望 %+v，错误 %v", id, states[id], expected, err)
		}
	}
	t.Logf("三房单查 %d 批请求，复用大厅公开数据后 2 批请求", trips.n.Load()-before)
	before = trips.n.Load()
	states, err = s.GetBroadcastRoomSnapshots(ctx, rooms, base, false)
	if err != nil || trips.n.Load()-before != 1 || states["2"].BossLeaderboard != nil {
		t.Fatal("战斗帧无需拉取伤害榜")
	}
	if err := s.client.HSet(ctx, s.bossCurrentKeyForRoom("1"), "room_id", "3").Err(); err != nil {
		t.Fatal(err)
	}
	if err := s.client.Set(ctx, s.bossDamageKey("boss2"), "错误数据", 0).Err(); err != nil {
		t.Fatal(err)
	}
	states, err = s.GetBroadcastRoomSnapshots(ctx, rooms, base, true)
	if err == nil || len(states) != 1 || states["3"].RoomID != "3" {
		t.Fatalf("故障房不得误发或影响其他房间 %+v", states)
	}
}
