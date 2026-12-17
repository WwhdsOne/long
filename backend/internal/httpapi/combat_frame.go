package httpapi

import (
	"math/bits"

	"github.com/hertz-contrib/websocket"

	"long/internal/events"
	"long/internal/realtimepb"
)

// 按共享事件和协商版本懒编码。私有数据只在同一昵称的连接间共享。
func realtimeMessageForClient(event events.ServerEvent, combatV2 bool) (realtimeOutboundFrame, bool, error) {
	if event.Resync {
		return realtimeOutboundFrame{}, false, nil
	}
	switch event.Name {
	case events.PublicStateEventName, events.PublicMetaEventName, events.UserStateEventName, events.RoomStateEventName, events.OnlineCountEventName:
		messageType := websocket.BinaryMessage
		if event.Name == events.OnlineCountEventName {
			messageType = websocket.TextMessage
		}
		compact := combatV2 && event.Combat != nil && event.Combat.Compact
		data, err := event.Binary(compact, func() ([]byte, error) {
			if event.Rooms != nil {
				return encodeRealtimeBinaryRoomState(realtimeRoomStatePayload{
					CurrentRoomID:                  event.Rooms.CurrentRoomID,
					SwitchCooldownRemainingSeconds: event.Rooms.SwitchCooldownRemainingSeconds,
					Rooms:                          event.Rooms.Rooms,
				})
			}
			if event.Combat != nil {
				if compact {
					return encodeCombatV2(event.Combat)
				}
				return encodeCombatV1(event.Combat)
			}
			// 兼容仍然只携带 JSON 的旧事件。
			frame, _, err := realtimeMessageFromEvent(event)
			return frame.payload, err
		})
		if err != nil {
			return realtimeOutboundFrame{}, false, err
		}
		return realtimeOutboundFrame{messageType: messageType, payload: data}, true, nil
	default:
		return realtimeMessageFromEvent(event)
	}
}

func encodeCombatV1(frame *events.CombatFrame) ([]byte, error) {
	message := realtimepb.BossDelta{
		TotalVotes: frame.TotalVotes, RoomId: frame.RoomID, BossId: frame.BossID, BossVersion: frame.BossVersion,
	}
	if runtime := frame.Runtime; runtime != nil {
		parts := make([]*realtimepb.BossPartRuntime, len(runtime.Parts))
		values := make([]realtimepb.BossPartRuntime, len(runtime.Parts))
		for i, part := range runtime.Parts {
			values[i] = realtimepb.BossPartRuntime{X: int32(part.X), Y: int32(part.Y), Alive: part.Alive, CurrentHp: part.CurrentHP}
			parts[i] = &values[i]
		}
		message.Runtime = &realtimepb.BossRuntime{Status: runtime.Status, CurrentHp: runtime.CurrentHP, DefeatedAt: runtime.DefeatedAt, Parts: parts}
	}
	return packRealtimeBinaryMessage(realtimeBinaryTypeBossDelta, &message)
}

func encodeCombatV2(frame *events.CombatFrame) ([]byte, error) {
	runtime := frame.Runtime
	size := bits.OnesCount32(frame.Changed)
	slots := make([]byte, 0, size)
	life := make([]int64, 0, size)
	for _, part := range runtime.Parts {
		slot := part.X + 5*part.Y
		if frame.Changed&(1<<slot) == 0 {
			continue
		}
		if part.Alive {
			slot |= 32
		}
		slots = append(slots, byte(slot))
		life = append(life, part.CurrentHP)
	}
	return packRealtimeBinaryMessage(realtimeBinaryTypeBossDeltaV2, &realtimepb.BossDeltaV2{
		TotalVotes: frame.TotalVotes, RoomId: frame.RoomID, BossId: frame.BossID, BossVersion: frame.BossVersion,
		Full: frame.Full, BaseVersion: frame.BaseVersion, Epoch: frame.Epoch,
		Runtime: &realtimepb.BossRuntimeV2{Status: runtime.Status, CurrentHp: runtime.CurrentHP, DefeatedAt: runtime.DefeatedAt, Slots: slots, Life: life},
	})
}
