package httpapi

import (
	"context"

	"github.com/cloudwego/hertz/pkg/app"
	"github.com/cloudwego/hertz/pkg/protocol/consts"
	"github.com/cloudwego/hertz/pkg/route"

	"long/internal/config"
	"long/internal/core"
)

type adminRoomStore interface {
	ListRooms(context.Context, string) (core.RoomList, error)
	SetRoomDisplayName(context.Context, string, string) error
}

type roomDirectoryStore interface {
	CreateRoom(context.Context, string, string) (string, error)
	SetRoomDesiredState(context.Context, string, bool, string, string) error
}

func registerAdminRoomRoutes(router route.IRouter, options Options) {
	store, ok := options.Store.(adminRoomStore)
	if !ok {
		return
	}

	authorized := func(c *app.RequestContext) bool {
		if !isAdminAuthenticated(c, options.AdminAuthenticator) {
			writeJSON(c, consts.StatusUnauthorized, map[string]string{"error": "UNAUTHORIZED"})
			return false
		}
		return true
	}
	router.GET("/api/admin/config/runtime", func(_ context.Context, c *app.RequestContext) {
		if !authorized(c) {
			return
		}
		report := config.RuntimeStatus()
		if report.State == "" {
			writeJSON(c, consts.StatusServiceUnavailable, map[string]string{"error": "CONFIG_NOT_READY"})
			return
		}
		c.Header("Cache-Control", "no-store")
		writeJSON(c, consts.StatusOK, report)
	})
	respond := func(ctx context.Context, c *app.RequestContext, roomID string) {
		c.Header("Cache-Control", "no-store")
		if roomID != "" {
			publishChange(ctx, options.ChangePublisher, core.StateChange{
				Type: core.StateChangeBossChanged, RoomID: roomID, BroadcastUserAll: true,
			})
		}
		rooms, err := store.ListRooms(ctx, "")
		if err != nil {
			writeJSON(c, consts.StatusInternalServerError, map[string]string{"error": "ROOM_LIST_FAILED"})
			return
		}
		views := adminRoomViews(rooms.Rooms)
		if roomID == "" {
			writeJSON(c, consts.StatusOK, views)
			return
		}
		for _, room := range views {
			if room.ID == roomID {
				writeJSON(c, consts.StatusOK, room)
				return
			}
		}
		writeRoomError(c, core.ErrRoomNotFound, "ROOM_NOT_FOUND")
	}
	router.GET("/api/admin/rooms", func(ctx context.Context, c *app.RequestContext) {
		if authorized(c) {
			respond(ctx, c, "")
		}
	})

	router.PUT("/api/admin/rooms/:roomId", func(ctx context.Context, c *app.RequestContext) {
		if !authorized(c) {
			return
		}

		var body struct {
			DisplayName string `json:"displayName"`
		}
		if !bindJSON(c, &body, map[string]string{"error": "INVALID_REQUEST"}) {
			return
		}

		roomID := c.Param("roomId")
		if err := store.SetRoomDisplayName(ctx, roomID, body.DisplayName); err != nil {
			writeRoomError(c, err, "ROOM_SAVE_FAILED")
			return
		}
		respond(ctx, c, roomID)
	})
	directory, ok := store.(roomDirectoryStore)
	if !ok {
		return
	}
	router.POST("/api/admin/rooms", func(ctx context.Context, c *app.RequestContext) {
		if !authorized(c) {
			return
		}
		var body struct {
			DisplayName string `json:"displayName"`
			CommandID   string `json:"commandId"`
		}
		if !bindJSON(c, &body, map[string]string{"error": "INVALID_REQUEST"}) {
			return
		}
		id, err := directory.CreateRoom(ctx, body.DisplayName, body.CommandID)
		if err != nil {
			writeRoomError(c, err, "ROOM_CREATE_FAILED")
			return
		}
		respond(ctx, c, id)
	})
	router.PUT("/api/admin/rooms/:roomId/desired-state", func(ctx context.Context, c *app.RequestContext) {
		if !authorized(c) {
			return
		}
		var body struct {
			Open               *bool  `json:"open"`
			ExpectedGeneration string `json:"expectedGeneration"`
			CommandID          string `json:"commandId"`
		}
		if !bindJSON(c, &body, map[string]string{"error": "INVALID_REQUEST"}) {
			return
		}
		if body.Open == nil {
			writeJSON(c, consts.StatusBadRequest, map[string]string{"error": "INVALID_REQUEST"})
			return
		}
		id := c.Param("roomId")
		if err := directory.SetRoomDesiredState(ctx, id, *body.Open, body.ExpectedGeneration, body.CommandID); err != nil {
			writeRoomError(c, err, "ROOM_STATE_FAILED")
			return
		}
		respond(ctx, c, id)
	})
}

type adminRoomView struct {
	core.RoomStatus
	Settlement      *core.RoomSettlementStatus `json:"settlement,omitempty"`
	ID              string                     `json:"id"`
	DisplayName     string                     `json:"displayName"`
	CurrentBossName string                     `json:"currentBossName,omitempty"`
	CycleEnabled    bool                       `json:"cycleEnabled"`
}

func adminRoomViews(rooms []core.RoomInfo) []adminRoomView {
	items := make([]adminRoomView, 0, len(rooms))
	for _, room := range rooms {
		items = append(items, adminRoomView{
			RoomStatus:      room.RoomStatus,
			Settlement:      room.AdminSettlement,
			ID:              room.ID,
			DisplayName:     room.DisplayName,
			CurrentBossName: room.CurrentBossName,
			CycleEnabled:    room.CycleEnabled,
		})
	}
	return items
}
