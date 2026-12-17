import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

const session = {
    sessionId: 'room-session', membershipVersion: '34', roomId: '2', bossId: 'boss-1', phase: 'fighting',
}
const sessionUrl = '/api/rooms/session?nickname=' + encodeURIComponent('勇者')
const rooms = [{id: '2', joinable: true, cycleEnabled: true}, {id: '3', joinable: true}]
let state
let handlers

vi.mock('../utils/realtimeTransport', () => ({
    createRealtimeTransport: (options) => {
        handlers = options
        return {connect: vi.fn(), reconnect: vi.fn(), close: vi.fn(), sendClick: vi.fn()}
    },
}))

beforeEach(async () => {
    vi.useFakeTimers()
    vi.stubGlobal('window', {location: {pathname: '/'}, clearTimeout})
    vi.stubGlobal('fetch', vi.fn())
    const {usePublicPageState} = await import('./publicPageState')
    state = usePublicPageState()
    state.nickname.value = '勇者'
    state.rooms.value = rooms
    state.battle.restore({currentRoomId: 'hall', session: null, serverTime: Date.now()})
})

afterEach(() => {
    state.battle.reset()
    vi.clearAllTimers()
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.resetModules()
})

describe('公共页战斗锁', () => {
    it('入房后禁止换房、进大厅、换装、强化、刻印、分解已穿戴装备和主动领奖', async () => {
        fetch.mockResolvedValueOnce(Response.json({currentRoomId: '2', rooms, session, serverTime: Date.now()}))
        expect((await state.joinRoom('2')).ok).toBe(true)
        state.loadout.value[state.loadoutSlots[0].value] = {instanceId: 'item1'}
        expect(state.currentRoomId.value).toBe('2')
        expect(state.battleLocked.value).toBe(true)
        expect(state.canAttack.value).toBe(false)
        expect((await state.joinRoom('3')).ok).toBe(false)
        expect((await state.joinRoom('hall')).ok).toBe(false)
        expect((await state.claimTask('task1')).ok).toBe(false)
        await state.toggleItemEquip('item1', true)
        expect((await state.enhanceItem('item1')).ok).toBe(false)
        expect((await state.inscribeItem('item1')).ok).toBe(false)
        await state.salvageItem('item1')
        expect(fetch).toHaveBeenCalledTimes(1)
        expect(state.errorMessage.value).toContain('战斗配置已锁定')
    })

    it('实时房间列表不能直接解锁，收到异房状态时查询权威会话', async () => {
        const fighting = {currentRoomId: '2', rooms, session, serverTime: Date.now()}
        fetch.mockResolvedValueOnce(Response.json(fighting)).mockResolvedValueOnce(Response.json(fighting))
        await state.joinRoom('2')
        handlers.onRoomState({currentRoomId: 'hall', rooms: []})
        expect(state.battleLocked.value).toBe(true)
        expect(state.currentRoomId.value).toBe('2')
        expect(fetch.mock.calls[1][0]).toBe(sessionUrl)
        await vi.advanceTimersByTimeAsync(1)
        expect(state.battle.session.value).toEqual(session)
    })

    it('断线和登录过期都不能将原战斗更改为大厅或放开受限操作', async () => {
        fetch.mockResolvedValueOnce(Response.json({currentRoomId: '2', rooms, session, serverTime: Date.now()}))
            .mockResolvedValueOnce(Response.json({error: 'UNAUTHORIZED'}, {status: 401}))
        await state.joinRoom('2')
        handlers.onTransportState({connected: false, degraded: true, mode: 'sse'})
        expect(state.battleLocked.value).toBe(true)
        await state.battle.refresh()
        expect(state.battle.loginRequired.value).toBe(true)
        expect(state.battle.restore({currentRoomId: 'hall', session: null, serverTime: Date.now()})).toBe(false)
        expect(state.battleLocked.value).toBe(true)
        expect(state.currentRoomId.value).toBe('2')
        expect(state.canAttack.value).toBe(false)
        expect((await state.claimTask('task1')).ok).toBe(false)
        await state.toggleItemEquip('item1', false)
        await vi.advanceTimersByTimeAsync(96000)
        expect(fetch.mock.calls.map(args => args[0])).toEqual(['/api/rooms/join', sessionUrl])
    })

    it('入房和会话查询都超时时持续锁定配置，直至确认仍在大厅', async () => {
        fetch.mockRejectedValueOnce(new Error('入房超时')).mockRejectedValueOnce(new Error('状态超时'))
            .mockResolvedValueOnce(Response.json({currentRoomId: 'hall', session: null, serverTime: Date.now()}))
        await state.joinRoom('2')
        expect(state.battleLocked.value).toBe(true)
        expect((await state.claimTask('task1')).ok).toBe(false)
        expect((await state.joinRoom('3')).ok).toBe(false)
        await vi.advanceTimersByTimeAsync(3000)
        expect(state.battleLocked.value).toBe(false)
        expect(fetch.mock.calls.map(args => args[0])).toEqual(['/api/rooms/join', sessionUrl, sessionUrl])
    })

    it('入房请求超时后只核对账号的会话，不重复发起加入', async () => {
        fetch.mockRejectedValueOnce(new Error('网络异常'))
            .mockResolvedValueOnce(Response.json({currentRoomId: '2', session, serverTime: Date.now()}))
        await state.joinRoom('2')
        expect(fetch.mock.calls.map(args => args[0])).toEqual(['/api/rooms/join', sessionUrl])
        expect(state.battleLocked.value).toBe(true)
        expect(state.currentRoomId.value).toBe('2')
    })
})
