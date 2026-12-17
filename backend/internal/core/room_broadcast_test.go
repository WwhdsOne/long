package core

import (
	"maps"
	"testing"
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
	if _, err := s.ResolvePlayerRooms(ctx, []string{"甲", "丙"}); err == nil {
		t.Fatal("不能把存储错误当作无会话")
	}
}
