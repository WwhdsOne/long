package core

import (
	"maps"
	"reflect"
	"testing"

	"github.com/redis/go-redis/v9"
)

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
