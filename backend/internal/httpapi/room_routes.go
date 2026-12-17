package httpapi

import (
	"context"
	"errors"
	"strings"

	"github.com/cloudwego/hertz/pkg/app"
	"github.com/cloudwego/hertz/pkg/protocol/consts"
	"github.com/cloudwego/hertz/pkg/route"

	"long/internal/core"
)

type roomStore interface {
	ListRooms(context.Context, string) (core.RoomList, error)
	SwitchPlayerRoom(context.Context, string, string) (core.RoomSwitchResult, error)
}

type roomSessionStore interface {
	GetRoomSession(context.Context, string) (core.RoomSessionView, error)
	ChooseRoom(context.Context, string, core.RoomChoice) (core.RoomSessionView, error)
}

func writeRoomError(c *app.RequestContext, err error, fallback string) {
	status, code := consts.StatusInternalServerError, fallback
	switch {
	case errors.Is(err, core.ErrRoomNotFound):
		status, code = consts.StatusBadRequest, "ROOM_NOT_FOUND"
	case errors.Is(err, core.ErrRoomNotJoinable):
		status, code = consts.StatusBadRequest, "ROOM_NOT_JOINABLE"
	case errors.Is(err, core.ErrRoomSwitchCooldown):
		status, code = consts.StatusTooManyRequests, "ROOM_SWITCH_COOLDOWN"
	case errors.Is(err, core.ErrBattleLocked):
		status, code = consts.StatusConflict, "BATTLE_LOCKED"
	case errors.Is(err, core.ErrRoomWindowClosed):
		status, code = consts.StatusConflict, "WINDOW_CLOSED"
	case errors.Is(err, core.ErrRoomCommandConflict):
		status, code = consts.StatusConflict, "ROOM_COMMAND_CONFLICT"
	case errors.Is(err, core.ErrRoomGenerationConflict):
		status, code = consts.StatusConflict, "ROOM_GENERATION_CONFLICT"
	case errors.Is(err, core.ErrRoomStartFailed):
		status, code = consts.StatusServiceUnavailable, "ROOM_START_FAILED"
	case writeNicknameError(c, err):
		return
	}
	writeJSON(c, status, map[string]string{"error": code})
}

// 带昵称的读请求来自已登录页面。凭证过期或切换了账号时，请客户端重新登录。
func roomReader(ctx context.Context, c *app.RequestContext, auth PlayerAuthenticator) (string, bool) {
	c.Header("Cache-Control", "no-store")
	nickname := resolvedPlayerNicknameForRead(ctx, c, auth)
	if expected := strings.TrimSpace(c.Query("nickname")); auth != nil && expected != "" && expected != nickname {
		writeJSON(c, consts.StatusUnauthorized, map[string]string{"error": "UNAUTHORIZED"})
		return "", false
	}
	return nickname, true
}

func registerRoomRoutes(router route.IRouter, options Options) {
	store, ok := options.Store.(roomStore)
	if !ok {
		return
	}

	router.GET("/api/rooms", func(ctx context.Context, c *app.RequestContext) {
		nickname, ok := roomReader(ctx, c, options.PlayerAuthenticator)
		if !ok {
			return
		}
		rooms, err := store.ListRooms(ctx, nickname)
		if err != nil {
			if writeNicknameError(c, err) {
				return
			}
			writeJSON(c, consts.StatusInternalServerError, map[string]string{"error": "ROOM_LIST_FAILED"})
			return
		}
		writeBattleJSON(c, rooms)
	})

	router.POST("/api/rooms/join", func(ctx context.Context, c *app.RequestContext) {
		var body struct {
			Nickname string `json:"nickname"`
			RoomID   string `json:"roomId"`
		}
		if !bindJSON(c, &body, map[string]string{"error": "INVALID_REQUEST"}) {
			return
		}
		nickname, ok := resolvedPlayerNickname(ctx, c, options.PlayerAuthenticator, body.Nickname)
		if !ok {
			return
		}
		result, err := store.SwitchPlayerRoom(ctx, nickname, body.RoomID)
		if err != nil {
			writeRoomError(c, err, "ROOM_JOIN_FAILED")
			return
		}

		publishChange(ctx, options.ChangePublisher, core.StateChange{
			Type:     core.StateChangeRoomMembership,
			Nickname: nickname,
			RoomID:   result.CurrentRoomID,
		})
		writeBattleJSON(c, result)
	})

	sessions, ok := store.(roomSessionStore)
	if !ok {
		return
	}
	if tickets, ok := store.(interface {
		IssueBattleTicket(context.Context, string, string) (core.BattleTicket, error)
	}); ok {
		router.POST("/api/rooms/battle-ticket", func(ctx context.Context, c *app.RequestContext) {
			c.Header("Cache-Control", "no-store")
			nickname, authenticated := requireAuthenticatedPlayerNickname(ctx, c, options.PlayerAuthenticator)
			if !authenticated {
				return
			}
			ticket, err := tickets.IssueBattleTicket(ctx, nickname, requestIP(c))
			if err != nil {
				writeRoomError(c, err, "BATTLE_TICKET_FAILED")
				return
			}
			writeJSON(c, consts.StatusOK, ticket)
		})
	}
	router.GET("/api/rooms/session", func(ctx context.Context, c *app.RequestContext) {
		nickname, ok := roomReader(ctx, c, options.PlayerAuthenticator)
		if !ok {
			return
		}
		view, err := sessions.GetRoomSession(ctx, nickname)
		if err != nil {
			writeRoomError(c, err, "ROOM_SESSION_FAILED")
			return
		}
		writeJSON(c, consts.StatusOK, view)
	})
	router.POST("/api/rooms/choice", func(ctx context.Context, c *app.RequestContext) {
		var body struct {
			Nickname string `json:"nickname"`
			core.RoomChoice
		}
		if !bindJSON(c, &body, map[string]string{"error": "INVALID_REQUEST"}) {
			return
		}
		nickname, ok := resolvedPlayerNickname(ctx, c, options.PlayerAuthenticator, body.Nickname)
		if !ok {
			if options.PlayerAuthenticator == nil {
				writeJSON(c, consts.StatusUnauthorized, map[string]string{"error": "UNAUTHORIZED"})
			}
			return
		}
		view, err := sessions.ChooseRoom(ctx, nickname, body.RoomChoice)
		if err != nil {
			writeRoomError(c, err, "ROOM_CHOICE_FAILED")
			return
		}
		if body.Choice == "exit" {
			publishChange(ctx, options.ChangePublisher, core.StateChange{
				Type: core.StateChangeRoomMembership, Nickname: nickname, RoomID: view.CurrentRoomID,
			})
		}
		writeJSON(c, consts.StatusOK, view)
	})
}
