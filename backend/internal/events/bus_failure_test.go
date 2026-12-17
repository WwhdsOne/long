package events

import (
	"context"
	"errors"
	"testing"
	"time"

	"github.com/alicebob/miniredis/v2"
	"github.com/redis/go-redis/v9"

	"long/internal/core"
)

type failedUserReader struct {
	dispatcherTestReader
	failure error
}

func (r *failedUserReader) GetRealtimeUserState(_ context.Context, name string) (core.UserState, error) {
	if name == "坏记录" {
		return core.UserState{}, r.failure
	}
	return core.UserState{Gold: 123}, nil
}

func TestDispatcherPrivateFailurePreservesOtherRecipients(t *testing.T) {
	reader := &failedUserReader{failure: errors.New("单人记录故障")}
	hub := NewHub()
	d := NewDispatcher(NewCache(reader), hub)
	bad, closeBad := hub.SubscribeWebSocket("坏记录")
	defer closeBad()
	good, closeGood := hub.SubscribeWebSocket("另一人")
	defer closeGood()
	drainEvents(bad)
	drainEvents(good)

	err := d.HandleChange(t.Context(), core.StateChange{Type: core.StateChangeButtonClicked, BroadcastUserAll: true})
	if !errors.Is(err, reader.failure) {
		t.Fatalf("应返回读取错误供记录，实际 %v", err)
	}
	readEventByName(t, good, UserStateEventName)
	select {
	case event := <-bad:
		if event.Name == UserStateEventName {
			t.Fatal("读取失败时不得覆盖玩家资产")
		}
	default:
	}
}

func TestDispatcherBusKeepsNextMessageOnHandlerFailure(t *testing.T) {
	db := miniredis.RunT(t)
	client := redis.NewClient(&redis.Options{Addr: db.Addr()})
	defer client.Close()
	bus := NewRedisChangeBus(client, "changes")
	ctx, cancel := context.WithTimeout(t.Context(), 3*time.Second)
	defer cancel()
	done := make(chan error, 1)
	received := make(chan string, 2)
	go func() {
		done <- bus.Listen(ctx, func(_ context.Context, change core.StateChange) error {
			received <- change.Nickname
			if change.Nickname == "第一人" {
				return errors.New("模拟单人读取失败")
			}
			return nil
		})
	}()
	for db.PubSubNumSub("changes")["changes"] == 0 {
		if ctx.Err() != nil {
			t.Fatal("未建立 Redis 订阅")
		}
		time.Sleep(time.Millisecond)
	}
	for _, name := range []string{"第一人", "第二人"} {
		if err := bus.PublishChange(ctx, core.StateChange{Type: core.StateChangeRoomMembership, Nickname: name}); err != nil {
			t.Fatal(err)
		}
		select {
		case got := <-received:
			if got != name {
				t.Fatalf("订阅收到 %s，期望 %s", got, name)
			}
		case err := <-done:
			t.Fatalf("单条处理失败时不应断开订阅，错误 %v", err)
		case <-ctx.Done():
			t.Fatal("未收到后续消息")
		}
	}
	cancel()
	select {
	case err := <-done:
		if err != nil {
			t.Fatal(err)
		}
	case <-time.After(time.Second):
		t.Fatal("取消后订阅未退出")
	}
}
