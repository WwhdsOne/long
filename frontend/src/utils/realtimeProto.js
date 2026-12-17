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

export function int64(value) {
    if (typeof value === 'number') return value
    const number = value.toNumber()
    return Number.isSafeInteger(number) ? number : value.toString()
}

// pbjs 在原型上声明标量默认值。房间和旧版部位需要补全，其他增量只保留实际发送的字段。
const roomDefaults = toPlain(realtime.RoomInfo.prototype)
const partDefaults = toPlain(realtime.BossPart.prototype)

export function toPlain(message, sparse = false) {
    const result = message instanceof realtime.RoomInfo ? {...roomDefaults}
        : message instanceof realtime.BossPart ? {...partDefaults} : {}
    for (const key of Object.keys(message)) {
        const value = message[key]
        if (key === '$unknowns' || key === '__proto__') continue
        if (Array.isArray(value)) {
            // 新解码的列表只属于当前帧。复用数组并一次处理嵌套消息、字典和 Long。
            if (sparse && !value.length) continue
            for (let i = 0; i < value.length; i++) value[i] = fieldValue(value[i], sparse)
            result[key] = value
        } else {
            result[key] = fieldValue(value, sparse)
        }
    }
    return result
}

function fieldValue(value, sparse) {
    if (!value || typeof value !== 'object') return value
    return typeof value.toNumber === 'function' ? int64(value) : toPlain(value, sparse)
}

export function clickAck(message) {
    // 一次转换，补回 proto3 省略的零值。击碎部位的 afterHp 与第一格的 x、y 均可为 0。
    const payload = toPlain(message)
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

export function bossDelta(message, compact = false) {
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
                ...(message.acceptedSeq != null && {acceptedSeq: int64(message.acceptedSeq)}),
                ...(message.committedSeq != null && {committedSeq: int64(message.committedSeq)}),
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
                payload: {comboCount: 0, ...toPlain(realtime.ClickRequest.decode(body))},
            }
        case realtimeBinaryType.clickAck:
            return {type: 'click_ack', payload: clickAck(realtime.ClickAck.decode(body))}
        case realtimeBinaryType.publicDelta: {
            const payload = toPlain(realtime.PublicDelta.decode(body), true)
            if (payload.boss) payload.boss.parts ??= []
            return {type: 'public_delta', payload}
        }
        case realtimeBinaryType.userDelta: {
            const payload = toPlain(realtime.UserDelta.decode(body))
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
            const payload = toPlain(realtime.RoomState.decode(body))
            payload.switchCooldownRemainingSeconds ??= 0
            return {type: 'room_state', payload}
        }
        case realtimeBinaryType.publicMeta: {
            const payload = toPlain(realtime.PublicMeta.decode(body), true)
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
