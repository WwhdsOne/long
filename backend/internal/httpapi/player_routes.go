package httpapi

import "github.com/cloudwego/hertz/pkg/route"

func registerPlayerActionRoutes(router route.IRouter, options Options) {
	registerBattleRoutes(router, options)
	registerEquipmentRoutes(router, options)
}
