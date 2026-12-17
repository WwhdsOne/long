import {describe, expect, it, vi} from 'vitest'

import {decodeRealtimeBinaryMessage, encodeRealtimeClickRequest, realtimeBinaryType} from './realtimeProto'
import {createRealtimeTransport} from './realtimeTransport'
import {realtime} from '../proto/realtime.js'

class FakeWebSocket {
    constructor(url) {
        this.url = url
        this.sent = []
        this.closed = false
        this.onopen = null
        this.onmessage = null
        this.onerror = null
        this.onclose = null
    }

    send(payload) {
        this.sent.push(payload)
    }

    close() {
        this.closed = true
    }

    emitOpen() {
        this.onopen?.()
    }

    emitMessage(payload) {
        this.onmessage?.({
            data: typeof payload === 'string' ? payload : JSON.stringify(payload),
        })
    }

    emitBinary(payload) {
        this.onmessage?.({data: payload})
    }

    emitError() {
        this.onerror?.(new Error('socket failed'))
    }

    emitClose() {
        this.onclose?.()
    }
}

class FakeEventSource {
    constructor(url) {
        this.url = url
        this.closed = false
        this.onopen = null
        this.onerror = null
        this.listeners = new Map()
    }

    addEventListener(name, listener) {
        this.listeners.set(name, listener)
    }

    close() {
        this.closed = true
    }

    emitOpen() {
        this.onopen?.()
    }

    emitError() {
        this.onerror?.(new Error('event source failed'))
    }

    emitEvent(name, payload) {
        this.listeners.get(name)?.({data: JSON.stringify(payload)})
    }
}

describe('realtimeTransport', () => {
    it('精简的协议仍区分未推送的榜单、空列表和嵌套部位默认值', () => {
        const frame = (id, type, value) => Uint8Array.from([id, ...type.encode(value).finish()])
        const high = '9223372036854775807'
        const delta = decodeRealtimeBinaryMessage(frame(realtimeBinaryType.publicDelta, realtime.PublicDelta, {
            boss: {id: 'b', parts: [{maxHp: high}]},
        })).payload
        expect(delta).not.toHaveProperty('leaderboard')
        expect(delta).not.toHaveProperty('bossLeaderboard')
        expect(delta.boss.parts).toStrictEqual([{
            x: 0, y: 0, type: '', damageAffinity: '', displayName: '', imagePath: '',
            maxHp: high, currentHp: 0, armor: 0, alive: false,
        }])
        const user = decodeRealtimeBinaryMessage(frame(realtimeBinaryType.userDelta, realtime.UserDelta, {
            userStats: {clickCount: high},
            talentCombatState: {bleeds: {part: {totalDamage: high}}, doomMarkCumDamage: {part: high}, collapseParts: [0, 3]},
        })).payload
        expect(user.userStats).toStrictEqual({clickCount: high})
        expect(user.talentCombatState.bleeds).toStrictEqual({part: {totalDamage: high}})
        expect(user.talentCombatState.doomMarkCumDamage).toStrictEqual({part: high})
        expect(user.talentCombatState.collapseParts).toStrictEqual([0, 3])
        expect(user.talentCombatState.partHeavyClickCount).toStrictEqual({})
        expect(user.talentCombatState.doomMarks).toStrictEqual([])
        expect(user.recentRewards).toStrictEqual([])
        expect(user.talentEvents).toStrictEqual([])
    })
    it('Boss 大数与私有回执在解码时保留精度，省略的死亡字段解码为零', () => {
        const high = '9007199254740993'
        const frame = (id, type, value) => Uint8Array.from([id, ...type.encode(value).finish()])
        const delta = decodeRealtimeBinaryMessage(frame(realtimeBinaryType.bossDelta, realtime.BossDelta, {
            bossVersion: high, totalVotes: high, runtime: {status: 'active', currentHp: high, parts: [
                {}, {x: 4, y: 4, currentHp: high, alive: true},
            ]},
        }))
        expect(delta.payload).toMatchObject({
            bossVersion: high, totalVotes: high, bossRuntime: {currentHp: high, parts: [
                {x: 0, y: 0, currentHp: 0, alive: false},
                {x: 4, y: 4, currentHp: high, alive: true},
            ]},
        })
        const killed = decodeRealtimeBinaryMessage(frame(realtimeBinaryType.bossDelta, realtime.BossDelta, {
            runtime: {status: 'defeated'},
        }))
        expect(killed.payload.bossRuntime.currentHp).toBe(0)
        const ack = decodeRealtimeBinaryMessage(frame(realtimeBinaryType.clickAck, realtime.ClickAck, {
            myBossDamage: high, partStateDeltas: [{beforeHp: high, afterHp: 0}],
        }))
        expect(ack.payload.myBossDamage).toBe(high)
        expect(ack.payload.partStateDeltas[0]).toMatchObject({beforeHp: high, afterHp: 0})
    })

    it('WebSocket snapshot 会初始化页面状态并更新连接状态', () => {
        const snapshots = []
        const states = []
        const sockets = []
        const transport = createRealtimeTransport({
            createWebSocket(url) {
                const socket = new FakeWebSocket(url)
                sockets.push(socket)
                return socket
            },
            createEventSource() {
                throw new Error('should not create event source')
            },
            onSnapshot(publicState, userState) {
                snapshots.push({publicState, userState})
            },
            onTransportState(nextState) {
                states.push(nextState)
            },
        })

        transport.connect({nickname: '阿明'})
        sockets[0].emitOpen()
        sockets[0].emitMessage({
            type: 'snapshot',
            public: {
                buttons: [{key: 'feel', count: 3}],
            },
            user: {
                userStats: {nickname: '阿明', clickCount: 3},
            },
        })

        expect(sockets[0].sent).toEqual([
            JSON.stringify({type: 'hello', nickname: '阿明', combatV2: true}),
        ])
        expect(snapshots).toEqual([
            {
                publicState: {
                    buttons: [{key: 'feel', count: 3}],
                },
                userState: {
                    userStats: {nickname: '阿明', clickCount: 3},
                },
            },
        ])
        expect(states.at(-1)).toEqual({
            connected: true,
            degraded: false,
            mode: 'ws',
        })
    })

    it('public_delta 没有 leaderboard 字段时不会把已有榜单覆盖成空数组', () => {
        const publicDeltas = []
        const sockets = []
        const transport = createRealtimeTransport({
            createWebSocket(url) {
                const socket = new FakeWebSocket(url)
                sockets.push(socket)
                socket.emitOpen()
                return socket
            },
            createEventSource() {
                throw new Error('should not create event source')
            },
            onPublicDelta(payload) {
                publicDeltas.push(payload)
            },
        })

        transport.connect({nickname: '阿明'})

        const encoded = realtime.PublicDelta.encode(realtime.PublicDelta.create({
            totalVotes: 10,
            roomId: 'hall',
        })).finish()
        const frame = new Uint8Array(1 + encoded.length)
        frame[0] = realtimeBinaryType.publicDelta
        frame.set(encoded, 1)

        sockets[0].emitBinary(frame.buffer)

        expect(publicDeltas).toEqual([
            {
                totalVotes: 10,
                roomId: 'hall',
            },
        ])
    })

    it('click_ack 走 WebSocket 发送点击并回调最小反馈', () => {
        const sockets = []
        const clickAcks = []
        const transport = createRealtimeTransport({
            createWebSocket(url) {
                const socket = new FakeWebSocket(url)
                sockets.push(socket)
                return socket
            },
            createEventSource() {
                throw new Error('should not create event source')
            },
            onClickAck(payload) {
                clickAcks.push(payload)
            },
        })

        transport.connect({nickname: '阿明'})
        sockets[0].emitOpen()

        expect(transport.sendClick('feel')).toBe(true)
        expect(sockets[0].sent.at(-1)).toEqual(encodeRealtimeClickRequest({
            slug: 'feel',
            comboCount: 0,
        }))

        const encodedAck = realtime.ClickAck.encode(realtime.ClickAck.create({
            button: {key: 'feel'},
            delta: 1,
            critical: false,
            myBossDamage: 61,
            bossLeaderboardCount: 2,
        })).finish()
        const ackFrame = new Uint8Array(1 + encodedAck.length)
        ackFrame[0] = realtimeBinaryType.clickAck
        ackFrame.set(encodedAck, 1)
        sockets[0].emitBinary(ackFrame.buffer)

        expect(clickAcks).toEqual([
            {
                button: {key: 'feel'},
                delta: 1,
                critical: false,
                myBossDamage: 61,
                bossLeaderboardCount: 2,
                partStateDeltas: [],
                talentEvents: [],
            },
        ])
    })

    it('sendClick 不再编码鼠标轨迹摘要', () => {
        const sockets = []
        const transport = createRealtimeTransport({
            createWebSocket(url) {
                const socket = new FakeWebSocket(url)
                sockets.push(socket)
                return socket
            },
            createEventSource() {
                throw new Error('should not create event source')
            },
        })

        transport.connect({nickname: '阿明'})
        sockets[0].emitOpen()

        const summary = {
            sampleCount: 12,
            windowMs: 600,
            distanceTotal: 80,
            distanceStraight: 78,
            detourRatio: 1.025,
            speedAvg: 0.133,
            speedStdLike: 0.01,
            directionChanges: 1,
            pauseCount: 0,
            hasEffectiveMove: true,
        }
        expect(transport.sendClick('feel', 0, summary)).toBe(true)

        expect(decodeRealtimeBinaryMessage(sockets[0].sent.at(-1))).toEqual({
            type: 'click_request',
            payload: {
                slug: 'feel',
                comboCount: 0,
            },
        })
    })

    it('click_ack 的 0 坐标部位增量不会在二进制解码时丢失 x/y', () => {
        const encodedAck = realtime.ClickAck.encode(realtime.ClickAck.create({
            button: {key: 'boss-part:0-2'},
            delta: 1,
            critical: false,
            partStateDeltas: [
                {x: 0, y: 2, damage: 9, beforeHp: 40, afterHp: 31, partType: 'soft'},
            ],
        })).finish()
        const ackFrame = new Uint8Array(1 + encodedAck.length)
        ackFrame[0] = realtimeBinaryType.clickAck
        ackFrame.set(encodedAck, 1)

        expect(decodeRealtimeBinaryMessage(ackFrame)).toEqual({
            type: 'click_ack',
            payload: {
                button: {key: 'boss-part:0-2'},
                delta: 1,
                critical: false,
                partStateDeltas: [
                    {x: 0, y: 2, damage: 9, beforeHp: 40, afterHp: 31, partType: 'soft'},
                ],
                talentEvents: [],
            },
        })
    })

    it('击碎首格时补齐回执省略的坐标和剩余血量，保留大整数', () => {
        const bytes = realtime.ClickAck.encode(realtime.ClickAck.create({
            partStateDeltas: [{beforeHp: '9007199254740993', damage: '9007199254740993'}],
            talentEvents: [{talentId: 'a'}],
            userDelta: {},
        })).finish()
        expect(decodeRealtimeBinaryMessage(Uint8Array.from([2, ...bytes])).payload).toEqual({
            critical: false,
            partStateDeltas: [{x: 0, y: 0, damage: '9007199254740993', beforeHp: '9007199254740993', afterHp: 0, partType: ''}],
            talentEvents: [{talentId: 'a', partX: 0, partY: 0, extraDamage: 0}],
            userDelta: {gold: 0, stones: 0, talentPoints: 0},
        })
    })

    it('boss_delta 的 0 坐标部位不会在二进制解码时丢失 x/y', () => {
        const encoded = realtime.BossDelta.encode(realtime.BossDelta.create({
            totalVotes: 10,
            roomId: '1',
            bossId: 'boss-1',
            bossVersion: 6,
            runtime: {
                status: 'active',
                currentHp: 91,
                parts: [
                    {x: 0, y: 0, currentHp: 41, alive: true},
                    {x: 1, y: 0, currentHp: 50, alive: true},
                ],
            },
        })).finish()
        const frame = new Uint8Array(1 + encoded.length)
        frame[0] = realtimeBinaryType.bossDelta
        frame.set(encoded, 1)

        expect(decodeRealtimeBinaryMessage(frame)).toMatchObject({
            type: 'boss_delta',
            payload: {
                totalVotes: 10,
                roomId: '1',
                bossId: 'boss-1',
                bossVersion: 6,
                bossRuntime: {
                    status: 'active',
                    currentHp: 91,
                    parts: [
                        {x: 0, y: 0, currentHp: 41, alive: true},
                        {x: 1, y: 0, currentHp: 50, alive: true},
                    ],
                },
            },
        })
    })

    it('public_meta 未携带 leaderboard 时不会在二进制解码时补成空数组', () => {
        const encoded = realtime.PublicMeta.encode(realtime.PublicMeta.create({
            announcementVersion: 'ann-2',
        })).finish()
        const frame = new Uint8Array(1 + encoded.length)
        frame[0] = realtimeBinaryType.publicMeta
        frame.set(encoded, 1)

        expect(decodeRealtimeBinaryMessage(frame)).toEqual({
            type: 'public_meta',
            payload: {
                announcementVersion: 'ann-2',
            },
        })
    })

    it('online_count 可通过 WebSocket 与 SSE 回调在线人数', () => {
        const sockets = []
        const sources = []
        const onlineCounts = []
        const transport = createRealtimeTransport({
            createWebSocket(url) {
                const socket = new FakeWebSocket(url)
                sockets.push(socket)
                return socket
            },
            createEventSource(url) {
                const source = new FakeEventSource(url)
                sources.push(source)
                return source
            },
            onOnlineCount(payload) {
                onlineCounts.push(payload?.count)
            },
        })

        transport.connect({nickname: '阿明'})
        sockets[0].emitOpen()
        sockets[0].emitMessage({
            type: 'online_count',
            payload: {count: 3},
        })

        sockets[0].emitClose()
        sources[0].emitEvent('online_count', {count: 4})

        expect(onlineCounts).toEqual([3, 4])
    })

    it('public_meta 可通过 WebSocket 与 SSE 回调低频公共态', () => {
        const sockets = []
        const sources = []
        const publicMetas = []
        const transport = createRealtimeTransport({
            createWebSocket(url) {
                const socket = new FakeWebSocket(url)
                sockets.push(socket)
                return socket
            },
            createEventSource(url) {
                const source = new FakeEventSource(url)
                sources.push(source)
                return source
            },
            onPublicMeta(payload) {
                publicMetas.push(payload)
            },
        })

        transport.connect({nickname: '阿明'})
        sockets[0].emitOpen()
        const encoded = realtime.PublicMeta.encode(realtime.PublicMeta.create({
            announcementVersion: 'ann-1',
            leaderboard: [{rank: 2, nickname: '小红', clickCount: 0}],
            bossLeaderboard: [{rank: 1, nickname: '阿明', damage: 0}],
        })).finish()
        const frame = new Uint8Array(1 + encoded.length)
        frame[0] = realtimeBinaryType.publicMeta
        frame.set(encoded, 1)
        sockets[0].emitBinary(frame.buffer)

        sockets[0].emitClose()
        sources[0].emitEvent('public_meta', {
            bossLeaderboard: [{rank: 1, nickname: '阿明', damage: 66}],
        })

        expect(publicMetas).toEqual([
            {
                announcementVersion: 'ann-1',
                leaderboard: [{rank: 2, nickname: '小红', clickCount: 0}],
                bossLeaderboard: [{rank: 1, nickname: '阿明', damage: 0}],
            },
            {
                bossLeaderboard: [{rank: 1, nickname: '阿明', damage: 66}],
            },
        ])
    })

    it('room_state 可通过 WebSocket 与 SSE 回调房间列表', () => {
        const sockets = []
        const sources = []
        const roomStates = []
        const transport = createRealtimeTransport({
            createWebSocket(url) {
                const socket = new FakeWebSocket(url)
                sockets.push(socket)
                return socket
            },
            createEventSource(url) {
                const source = new FakeEventSource(url)
                sources.push(source)
                return source
            },
            onRoomState(payload) {
                roomStates.push(payload)
            },
        })

        transport.connect({nickname: '阿明'})
        sockets[0].emitOpen()

        const encoded = realtime.RoomState.encode(realtime.RoomState.create({
            currentRoomId: '2',
            switchCooldownRemainingSeconds: 6,
            rooms: [{id: '2', displayName: '二线', current: true, onlineCount: 4}],
        })).finish()
        const frame = new Uint8Array(1 + encoded.length)
        frame[0] = realtimeBinaryType.roomState
        frame.set(encoded, 1)
        sockets[0].emitBinary(frame.buffer)

        sockets[0].emitClose()
        sources[0].emitEvent('room_state', {
            currentRoomId: 'hall',
            switchCooldownRemainingSeconds: 0,
            rooms: [{id: '1', displayName: '一线', current: false, onlineCount: 2}],
        })

        expect(roomStates).toEqual([
            {
                currentRoomId: '2',
                switchCooldownRemainingSeconds: 6,
                rooms: [expect.objectContaining({id: '2', displayName: '二线', current: true, onlineCount: 4, joinable: false})],
            },
            {
                currentRoomId: 'hall',
                switchCooldownRemainingSeconds: 0,
                rooms: [{id: '1', displayName: '一线', current: false, onlineCount: 2}],
            },
        ])
    })

    it('user_delta 的 0 值不会在二进制解码时丢字段', () => {
        const encoded = realtime.UserDelta.encode(realtime.UserDelta.create({
            gold: 0,
            stones: 0,
            talentPoints: 0,
            talentEvents: [
                {talentId: 'doom-mark', partX: 0, partY: 2, extraDamage: 0},
            ],
        })).finish()
        const frame = new Uint8Array(1 + encoded.length)
        frame[0] = realtimeBinaryType.userDelta
        frame.set(encoded, 1)

        expect(decodeRealtimeBinaryMessage(frame)).toEqual({
            type: 'user_delta',
            payload: {
                gold: 0,
                recentRewards: [],
                stones: 0,
                talentPoints: 0,
                talentEvents: [
                    {
                        talentId: 'doom-mark',
                        extraDamage: 0,
                        partX: 0,
                        partY: 2,
                    },
                ],
            },
        })
    })

    it('room_state 的 0 值不会在二进制解码时丢字段', () => {
        const encoded = realtime.RoomState.encode(realtime.RoomState.create({
            currentRoomId: '2',
            switchCooldownRemainingSeconds: 0,
            rooms: [{
                id: '2',
                displayName: '二线',
                current: true,
                onlineCount: 0,
                currentBossHp: 0,
                currentBossMaxHp: 0,
                currentBossAvgHp: 0,
            }],
        })).finish()
        const frame = new Uint8Array(1 + encoded.length)
        frame[0] = realtimeBinaryType.roomState
        frame.set(encoded, 1)

        expect(decodeRealtimeBinaryMessage(frame)).toEqual({
            type: 'room_state',
            payload: {
                currentRoomId: '2',
                switchCooldownRemainingSeconds: 0,
                rooms: [expect.objectContaining({
                    id: '2',
                    displayName: '二线',
                    current: true,
                    joinable: false,
                    onlineCount: 0,
                    cycleEnabled: false,
                    currentBossHp: 0,
                    currentBossMaxHp: 0,
                    currentBossAvgHp: 0,
                })],
            },
        })
    })

    it('room_state 的 false 布尔值不会在二进制解码时丢字段', () => {
        const encoded = realtime.RoomState.encode(realtime.RoomState.create({
            currentRoomId: '2',
            switchCooldownRemainingSeconds: 0,
            rooms: [{
                id: '3',
                displayName: '三线',
                onlineCount: 0,
            }],
        })).finish()
        const frame = new Uint8Array(1 + encoded.length)
        frame[0] = realtimeBinaryType.roomState
        frame.set(encoded, 1)

        expect(decodeRealtimeBinaryMessage(frame)).toEqual({
            type: 'room_state',
            payload: {
                currentRoomId: '2',
                switchCooldownRemainingSeconds: 0,
                rooms: [expect.objectContaining({
                    id: '3',
                    displayName: '三线',
                    current: false,
                    joinable: false,
                    onlineCount: 0,
                    cycleEnabled: false,
                })],
            },
        })
    })

    it('WebSocket 断开后会自动退回 SSE 并继续消费增量事件', () => {
        const sockets = []
        const sources = []
        const publicDeltas = []
        const states = []
        const errors = []
        const transport = createRealtimeTransport({
            createWebSocket(url) {
                const socket = new FakeWebSocket(url)
                sockets.push(socket)
                return socket
            },
            createEventSource(url) {
                const source = new FakeEventSource(url)
                sources.push(source)
                return source
            },
            onPublicDelta(payload) {
                publicDeltas.push(payload)
            },
            onTransportState(nextState) {
                states.push(nextState)
            },
            onTransportError(message) {
                errors.push(message)
            },
        })

        transport.connect({nickname: '阿明'})
        sockets[0].emitOpen()
        sockets[0].emitClose()

        expect(sources).toHaveLength(1)
        expect(sources[0].url).toBe('/api/events?nickname=%E9%98%BF%E6%98%8E')
        sources[0].emitOpen()
        sources[0].emitEvent('public_state', {
            buttons: [{key: 'feel', count: 5}],
        })

        expect(publicDeltas).toEqual([
            {
                buttons: [{key: 'feel', count: 5}],
            },
        ])
        expect(states.at(-1)).toEqual({
            connected: true,
            degraded: true,
            mode: 'sse',
        })
        expect(errors.at(-1)).toContain('兼容模式')
    })
})

describe('战斗增量 V2', () => {
    function frame(slots, life) {
        const bytes = realtime.BossDeltaV2.encode({
            roomId: '2', bossId: 'b', bossVersion: 12, baseVersion: 9, epoch: 4,
            runtime: {status: 'active', currentHp: '9007199254740993', slots, life},
        }).finish()
        return Uint8Array.from([8, ...bytes])
    }

    it('按位解析 0 坐标、存活、死亡和超大血量', () => {
        expect(decodeRealtimeBinaryMessage(frame([0, 43], [0, '9007199254740993']))).toMatchObject({
            type: 'boss_delta',
            payload: {
                roomId: '2', bossId: 'b', bossVersion: 12, baseVersion: 9, epoch: 4, full: false,
                bossRuntime: {currentHp: '9007199254740993', parts: [
                    {x: 0, y: 0, currentHp: 0, alive: false},
                    {x: 1, y: 2, currentHp: '9007199254740993', alive: true},
                ]},
            },
        })
    })

    it.each([
        [[0, 0], [0, 0]], [[40], []], [[25], [0]], [[64], [0]], [[32], [0]],
        [[32], [-1]], [[0], [50]], [Array(26).fill(0), Array(26).fill(0)],
    ])('整帧拒绝非法格子或血量 %j', (slots, life) => {
        expect(() => decodeRealtimeBinaryMessage(frame(slots, life))).toThrow()
    })

    it('仅收到服务端能力确认后发送格子和命令 ID，旧 ACK 与重复 ACK 不生效', () => {
        const socket = new FakeWebSocket()
        const onClickAck = vi.fn()
        const transport = createRealtimeTransport({
            buildWebSocketUrl: () => 'wss://example.test/api/ws?lang=zh',
            createWebSocket(url) { socket.url = url; return socket },
            onClickAck,
        })
        transport.connect()
        socket.emitOpen()
        expect(socket.url).toBe('wss://example.test/api/ws?lang=zh&combat=v2')
        expect(transport.sendClick('boss-part:1-2', 3)).toBe(true)
        expect(decodeRealtimeBinaryMessage(socket.sent.at(-1)).payload).toEqual({slug: 'boss-part:1-2', comboCount: 3})
        socket.emitMessage({type: 'snapshot', combatV2: true, serverTime: 1799000000000, public: {roomId: '2', bossId: 'b'}})
        expect(transport.sendClick('boss-part:5-0', 3, {roomId: '2', bossId: 'b', sessionId: 's'})).toBe(false)
        expect(transport.sendClick('boss-part:1-2', 3, {roomId: '2', bossId: 'b'})).toBe(false)
        expect(transport.sendClick('boss-part:1-2', 3, {roomId: '2', bossId: 'b', sessionId: 's'})).toBe(true)
        const request = decodeRealtimeBinaryMessage(socket.sent.at(-1)).payload
        expect(request).toEqual({
            slotPlusOne: 12, comboCount: 3, roomId: '2', bossId: 'b', sessionId: 's', commandId: expect.stringMatching(/^179900000\d{4}\.[a-f0-9-]{32,36}$/),
        })
        const ack = (commandId) => socket.emitBinary(Uint8Array.from([2, ...realtime.ClickAck.encode(
            realtime.ClickAck.create({commandId, clickCount: '9007199254740993'}),
        ).finish()]))
        ack('expired')
        ack(request.commandId)
        ack(request.commandId)
        expect(onClickAck).toHaveBeenCalledTimes(1)
        expect(onClickAck.mock.calls[0][0].clickCount).toBe('9007199254740993')
        transport.close()
    })

    it('单次攻击出错不会抹去其余回执，超时仅同步状态且不自动补打', () => {
        vi.useFakeTimers()
        const socket = new FakeWebSocket()
        const onTransportError = vi.fn()
        const onClickAck = vi.fn()
        const transport = createRealtimeTransport({createWebSocket: () => socket, onTransportError, onClickAck})
        try {
            transport.connect()
            socket.emitOpen()
            socket.emitMessage({type: 'snapshot', combatV2: true, serverTime: 1799000000000})
            const attack = (x) => {
                expect(transport.sendClick(`boss-part:${x}-1`, 3, {roomId: '2', bossId: 'b', sessionId: 's'})).toBe(true)
                return decodeRealtimeBinaryMessage(socket.sent.at(-1)).payload.commandId
            }
            const first = attack(1)
            vi.advanceTimersByTime(1000)
            const second = attack(2)
            const third = attack(3)
            socket.emitMessage({type: 'error', code: 'BATTLE_LOCKED', commandId: first, message: '战斗已结束'})
            expect(onTransportError).toHaveBeenCalledWith('战斗已结束', 'BATTLE_LOCKED', 'boss-part:1-1')
            socket.emitMessage({type: 'click_ack', payload: {commandId: second}})
            expect(onClickAck).toHaveBeenCalledTimes(1)
            vi.advanceTimersByTime(4999)
            expect(socket.sent).toHaveLength(4)
            vi.advanceTimersByTime(1)
            expect(socket.sent.slice(4)).toEqual([JSON.stringify({type: 'sync_request'})])
            socket.emitMessage({type: 'click_ack', payload: {commandId: third}})
            socket.emitMessage({type: 'snapshot', combatV2: true})
            vi.advanceTimersByTime(8000)
            expect(onClickAck).toHaveBeenCalledTimes(1)
            expect(socket.sent).toHaveLength(5)
            expect(socket.closed).toBe(false)
        } finally {
            transport.close()
            vi.useRealTimers()
        }
    })

    it('握手超时保留 SSE，重连并完成同步后旧定时器不得关闭新连接', () => {
        vi.useFakeTimers()
        const sockets = [new FakeWebSocket(), new FakeWebSocket()]
        const source = new FakeEventSource()
        const [first, second] = sockets
        const transport = createRealtimeTransport({createWebSocket: () => sockets.shift(), createEventSource: () => source})
        try {
            transport.connect()
            first.emitOpen()
            vi.advanceTimersByTime(8000)
            expect(first.closed).toBe(true)
            expect(source.closed).toBe(false)
            vi.advanceTimersByTime(1500)
            second.emitOpen()
            expect(transport.requestSync()).toBe(true)
            second.emitMessage({type: 'snapshot', combatV2: true})
            expect(source.closed).toBe(true)
            vi.advanceTimersByTime(8000)
            expect(second.closed).toBe(false)
        } finally {
            transport.close()
            vi.useRealTimers()
        }
    })

    it('坏帧合并补包请求，等待期间不补打，恢复后可以接收有效帧', () => {
        const socket = new FakeWebSocket()
        const onBossDelta = vi.fn()
        const transport = createRealtimeTransport({createWebSocket: () => socket, onBossDelta})
        transport.connect()
        socket.emitOpen()
        socket.emitMessage({type: 'snapshot', combatV2: true})
        socket.emitBinary(frame([0, 0], [0, 0]))
        socket.emitBinary(frame([64], [0]))
        expect(transport.sendClick('boss-part:1-2', 3, {roomId: '2', bossId: 'b', sessionId: 's'})).toBe(false)
        expect(socket.sent.slice(1)).toEqual([JSON.stringify({type: 'sync_request'})])
        socket.emitMessage({type: 'snapshot', combatV2: true})
        socket.emitBinary(frame([32], [1]))
        expect(onBossDelta).toHaveBeenCalledTimes(1)
        transport.close()
    })
})
