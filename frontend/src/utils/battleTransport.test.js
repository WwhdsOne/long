import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {realtime} from '../proto/realtime.js'
import {createRealtimeTransport} from './realtimeTransport.js'
import * as client from './battleGrpc.js'

const session = {roomId: '2', bossId: 'b', sessionId: 's', phase: 'fighting'}
const path = '/battle/2/realtime.Battle/Play'
const ticket = {roomId: '2', bossId: 'b', sessionId: 's', url: path, epoch: 3, ticket: '一次性票据'}
const base = {acceptedSeq: 0, committedSeq: 0, epoch: 3}
const snapshot = {
    ...base, sessionId: 's', serverTime: 1799000000000, bossVersion: 8,
    bossStatic: {id: 'b', roomId: '2', maxHp: 4, parts: [{maxHp: 4}]},
    bossRuntime: {status: 'active', currentHp: 4, parts: [{currentHp: 4, alive: true}]},
    userStats: {nickname: '甲'}, myBossStats: {nickname: '甲'},
}
const patch = {roomId: '2', bossId: 'b', bossVersion: 9, baseVersion: 8, runtime: {status: 'active', currentHp: 4}}
let sockets, handlers, transport

// 只替换原生 WebSocket。握手、帧封装、流解析、尾部状态均由真实 gRPC 客户端完成。
class Socket {
    CONNECTING = 0
    readyState = 0
    sent = []

    constructor(url, protocols) {
        this.url = url
        this.protocols = protocols
        sockets.push(this)
    }
    open() {
        this.readyState = 1
        this.onopen()
        this.frame(128, new TextEncoder().encode('content-type: application/grpc-web+proto\r\n'))
    }
    send(data) {
        this.sent.push(new Uint8Array(data))
    }
    frame(flag, data) {
        const wire = new Uint8Array(5 + data.byteLength)
        wire[0] = flag
        new DataView(wire.buffer).setUint32(1, data.length)
        wire.set(data, 5)
        this.onmessage({data: wire.buffer})
    }
    output(message) {
        this.frame(0, realtime.BattleOutput.encode(message).finish())
    }
    read(index = -1) {
        const wire = this.sent.at(index)
        expect([...wire.slice(0, 2)]).toEqual([0, 0])
        expect(new DataView(wire.buffer).getUint32(2)).toBe(wire.length - 6)
        return realtime.BattleInput.decode(wire.subarray(6))
    }
    close() {
        this.readyState = 3
        this.onclose?.()
    }
}

beforeEach(() => {
    vi.useFakeTimers()
    vi.stubGlobal('WebSocket', Socket)
    vi.stubGlobal('location', {origin: 'https://local.test'})
    vi.stubGlobal('fetch', vi.fn().mockImplementation(async () => Response.json(ticket)))
    sockets = []
    handlers = {
        onBattleRollback: vi.fn(), onBattleSync: vi.fn(), onSnapshot: vi.fn(), onBossDelta: vi.fn(),
        onTransportError: vi.fn(), onTransportState: vi.fn(), onClickAck: vi.fn(), onClickSettled: vi.fn(),
        createEventSource: vi.fn(), createWebSocket: vi.fn(), loadBattleClient: async () => client,
    }
    transport = createRealtimeTransport(handlers)
})

afterEach(() => {
    transport.close()
    vi.clearAllTimers()
    vi.useRealTimers()
    vi.unstubAllGlobals()
})

async function join(baseline = snapshot) {
    await transport.connect({session})
    const ws = sockets[0]
    ws.open()
    expect(transport.sendClick('boss-part:1-1', 0, session)).toBe(false)
    ws.output({snapshot: baseline})
    return ws
}

function attack(ws, x = 1) {
    expect(transport.sendClick('boss-part:' + x + '-2', 3, session)).toBe(true)
    return ws.read().click
}

describe('同源 gRPC 战斗双向流', () => {
    it('首条 protobuf 使用短期票据，快照保留原点与零值，攻击只发给当前房间', async () => {
        const ws = await join()
        expect(fetch).toHaveBeenCalledWith('/api/rooms/battle-ticket', expect.objectContaining({
            credentials: 'same-origin', body: '{}', method: 'POST', redirect: 'error',
        }))
        expect(ws.url).toBe('wss://local.test' + path)
        expect(ws.protocols).toEqual(['grpc-websockets'])
        const headers = new TextDecoder().decode(ws.sent[0])
        expect(headers).toContain('content-type: application/grpc-web+proto\r\n')
        expect(headers).toContain('x-grpc-web: 1\r\n')
        expect(headers).not.toContain(ticket.ticket)
        expect(ws.read().ticket).toBe(ticket.ticket)
        expect(handlers.onSnapshot).toHaveBeenCalledWith(expect.objectContaining({
            ...base, bossStatic: expect.objectContaining({parts: [expect.objectContaining({x: 0, y: 0})]}),
        }), expect.objectContaining({userStats: {nickname: '甲', clickCount: 0}}), false)
        expect(handlers.onBattleSync).toHaveBeenLastCalledWith('synced')
        expect(transport.sendClick('boss-part:5-0', 3, session)).toBe(false)
        expect(transport.sendClick('boss-part:1-1', 3, {...session, sessionId: '其他'})).toBe(false)
        const click = attack(ws)
        expect(click).toMatchObject({slotPlusOne: 12, roomId: '2', bossId: 'b', sessionId: 's'})
        expect(click.comboCount.toNumber()).toBe(3)
        expect(click.commandId).toMatch(/^179900000\d{4}\.[a-f0-9-]{32,36}$/)
        expect(transport.sendClick('boss-part:1-2', 0, session)).toBe(false)
        expect(handlers.createWebSocket).not.toHaveBeenCalled()
        expect(handlers.createEventSource).not.toHaveBeenCalled()
    })

    it('重连首帧恢复技能进度与连击剩余时间，不等下一次攻击', async () => {
        await join({...snapshot, comboCount: 6, comboRemainingMs: 2800, talentCombatState: {
            omenStacks: 4, magicEchoExpiresAt: 1799000005, partMagicTriggerCount: {'0-0': 12},
            bleeds: {'0-0': {startedAtMs: 1799000000000, nextTickAtMs: 1799000000200}},
        }})
        expect(handlers.onSnapshot).toHaveBeenCalledWith(expect.any(Object), expect.objectContaining({
            comboCount: 6, comboRemainingMs: 2800, talentCombatState: expect.objectContaining({
                omenStacks: 4, magicEchoExpiresAt: 1799000005, partMagicTriggerCount: {'0-0': 12},
                bleeds: {'0-0': {startedAtMs: 1799000000000, nextTickAtMs: 1799000000200}},
            }),
        }), false)
    })

    it('个人回执领先公共广播时保持未同步，纯同步帧无需部位变化即可确认，保留 int64 精度', async () => {
        const high = '9007199254740993'
        const ws = await join()
        const {commandId} = attack(ws)
        const ack = {...base, commandId, acceptedSeq: high, clickCount: high}
        ws.output({ack})
        ws.output({ack})
        expect(handlers.onClickAck).toHaveBeenCalledTimes(1)
        expect(handlers.onClickAck).toHaveBeenCalledWith(expect.objectContaining({acceptedSeq: high, clickCount: high, committedSeq: 0}))
        ws.output({delta: {...patch, ...base, acceptedSeq: 1, committedSeq: 1}})
        expect(handlers.onBattleSync).toHaveBeenLastCalledWith('pending')
        ws.output({delta: {...patch, ...base, bossVersion: 10, baseVersion: 9, acceptedSeq: high, committedSeq: high}})
        expect(handlers.onBattleSync).toHaveBeenLastCalledWith('synced')
        const latest = handlers.onBossDelta.mock.lastCall[0]
        expect(latest.bossRuntime.parts).toEqual([])
        expect(latest).not.toHaveProperty('totalVotes')
        expect(handlers.onBattleRollback).not.toHaveBeenCalled()
    })

    it.each(['COMMAND_ACCEPTED', 'COMMAND_COMMITTED'])('幂等响应 %s 静默解除对应按钮，直接等待房间快照', async code => {
        const ws = await join()
        const first = attack(ws)
        const second = attack(ws, 2)
        ws.output({error: {code, commandId: first.commandId}})
        expect(handlers.onClickSettled).toHaveBeenCalledWith('boss-part:1-2')
        expect(handlers.onClickAck).not.toHaveBeenCalled()
        expect(handlers.onTransportError).not.toHaveBeenCalled()
        const committedSeq = code === 'COMMAND_ACCEPTED' ? 0 : 1
        ws.output({snapshot: {...snapshot, acceptedSeq: 1, committedSeq}})
        expect(handlers.onBattleSync).toHaveBeenLastCalledWith(committedSeq ? 'synced' : 'pending')
        expect(handlers.onSnapshot.mock.lastCall[2]).toBe(true)
        ws.output({ack: {...base, commandId: second.commandId, acceptedSeq: 2, committedSeq}})
        expect(handlers.onClickAck).toHaveBeenCalledTimes(1)
        await vi.advanceTimersByTimeAsync(6000)
        expect(ws.sent).toHaveLength(4)
    })

    it('迟到的历史受理回执仅清除对应按钮，不重复显示伤害或覆盖更新的个人快照', async () => {
        const ws = await join()
        const {commandId} = attack(ws)
        ws.output({snapshot: {...snapshot, acceptedSeq: 5, committedSeq: 5}})
        ws.output({ack: {...base, commandId, acceptedSeq: 3, committedSeq: 5}})
        expect(handlers.onClickSettled).toHaveBeenCalledWith('boss-part:1-2')
        expect(handlers.onClickAck).not.toHaveBeenCalled()
        expect(handlers.onBattleSync).toHaveBeenLastCalledWith('synced')
        await vi.advanceTimersByTimeAsync(6000)
        expect(ws.sent).toHaveLength(3)
    })

    it('断线重领票据，旧连接迟到回执无效，换代只在新快照确认后提示回退，绝不自动重发', async () => {
        const ws = await join({...snapshot, acceptedSeq: 5, committedSeq: 3})
        const {commandId} = attack(ws)
        ws.frame(128, new TextEncoder().encode('grpc-status: 14\r\n'))
        ws.close()
        expect(handlers.onBattleSync).toHaveBeenLastCalledWith('recovering')
        fetch.mockResolvedValueOnce(Response.json({...ticket, ticket: '第二张', epoch: 4}))
        await vi.advanceTimersByTimeAsync(800)
        const next = sockets[1]
        next.open()
        expect(next.read().ticket).toBe('第二张')
        ws.output({ack: {...base, acceptedSeq: 6, commandId}})
        expect(handlers.onClickAck).not.toHaveBeenCalled()
        expect(handlers.onBattleRollback).not.toHaveBeenCalled()
        next.output({snapshot: {...snapshot, epoch: 4, acceptedSeq: 3, committedSeq: 3}})
        expect(handlers.onBattleRollback).toHaveBeenCalledOnce()
        expect(handlers.onBattleSync).toHaveBeenLastCalledWith('synced')
        expect(next.sent).toHaveLength(2)
        expect(fetch).toHaveBeenCalledTimes(2)
        expect(handlers.createEventSource).not.toHaveBeenCalled()
    })

    it('单击错误与其他命令隔离，超时只拉完整快照，恢复前禁止攻击并忽略迟到回执', async () => {
        const ws = await join()
        const first = attack(ws)
        const second = attack(ws, 2)
        ws.output({error: {commandId: first.commandId, code: 'BATTLE_LOCKED', message: '战斗已结束'}})
        expect(handlers.onTransportError).toHaveBeenCalledWith('战斗已结束', 'BATTLE_LOCKED', 'boss-part:1-2')
        await vi.advanceTimersByTimeAsync(5000)
        expect(ws.read().sync).toBe(true)
        expect(transport.sendClick('boss-part:1-0', 1, session)).toBe(false)
        ws.output({ack: {...base, acceptedSeq: 1, commandId: second.commandId}})
        expect(handlers.onClickAck).not.toHaveBeenCalled()
        ws.output({snapshot})
        await vi.advanceTimersByTimeAsync(6000)
        expect(ws.sent).toHaveLength(5)
        expect(ws.readyState).toBe(1)
    })

    it.each([{url: 'wss://foreign.test/'}, {url: path + '?q=1'}, {epoch: -1}, {sessionId: '旧会话'}])(
        '票据与会话不一致时不创建 WebSocket %o', async patch => {
            fetch.mockResolvedValueOnce(Response.json({...ticket, ...patch}))
            await transport.connect({session})
            expect(sockets).toHaveLength(0)
            expect(handlers.onBattleSync).toHaveBeenLastCalledWith('recovering')
            expect(handlers.createEventSource).not.toHaveBeenCalled()
        })

    it.each([{sessionId: 's2'}, {epoch: 4}, {committedSeq: 3}, {bossRuntime: {status: 'active', parts: []}}])(
        '无效的首帧不授予战斗权限 %o', async patch => {
            const ws = await join({...snapshot, ...patch})
            expect(ws.readyState).toBe(3)
            expect(handlers.onSnapshot).not.toHaveBeenCalled()
            expect(transport.sendClick('boss-part:0-0', 1, session)).toBe(false)
        })

    it('入场后关闭连接时，迟到的领票结果不会越过会话边界', async () => {
        let resolve
        fetch.mockImplementationOnce(() => new Promise(done => { resolve = done }))
        const joining = transport.connect({session})
        await vi.advanceTimersByTimeAsync(0)
        transport.close()
        resolve(Response.json(ticket))
        await joining
        expect(sockets).toHaveLength(0)
    })

    it('独立的房内排行不影响进度，其他标签页接管时不自动抢回会话', async () => {
        handlers.onPublicMeta = vi.fn()
        const ws = await join()
        const entry = {nickname: '甲', damage: '9007199254740993', rank: 1}
        ws.output({rank: {entries: [entry], count: 3}})
        expect(handlers.onPublicMeta).toHaveBeenCalledWith({bossLeaderboard: [entry], bossLeaderboardCount: 3})
        ws.output({error: {code: 'SESSION_REPLACED'}})
        await vi.advanceTimersByTimeAsync(30000)
        expect(sockets).toHaveLength(1)
        expect(handlers.onBattleSync).toHaveBeenLastCalledWith('replaced')
        expect(transport.sendClick('boss-part:0-0', 1, session)).toBe(false)
    })

    it('突然换代或损坏帧会关闭旧连接，握手超时会重试，只走房间连接', async () => {
        const ws = await join()
        ws.output({delta: {...patch, ...base, epoch: 4}})
        expect(ws.readyState).toBe(3)
        expect(handlers.onBossDelta).not.toHaveBeenCalled()
        await vi.advanceTimersByTimeAsync(800)
        sockets[1].open()
        sockets[1].frame(0, Uint8Array.from([10, 255]))
        expect(sockets[1].readyState).toBe(3)
        await vi.advanceTimersByTimeAsync(1300)
        await vi.advanceTimersByTimeAsync(10000)
        expect(sockets[2].readyState).toBe(3)
        expect(handlers.createWebSocket).not.toHaveBeenCalled()
        expect(handlers.createEventSource).not.toHaveBeenCalled()
    })
})
