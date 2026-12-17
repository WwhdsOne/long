import {ref} from 'vue'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {createBattleSession} from './battleSession'

const start = 1800000000000
const sessionUrl = '/api/rooms/session?nickname=' + encodeURIComponent('勇者')
const active = {sessionId: 'battle-41', membershipVersion: '9007199254740993', roomId: '3', bossId: 'boss-1', phase: 'fighting', choice: ''}
const windowState = {...active, phase: 'intermission', windowId: 'round-1', startedAt: start, deadlineAt: start + 30000}

function view(session, serverTime = start) {
    return {currentRoomId: session?.roomId || 'hall', session, serverTime}
}

function makeSession(session = windowState, serverTime = start) {
    const nickname = ref('勇者')
    const onChange = vi.fn()
    const cycleEnabled = ref(true)
    const battle = createBattleSession({nickname, cycleEnabled, onChange})
    battle.restore(view(session, serverTime))
    return {...battle, nickname, cycleEnabled, onChange}
}

beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(start - 400000)
    vi.stubGlobal('fetch', vi.fn())
})

afterEach(() => {
    vi.clearAllTimers()
    vi.useRealTimers()
    vi.unstubAllGlobals()
})

describe('战斗会话', () => {
    it('长时间不操作和网络异常都不能自动清退，只有权威大厅响应才能解锁', async () => {
        const battle = makeSession(active)
        fetch.mockRejectedValue(new Error('网络断开'))
        await vi.advanceTimersByTimeAsync(120000)
        expect(fetch).not.toHaveBeenCalled()
        expect(battle.session.value).toEqual(active)
        expect(battle.locked.value).toBe(true)
        expect(battle.canExit.value).toBe(false)
        expect(battle.canContinue.value).toBe(false)
        expect(battle.restore({currentRoomId: 'hall'})).toBe(false)
        expect(battle.restore(view(null))).toBe(true)
        expect(battle.locked.value).toBe(false)
        expect(vi.getTimerCount()).toBe(0)
    })

    it('击杀通知取代尚未返回的战斗轮询，旧响应不能覆盖场间倒计时', async () => {
        const battle = makeSession(active)
        let respond
        fetch.mockImplementationOnce(() => new Promise(resolve => { respond = resolve }))
            .mockResolvedValueOnce(Response.json(view(windowState, start + 1200)))
        const poll = battle.refresh()
        await battle.refresh(true)
        expect(battle.seconds.value).toBe(29)
        respond(Response.json(view(active)))
        await poll
        expect(battle.session.value).toEqual(windowState)
        expect(battle.seconds.value).toBe(29)
        expect(battle.canExit.value).toBe(true)
    })

    it('重连按服务端截止时间恢复，倒计时到零不擅自解锁或重开窗口', async () => {
        const battle = makeSession(windowState, start + 28450)
        expect(battle.seconds.value).toBe(2)
        expect(battle.canContinue.value).toBe(true)
        fetch.mockRejectedValueOnce(new Error('网络断开'))
        await vi.advanceTimersByTimeAsync(1600)
        expect(battle.seconds.value).toBe(0)
        expect(battle.locked.value).toBe(true)
        expect(battle.canContinue.value).toBe(false)
        expect(battle.canExit.value).toBe(false)
        expect(fetch.mock.calls[0][0]).toBe(sessionUrl)
        fetch.mockResolvedValueOnce(Response.json(view(null, start + 30900)))
        await battle.refresh()
        expect(battle.session.value).toBeNull()
    })

    it('使用当前会话、成员版本和窗口，提交确认前不能显示已继续，确认后仍可改退出', async () => {
        const battle = makeSession()
        let confirm
        fetch.mockImplementationOnce(() => new Promise(resolve => { confirm = resolve }))
        const first = battle.choose('continue')
        expect(battle.pending.value).toBe('continue')
        expect(battle.session.value.choice).toBe('')
        await battle.choose('continue')
        expect(fetch).toHaveBeenCalledTimes(1)
        const [url, request] = fetch.mock.calls[0]
        expect(url).toBe('/api/rooms/choice')
        expect(request.method).toBe('POST')
        expect(JSON.parse(request.body)).toEqual({
            nickname: '勇者', choice: 'continue', sessionId: active.sessionId, membershipVersion: active.membershipVersion,
            windowId: windowState.windowId, commandId: expect.stringMatching(/^[\da-f-]{32,36}$/i),
        })
        confirm(Response.json(view({...windowState, choice: 'continue'}, start + 10)))
        await first
        expect(battle.canContinue.value).toBe(false)
        expect(battle.canExit.value).toBe(true)
        fetch.mockResolvedValueOnce(Response.json(view(null, start + 30)))
        await battle.choose('exit')
        expect(battle.locked.value).toBe(false)
    })

    it('提交结果未知时只查询状态，手动重试同一操作复用命令号', async () => {
        const battle = makeSession()
        fetch.mockRejectedValueOnce(new Error('断开')).mockResolvedValueOnce(Response.json(view(windowState)))
        await battle.choose('continue')
        expect(fetch).toHaveBeenCalledTimes(2)
        expect(fetch.mock.calls[1][0]).toBe(sessionUrl)
        expect(battle.choiceError.value).toContain('未确认')
        expect(battle.session.value.choice).toBe('')
        fetch.mockResolvedValueOnce(Response.json(view({...windowState, choice: 'continue'})))
        await battle.choose('continue')
        expect(fetch.mock.calls[2][1].body).toEqual(fetch.mock.calls[0][1].body)
        expect(battle.choiceError.value).toBe('')
    })

    it('窗口已关闭时同步新场次，旧请求不得污染下一次登录', async () => {
        const battle = makeSession()
        fetch.mockResolvedValueOnce(Response.json({error: 'WINDOW_CLOSED'}, {status: 409}))
            .mockResolvedValueOnce(Response.json(view({...active, bossId: 'boss-2'}, start + 30001)))
        await battle.choose('continue')
        expect(battle.session.value.bossId).toBe('boss-2')
        expect(battle.canExit.value).toBe(false)
        let resolveLate
        fetch.mockImplementationOnce(() => new Promise(resolve => { resolveLate = resolve }))
        const first = battle.refresh()
        await battle.refresh()
        battle.reset()
        battle.nickname.value = '另一个账号'
        battle.restore(view(null))
        resolveLate(Response.json(view(active)))
        await first
        expect(battle.session.value).toBeNull()
        expect(fetch).toHaveBeenCalledTimes(3)
    })

    it('没有下一只时只可退场，等待结算只允许已选择继续者改退出', () => {
        const battle = makeSession()
        battle.cycleEnabled.value = false
        expect(battle.canExit.value).toBe(true)
        expect(battle.canContinue.value).toBe(false)
        battle.cycleEnabled.value = true
        battle.restore(view({...windowState, phase: 'awaiting_settlement'}, start + 31000))
        expect(battle.canContinue.value).toBe(false)
        expect(battle.canExit.value).toBe(false)
        battle.restore(view({...windowState, phase: 'awaiting_settlement', choice: 'continue'}, start + 31000))
        expect(battle.canExit.value).toBe(true)
        expect(battle.canContinue.value).toBe(false)
    })
})
