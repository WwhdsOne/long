import {realtime} from '../proto/realtime.js'

export const realtimeBinaryType = {
    clickRequest: 1,
    clickAck: 2,
    publicDelta: 3,
    userDelta: 4,
    roomState: 5,
    publicMeta: 6,
    bossDelta: 7,
}

const decodeOptions = {
    arrays: true,
    objects: true,
}

const sparseDecodeOptions = {
    arrays: false,
    objects: true,
}

const nestedDecodeOptions = {
    defaults: true,
    arrays: true,
    objects: true,
}

function packFrame(messageType, encoded) {
    const body = encoded instanceof Uint8Array ? encoded : new Uint8Array(encoded)
    const frame = new Uint8Array(1 + body.length)
    frame[0] = messageType
    frame.set(body, 1)
    return frame
}

function unpackFrame(frame) {
    const bytes = frame instanceof Uint8Array ? frame : new Uint8Array(frame)
    if (bytes.length < 1) {
        throw new Error('empty realtime binary frame')
    }
    return {
        messageType: bytes[0],
        body: bytes.subarray(1),
    }
}

function int64(value) {
    if (typeof value === 'number') return value
    const number = value.toNumber()
    return Number.isSafeInteger(number) ? number : value.toString()
}

// 保留 protobufjs 的 Long，避免转换成 Number 后再转字符串时丢失低位。
function mapLongs(object) {
    for (const key of Object.keys(object)) {
        const value = object[key]
        if (value && typeof value === 'object') {
            object[key] = typeof value.toNumber === 'function' ? int64(value) : mapLongs(value)
        }
    }
    return object
}

function toPlain(messageType, message, options = decodeOptions) {
    return mapLongs(messageType.toObject(message, options))
}

function normalizeBossPartsFromMessage(payload, message) {
    if (!payload?.boss || !message?.boss?.parts) {
        return payload
    }
    payload.boss.parts = message.boss.parts.map((part) => (
        toPlain(realtime.BossPart, part, nestedDecodeOptions)
    ))
    return payload
}

function normalizePartStateDeltasFromMessage(payload, message) {
    if (!payload || !message?.partStateDeltas) {
        return payload
    }
    payload.partStateDeltas = message.partStateDeltas.map((delta) => (
        toPlain(realtime.BossPartStateDelta, delta, nestedDecodeOptions)
    ))
    return payload
}

function bossDelta(message) {
    const runtime = message.runtime
    return {
        type: 'boss_delta',
        payload: {
            totalVotes: int64(message.totalVotes),
            roomId: message.roomId,
            bossId: message.bossId,
            bossVersion: int64(message.bossVersion),
            bossRuntime: runtime ? {
                status: runtime.status,
                currentHp: int64(runtime.currentHp),
                defeatedAt: int64(runtime.defeatedAt),
                parts: runtime.parts.map((part) => ({
                    x: part.x,
                    y: part.y,
                    currentHp: int64(part.currentHp),
                    alive: part.alive,
                })),
            } : null,
        },
    }
}

function normalizeRoomStateRoomsFromMessage(payload, message) {
    if (!payload?.rooms || !message?.rooms) {
        return payload
    }
    payload.rooms = message.rooms.map((room) => (
        toPlain(realtime.RoomInfo, room, nestedDecodeOptions)
    ))
    return payload
}

export function encodeRealtimeClickRequest({slug, comboCount = 0}) {
    const encoded = realtime.ClickRequest.encode(realtime.ClickRequest.create({
        slug,
        comboCount,
    })).finish()
    return packFrame(realtimeBinaryType.clickRequest, encoded)
}

export function decodeRealtimeBinaryMessage(frame) {
    const {messageType, body} = unpackFrame(frame)

    switch (messageType) {
        case realtimeBinaryType.clickRequest:
            return {
                type: 'click_request',
                payload: toPlain(realtime.ClickRequest, realtime.ClickRequest.decode(body)),
            }
        case realtimeBinaryType.clickAck: {
            const message = realtime.ClickAck.decode(body)
            return {
                type: 'click_ack',
                payload: normalizePartStateDeltasFromMessage(
                    toPlain(realtime.ClickAck, message),
                    message,
                ),
            }
        }
        case realtimeBinaryType.publicDelta: {
            const message = realtime.PublicDelta.decode(body)
            return {
                type: 'public_delta',
                payload: normalizeBossPartsFromMessage(
                    toPlain(realtime.PublicDelta, message, sparseDecodeOptions),
                    message,
                ),
            }
        }
        case realtimeBinaryType.userDelta:
            return {
                type: 'user_delta',
                payload: toPlain(realtime.UserDelta, realtime.UserDelta.decode(body)),
            }
        case realtimeBinaryType.roomState: {
            const message = realtime.RoomState.decode(body)
            return {
                type: 'room_state',
                payload: normalizeRoomStateRoomsFromMessage(
                    toPlain(realtime.RoomState, message),
                    message,
                ),
            }
        }
        case realtimeBinaryType.publicMeta:
            return {
                type: 'public_meta',
                payload: toPlain(realtime.PublicMeta, realtime.PublicMeta.decode(body), sparseDecodeOptions),
            }
        case realtimeBinaryType.bossDelta:
            return bossDelta(realtime.BossDelta.decode(body))
        default:
            throw new Error('unsupported realtime binary message')
    }
}
