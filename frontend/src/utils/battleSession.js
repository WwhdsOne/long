import {computed, ref, shallowRef} from 'vue'
import {createCommandId} from './commandId'

function windowChanged(before, after) {
    return before?.sessionId !== after?.sessionId || before?.membershipVersion !== after?.membershipVersion ||
        before?.windowId !== after?.windowId
}

// 房间列表和实时通道仅提示状态变化。成员身份、场次及选择只能由权威 API 确认。
export function createBattleSession({nickname, cycleEnabled, onChange, onLoginRequired}) {
    const session = shallowRef(null)
    const ready = ref(false)
    const pending = ref('')
    const choiceError = ref('')
    const syncError = ref('')
    const loginRequired = ref(false)
    const seconds = ref(0)
    const locked = computed(() => Boolean(nickname.value) && (!ready.value || Boolean(session.value)))
    const inWindow = computed(() => ready.value && session.value?.phase === 'intermission' && seconds.value > 0)
    const canContinue = computed(() => inWindow.value && cycleEnabled.value && session.value.choice !== 'continue')
    const canExit = computed(() => inWindow.value ||
        (ready.value && session.value?.phase === 'awaiting_settlement' && session.value.choice === 'continue'))
    const commands = new Map()
    let request = 0
    let loading = false
    let pollTimer = 0
    let tickTimer = 0
    let deadline = 0

    function reset() {
        request++
        clearTimeout(pollTimer)
        clearTimeout(tickTimer)
        loading = false
        ready.value = false
        loginRequired.value = false
        session.value = null
        pending.value = ''
        choiceError.value = ''
        syncError.value = ''
        seconds.value = 0
        commands.clear()
    }

    function schedule(delay) {
        clearTimeout(pollTimer)
        pollTimer = setTimeout(refresh, delay)
    }

    function tick() {
        const remaining = Math.max(0, deadline - performance.now())
        seconds.value = Math.ceil(remaining / 1000)
        if (remaining > 0) {
            tickTimer = setTimeout(tick, Math.ceil(remaining % 1000) || 1000)
        } else {
            // 到期只核实结果，不能在本地解除战斗锁或开启下一场。
            void refresh(true)
        }
    }

    function restore(payload) {
        if (loginRequired.value) return false
        const next = payload?.session
        if (!Number.isSafeInteger(payload?.serverTime)) return false
        if (next === null) {
            if (payload.currentRoomId !== 'hall') return false
        } else {
            if (!nickname.value || !next?.sessionId || !next.membershipVersion ||
                !next.roomId || next.roomId !== payload.currentRoomId || !next.phase) return false
            if (next.phase === 'intermission' && (!next.windowId || !Number.isSafeInteger(next.deadlineAt))) return false
        }

        const previous = session.value
        request++
        clearTimeout(pollTimer)
        clearTimeout(tickTimer)
        loading = false
        ready.value = true
        session.value = next
        pending.value = ''
        syncError.value = ''
        seconds.value = 0
        if (windowChanged(previous, next) || next?.choice !== previous?.choice) {
            commands.clear()
            choiceError.value = ''
        }
        if (next) {
            // 战斗期间的快照和计时由房间负责，仅在击杀、断流或场间才向后台核对。
            const remaining = next.phase === 'intermission' ? next.deadlineAt - payload.serverTime : 0
            if (remaining > 0) {
                deadline = performance.now() + remaining
                tick()
                schedule(5000)
            } else if (next.phase !== 'fighting') {
                schedule(1500)
            }
        }
        if (windowChanged(previous, next) || previous?.phase !== next?.phase || previous?.bossId !== next?.bossId ||
            previous?.roomId !== next?.roomId || previous?.settlementPending !== next?.settlementPending) {
            onChange(next, previous)
        }
        return true
    }

    async function refresh(stateChanged = false) {
        // 刚击杀或窗口到期时，先前发出的查询可能仍是旧场次，直接用新查询取代。
        if (!nickname.value || loginRequired.value || (loading && !stateChanged) || pending.value) return
        clearTimeout(pollTimer)
        loading = true
        const token = ++request
        try {
            const url = `/api/rooms/session?nickname=${encodeURIComponent(nickname.value)}`
            const response = await fetch(url, {signal: AbortSignal.timeout(5000), cache: 'no-store'})
            if (token !== request) return
            if (response.status === 401) {
                // 认证过期或另一标签页切换账号，不能误把匿名大厅当成自己的离场确认。
                loading = false
                ready.value = false
                loginRequired.value = true
                choiceError.value = ''
                syncError.value = '登录状态已变化，请刷新页面并使用原账号登录。'
                onLoginRequired?.()
                return
            }
            if (!response.ok) throw new Error('战斗状态暂时不可用')
            const payload = await response.json()
            if (token === request && !restore(payload)) throw new Error('无效的战斗状态')
        } catch {
            if (token !== request) return
            loading = false
            syncError.value = '正在重新确认战斗状态…'
            schedule(3000)
        }
    }

    async function choose(choice) {
        const current = session.value
        if (!current || pending.value || !(choice === 'continue' ? canContinue.value : choice === 'exit' && canExit.value)) return
        const token = ++request
        clearTimeout(pollTimer)
        loading = false
        pending.value = choice
        choiceError.value = ''
        try {
            const commandId = commands.get(choice) || createCommandId()
            commands.set(choice, commandId)
            const {sessionId, membershipVersion, windowId} = current
            const response = await fetch('/api/rooms/choice', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({nickname: nickname.value, sessionId, membershipVersion, windowId, commandId, choice}),
                signal: AbortSignal.timeout(5000),
            })
            const payload = await response.json()
            if (token !== request) return
            if (response.ok && restore(payload)) return
            if (response.status < 500 && !response.ok) {
                commands.delete(choice)
                choiceError.value = payload.error === 'WINDOW_CLOSED' ? '场间选择已截止。' : '当前选择未生效，请核对战斗状态。'
            }
        } catch {
            // 未知提交只主动查询，手动重试同一选择时沿用命令号。
        }
        if (token !== request) return
        pending.value = ''
        if (!choiceError.value) choiceError.value = '选择结果未确认，请核对状态或重试。'
        await refresh()
    }

    return {session, ready, locked, seconds, pending, canContinue, canExit, choiceError, syncError, loginRequired, restore, reset, choose, refresh}
}
