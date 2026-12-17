import {realtime} from '../proto/realtime.js'

export const realtimeBinaryType = {
    clickRequest: 1,
    clickAck: 2,
    publicDelta: 3,
    userDelta: 4,
    roomState: 5,
    publicMeta: 6,
    bossDelta: 7,
    bossDeltaV2: 8,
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

function clickAck(message) {
    // 一次转换，补回 proto3 省略的零值。击碎部位的 afterHp 与第一格的 x、y 均可为 0。
    const payload = toPlain(realtime.ClickAck, message)
    payload.critical ??= false
    for (const delta of payload.partStateDeltas) {
        delta.x ??= 0
        delta.y ??= 0
        delta.damage ??= 0
        delta.beforeHp ??= 0
        delta.afterHp ??= 0
        delta.partType ??= ''
    }
    for (const event of payload.talentEvents) {
        event.partX ??= 0
        event.partY ??= 0
        event.extraDamage ??= 0
    }
    if (payload.userDelta) {
        payload.userDelta.gold ??= 0
        payload.userDelta.stones ??= 0
        payload.userDelta.talentPoints ??= 0
    }
    return payload
}

function compactParts(runtime) {
    const {slots, life} = runtime
    if (slots.length > 25 || slots.length !== life.length) throw new Error('部位列长度无效')
    let seen = 0
    const parts = new Array(slots.length)
    for (let i = 0; i < slots.length; i++) {
        const raw = slots[i]
        const slot = raw & 31
        const alive = Boolean(raw & 32)
        const currentHp = int64(life[i])
        if (raw >= 64 || slot >= 25 || seen & (1 << slot) || currentHp < 0 || alive !== (currentHp > 0)) {
            throw new Error('部位坐标或血量无效')
        }
        seen |= 1 << slot
        parts[i] = {x: slot % 5, y: Math.floor(slot / 5), currentHp, alive}
    }
    return parts
}

function bossDelta(message, compact = false) {
    const runtime = message.runtime
    const currentHp = runtime ? int64(runtime.currentHp) : 0
    const bossVersion = int64(message.bossVersion)
    const baseVersion = compact ? int64(message.baseVersion) : 0
    const epoch = compact ? int64(message.epoch) : 0
    if (compact && (!message.roomId || !message.bossId || !runtime?.status || currentHp < 0 ||
        bossVersion < 0 || baseVersion < 0 || epoch < 0)) {
        throw new Error('战斗增量缺少有效基准')
    }
    return {
        type: 'boss_delta',
        payload: {
            totalVotes: int64(message.totalVotes),
            roomId: message.roomId,
            bossId: message.bossId,
            bossVersion,
            ...(compact && {
                baseVersion,
                full: message.full,
                epoch,
            }),
            bossRuntime: runtime ? {
                status: runtime.status,
                currentHp,
                defeatedAt: int64(runtime.defeatedAt),
                parts: compact ? compactParts(runtime) : runtime.parts.map((part) => ({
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
    payload.switchCooldownRemainingSeconds ??= 0
    if (!payload?.rooms || !message?.rooms) {
        return payload
    }
    payload.rooms = message.rooms.map((room) => (
        toPlain(realtime.RoomInfo, room, nestedDecodeOptions)
    ))
    return payload
}

export function encodeRealtimeClickRequest({slug, comboCount = 0, slotPlusOne, commandId, bossId, roomId, sessionId}) {
    const request = slotPlusOne ? {slotPlusOne, commandId, roomId, bossId, sessionId, comboCount} : {slug, comboCount}
    const encoded = realtime.ClickRequest.encode(request).finish()
    return packFrame(realtimeBinaryType.clickRequest, encoded)
}

export function decodeRealtimeBinaryMessage(frame) {
    const {messageType, body} = unpackFrame(frame)

    switch (messageType) {
        case realtimeBinaryType.clickRequest:
            return {
                type: 'click_request',
                payload: {comboCount: 0, ...toPlain(realtime.ClickRequest, realtime.ClickRequest.decode(body))},
            }
        case realtimeBinaryType.clickAck:
            return {type: 'click_ack', payload: clickAck(realtime.ClickAck.decode(body))}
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
        case realtimeBinaryType.userDelta: {
            const payload = toPlain(realtime.UserDelta, realtime.UserDelta.decode(body))
            for (const event of payload.talentEvents) {
                event.partX ??= 0
                event.partY ??= 0
                event.extraDamage ??= 0
            }
            return {
                type: 'user_delta',
                payload: {gold: 0, stones: 0, talentPoints: 0, ...payload},
            }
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
        case realtimeBinaryType.publicMeta: {
            const payload = toPlain(realtime.PublicMeta, realtime.PublicMeta.decode(body), sparseDecodeOptions)
            for (const item of payload.leaderboard ?? []) item.clickCount ??= 0
            for (const item of payload.bossLeaderboard ?? []) item.damage ??= 0
            return {type: 'public_meta', payload}
        }
        case realtimeBinaryType.bossDelta:
            return bossDelta(realtime.BossDelta.decode(body))
        case realtimeBinaryType.bossDeltaV2:
            return bossDelta(realtime.BossDeltaV2.decode(body), true)
        default:
            throw new Error('unsupported realtime binary message')
    }
}
