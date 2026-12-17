import {compareCounter, exactCounter} from './bossState.js'
import {createCommandId} from './commandId.js'

async function requestBattleTicket() {
    const response = await fetch('/api/rooms/battle-ticket', {
        method: 'POST', headers: {'Content-Type': 'application/json'}, body: '{}',
        credentials: 'same-origin', redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(5000),
    })
    if (!response.ok) throw new Error('房间准入失败')
    return response.json()
}

function counter(value) {
    if (Number.isSafeInteger(value) && value >= 0) return value
    if (typeof value === 'string') {
        const parsed = exactCounter(value)
        if (String(parsed) === value) return parsed
    }
    throw new Error('战斗序号无效')
}

// 一次实例只属于一次入房和同一只 Boss。每次断线重领票据，无大厅攻击或自动重放路径。
export function createBattleTransport(session, options) {
    const loadClient = options.loadBattleClient ?? (() => import('./battleGrpc.js'))
    const issue = options.requestBattleTicket ?? requestBattleTicket
    const pending = new Map()
    let stream
    let attempt = 0
    let retries = 0
    let closed = false
    let ready = false
    let timer
    let ackTimer
    let serverTime, tick
    let epoch, accepted, committed, personalSeq, broadcastSeq, broadcastVersion
    let status = ''

    function setStatus(next) {
        if (status === next) return
        status = next
        options.onBattleSync?.(next)
    }

    function resetPending() {
        clearTimeout(ackTimer)
        ackTimer = 0
        pending.clear()
    }

    function stop() {
        attempt++
        clearTimeout(timer)
        resetPending()
        ready = false
        stream?.close()
        stream = null
    }

    function recover(code = 'BATTLE_UNAVAILABLE') {
        if (closed) return
        stop()
        setStatus('recovering')
        options.onTransportState?.({connected: false, degraded: false, mode: 'battle'})
        options.onTransportError?.('正在恢复战斗连接，未确认的攻击不会自动重发。', code)
        if (closed) return
        const delay = Math.min(10000, 500 * 2 ** Math.min(retries++, 5))
        timer = setTimeout(connect, delay + Math.random() * 250)
    }

    function requestSync() {
        if (closed) return false
        if (!ready) return true
        ready = false
        resetPending()
        setStatus('recovering')
        options.onTransportState?.({connected: false, degraded: false, mode: 'battle'})
        try {
            stream.send({sync: true})
            timer = setTimeout(recover, 5000)
        } catch {
            recover()
        }
        return true
    }

    function handleMessage(message, ticketEpoch) {
        const {type, payload} = message
        if (type === 'error') {
            const {commandId, code} = message
            if (code === 'SESSION_REPLACED') {
                closed = true
                stop()
                setStatus('replaced')
                options.onTransportState?.({connected: false, degraded: false, mode: 'battle'})
                return
            }
            const command = pending.get(commandId)
            if (commandId && !command) return
            if (!command || ['ROOM_GENERATION_CONFLICT', 'INVALID_TICKET', 'ROOM_NOT_JOINABLE'].includes(code)) {
                recover(code)
                return
            }
            pending.delete(commandId)
            // 回执已过热缓存时，房间紧接着发绝对快照，无需再请求同步或提示攻击失败。
            if (code === 'COMMAND_ACCEPTED' || code === 'COMMAND_COMMITTED') {
                options.onClickSettled?.(command.slug)
                return
            }
            options.onTransportError?.(message.message || '攻击未生效，请核对战斗状态。', code, command.slug)
            if (['ROOM_COMMAND_CONFLICT', 'INCREMENT_FAILED'].includes(code)) requestSync()
            return
        }
        const snapshot = type === 'snapshot'
        if (!snapshot && !ready) return
        if (type === 'rank') {
            options.onPublicMeta?.(payload)
            return
        }
        const ack = type === 'click_ack'
        const command = ack && pending.get(payload.commandId)
        if (ack && !command) return
        const report = snapshot ? message.public : payload
        if (!ack && (report.roomId !== session.roomId || report.bossId !== session.bossId)) {
            recover('BATTLE_LOCKED')
            return
        }
        if (counter(report.epoch) !== ticketEpoch) {
            recover('ROOM_GENERATION_CONFLICT')
            return
        }
        const next = counter(report.acceptedSeq)
        const synced = counter(report.committedSeq)
        // 旧命令的回执保留当时的受理序号，但可能带有更新的同步进度。
        if (!ack && (compareCounter(synced, next) > 0 || report.bossRuntime?.status === 'defeated' && synced !== next)) {
            recover()
            return
        }
        if (snapshot) {
            if (message.sessionId !== session.sessionId || !Number.isSafeInteger(message.serverTime) || message.serverTime <= 0 ||
                options.nickname && (options.nickname !== message.user.userStats.nickname || options.nickname !== message.user.myBossStats.nickname)) {
                recover('BATTLE_LOCKED')
                return
            }
            // 重连期间旧序号只用于识别回退，不能作为新进度或攻击凭据。
            if (epoch != null && (compareCounter(next, accepted) < 0 || compareCounter(synced, committed) < 0 ||
                epoch !== ticketEpoch && accepted !== committed)) {
                options.onBattleRollback?.()
            }
            epoch = ticketEpoch
            personalSeq = broadcastSeq = accepted = next
            broadcastVersion = report.bossVersion
            committed = synced
            serverTime = message.serverTime
            tick = performance.now()
            clearTimeout(timer)
            retries = 0
            ready = true
            options.onSnapshot?.(report, message.user, pending.size > 0)
            options.onTransportState?.({connected: true, degraded: false, mode: 'battle'})
        } else {
            if (ack) {
                if ((report.button?.key && report.button.key !== command.slug) ||
                    (compareCounter(synced, next) > 0 && compareCounter(synced, accepted) > 0)) {
                    requestSync()
                    return
                }
                pending.delete(report.commandId)
                if (compareCounter(next, personalSeq) <= 0) {
                    options.onClickSettled?.(command.slug)
                } else {
                    personalSeq = next
                    options.onClickAck?.(report)
                }
            } else {
                if (compareCounter(report.bossVersion, broadcastVersion) <= 0) return
                // 回执通常先于公共广播。只拿前一条广播判断倒退，避免把正常延迟误判成故障。
                if (compareCounter(next, broadcastSeq) < 0 || report.full && compareCounter(next, accepted) < 0) {
                    requestSync()
                    return
                }
                broadcastSeq = next
                broadcastVersion = report.bossVersion
                options.onBossDelta?.(report)
            }
            if (compareCounter(next, accepted) > 0) accepted = next
            if (compareCounter(synced, committed) > 0) committed = synced
        }
        if (ready) setStatus(accepted === committed ? 'synced' : 'pending')
    }

    async function connect() {
        if (closed) return
        const id = ++attempt
        options.onTransportState?.({connected: false, degraded: false, mode: 'battle'})
        timer = setTimeout(recover, 10000)
        try {
            const {openBattleStream} = await loadClient()
            if (attempt !== id) return
            const admission = await issue()
            if (attempt !== id) return
            const ticketEpoch = counter(admission.epoch)
            if (epoch != null && compareCounter(ticketEpoch, epoch) < 0) throw new Error('房间已换代')
            stream = openBattleStream({
                origin: globalThis.location.origin, session, admission,
                onMessage(message) {
                    if (attempt === id) handleMessage(message, ticketEpoch)
                },
                onEnd() {
                    if (attempt === id) recover()
                },
            })
        } catch {
            if (attempt === id) recover()
        }
    }

    function armAckTimeout() {
        if (ackTimer || !pending.size) return
        const first = pending.values().next().value
        ackTimer = setTimeout(() => {
            ackTimer = 0
            const oldest = pending.values().next().value
            if (!oldest) return
            if (oldest.deadline > performance.now()) return armAckTimeout()
            requestSync()
            options.onTransportError?.('攻击结果未确认，正在同步战况。')
        }, Math.max(0, Math.ceil(first.deadline - performance.now())))
    }

    return {
        connect,
        requestSync,
        sendClick(slug, comboCount = 0, {roomId, bossId, sessionId} = {}) {
            if (!ready || roomId !== session.roomId || bossId !== session.bossId || sessionId !== session.sessionId) return false
            const match = /^boss-part:([0-4])-([0-4])$/.exec(slug)
            if (!match) return false
            for (const command of pending.values()) if (command.slug === slug) return false
            try {
                const commandId = String(serverTime + Math.floor(performance.now() - tick)) + '.' + createCommandId()
                const slotPlusOne = 1 + Number(match[1]) + Number(match[2]) * 5
                pending.set(commandId, {slug, deadline: performance.now() + 5000})
                armAckTimeout()
                stream.send({click: {slotPlusOne, comboCount, commandId, roomId, bossId, sessionId}})
                return true
            } catch {
                recover()
                return false
            }
        },
        close() {
            closed = true
            stop()
            setStatus('')
        },
    }
}
