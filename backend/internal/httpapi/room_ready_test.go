package httpapi

import (
	"testing"
)

func TestReadinessSeparateFromGatewayHealth(t *testing.T) {
	h, s, _ := roomRouteHandler(t)
	requestRoom(t, h, "GET", "/api/ready", nil, nil, 200, nil)
	s.SetRoomLifecycle(httpRoomRunner{})
	requestRoom(t, h, "GET", "/api/ready", nil, nil, 503, nil)
	requestRoom(t, h, "GET", "/api/health", nil, nil, 200, nil)
}
