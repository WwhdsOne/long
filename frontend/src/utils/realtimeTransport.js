import {decodeRealtimeBinaryMessage, encodeRealtimeClickRequest} from './realtimeProto'
import {createCommandId} from './commandId'

function trimNickname(value) {
    return String(value ?? '').trim()
}

function buildNicknameQuery(nickname) {
    const normalized = trimNickname(nickname)
    if (!normalized) {
        return ''
    }

    return `?nickname=${encodeURIComponent(normalized)}`
}

function defaultWebSocketUrl() {
    const location = globalThis.location
    const protocol = location?.protocol === 'https:' ? 'wss:' : 'ws:'
    const host = location?.host || 'localhost'
    return `${protocol}//${host}/api/ws`
}

function defaultEventSourceUrl(nickname) {
    return `/api/events${buildNicknameQuery(nickname)}`
}

export function createRealtimeTransport(options = {}) {
    const createWebSocket = options.createWebSocket || ((url) => new WebSocket(url))
    const createEventSource = options.createEventSource || ((url) => new EventSource(url))
    const buildWebSocketUrl = options.buildWebSocketUrl || defaultWebSocketUrl
    const buildEventSourceUrl = options.buildEventSourceUrl || defaultEventSourceUrl
    const onSnapshot = options.onSnapshot || (() => {
    })
    const onBossDelta = options.onBossDelta || (() => {
    })
    const onPublicDelta = options.onPublicDelta || (() => {
    })
    const onPublicMeta = options.onPublicMeta || (() => {
    })
    const onUserDelta = options.onUserDelta || (() => {
    })
    const onRoomState = options.onRoomState || (() => {
    })
    const onOnlineCount = options.onOnlineCount || (() => {
    })
    const onClickAck = options.onClickAck || (() => {
    })
    const onTransportState = options.onTransportState || (() => {
    })
    const onTransportError = options.onTransportError || (() => {
    })

    let ws = null
    let wsOpen = false
    let combatV2 = false
    let serverClock = 0
    let snapshotTick = 0
    let syncPending = false
    let syncTimeout = 0
    let ackTimeout = 0
    const pendingCommands = new Map()
    let sse = null
    let currentNickname = ''
    let closed = false
    let reconnectTimer = 0
    let retry = 0
    let state = {
        connected: false,
        degraded: false,
        mode: 'idle',
    }

    function updateState(nextState) {
        if (state.connected === nextState.connected && state.degraded === nextState.degraded && state.mode === nextState.mode) return
        state = {...state, ...nextState}
        onTransportState({...state})
    }

    function closeWebSocket() {
        combatV2 = false
        resetSync()
        resetCommands()
        if (!ws) {
            wsOpen = false
            return
        }

        const socket = ws
        ws = null
        wsOpen = false
        socket.close?.()
    }

    function closeEventSource() {
        if (!sse) {
            return
        }

        const source = sse
        sse = null
        source.close?.()
    }

    function clearReconnectTimer() {
        if (!reconnectTimer) {
            return
        }

        globalThis.clearTimeout?.(reconnectTimer)
        reconnectTimer = 0
    }

    function resetSync() {
        globalThis.clearTimeout(syncTimeout)
        syncTimeout = 0
        syncPending = false
    }

    function resetCommands() {
        globalThis.clearTimeout(ackTimeout)
        ackTimeout = 0
        pendingCommands.clear()
    }

    function armAckTimeout() {
        if (ackTimeout || !pendingCommands.size) return
        const first = pendingCommands.values().next().value
        ackTimeout = globalThis.setTimeout(() => {
            ackTimeout = 0
            const oldest = pendingCommands.values().next().value
            if (!oldest) return
            if (oldest.deadline > performance.now()) {
                armAckTimeout()
                return
            }
            // 命令可能已提交。只核实权威状态，不自动重放。
            resetCommands()
            requestSync()
            onTransportError('攻击结果未确认，正在同步战况。')
        }, Math.max(0, Math.ceil(first.deadline - performance.now())))
    }

    function requestSync() {
        if (!ws || !wsOpen) return false
        if (syncPending) return true
        try {
            ws.send(JSON.stringify({type: 'sync_request'}))
            syncPending = true
            globalThis.clearTimeout(syncTimeout)
            syncTimeout = globalThis.setTimeout(() => {
                startEventSourceFallback('战斗同步超时，正在恢复连接。')
            }, 5000)
            return true
        } catch {
            startEventSourceFallback('实时主链路暂时不可用，已切回兼容模式。')
            return false
        }
    }

    function handleSocketMessage(raw) {
        if (typeof raw !== 'string') {
            try {
                const message = decodeRealtimeBinaryMessage(raw)
                applyRealtimeMessage(message)
            } catch {
                requestSync()
                onTransportError('实时消息有误，正在重新同步。')
            }
            return
        }

        let message
        try {
            message = JSON.parse(raw)
        } catch {
            onTransportError('实时消息解析失败，请刷新页面后重试。')
            return
        }

        applyRealtimeMessage(message)
    }

    function applyRealtimeMessage(message) {
        switch (message?.type) {
            case 'snapshot':
                clearReconnectTimer()
                closeEventSource()
                resetSync()
                resetCommands()
                retry = 0
                combatV2 = message.combatV2 === true
                serverClock = Number.isSafeInteger(message.serverTime) && message.serverTime > 0 ? message.serverTime : Date.now()
                snapshotTick = performance.now()
                onSnapshot(message.public ?? {}, message.user ?? null)
                if (message.roomState) {
                    onRoomState(message.roomState)
                }
                updateState({
                    connected: true,
                    degraded: false,
                    mode: 'ws',
                })
                return
            case 'public_delta':
                clearReconnectTimer()
                onPublicDelta(message.payload ?? {})
                updateState({
                    connected: true,
                    degraded: false,
                    mode: 'ws',
                })
                return
            case 'boss_delta':
                if (syncPending) return
                if (message.payload?.baseVersion != null && !combatV2) {
                    requestSync()
                    return
                }
                clearReconnectTimer()
                onBossDelta(message.payload ?? {})
                updateState({
                    connected: true,
                    degraded: false,
                    mode: 'ws',
                })
                return
            case 'public_meta':
                clearReconnectTimer()
                onPublicMeta(message.payload ?? {})
                updateState({
                    connected: true,
                    degraded: false,
                    mode: 'ws',
                })
                return
            case 'user_delta':
                clearReconnectTimer()
                onUserDelta(message.payload ?? {})
                updateState({
                    connected: true,
                    degraded: false,
                    mode: 'ws',
                })
                return
            case 'room_state':
                clearReconnectTimer()
                onRoomState(message.payload ?? {})
                updateState({
                    connected: true,
                    degraded: false,
                    mode: 'ws',
                })
                return
            case 'online_count':
                clearReconnectTimer()
                onOnlineCount(message.payload ?? {})
                updateState({
                    connected: true,
                    degraded: false,
                    mode: 'ws',
                })
                return
            case 'click_ack':
                if (combatV2 || message.payload?.commandId) {
                    const commandId = message.payload?.commandId
                    const command = pendingCommands.get(commandId)
                    if (!command) return
                    if (message.payload.button?.key && message.payload.button.key !== command.slug) {
                        requestSync()
                        return
                    }
                    pendingCommands.delete(commandId)
                }
                clearReconnectTimer()
                onClickAck(message.payload ?? {})
                updateState({
                    connected: true,
                    degraded: false,
                    mode: 'ws',
                })
                return
            case 'error': {
                const command = pendingCommands.get(message.commandId)
                if (message.commandId && !command) return
                if (command) pendingCommands.delete(message.commandId)
                else resetCommands()
                onTransportError(message.message || '实时消息处理失败，请稍后重试。', message.code, command?.slug)
                if (message.code === 'STATE_FETCH_FAILED') {
                    startEventSourceFallback('战斗快照暂时不可用，正在恢复连接。')
                } else if (['ROOM_GENERATION_CONFLICT', 'ROOM_COMMAND_CONFLICT', 'INCREMENT_FAILED'].includes(message.code)) {
                    requestSync()
                }
                return
            }
            case 'pong':
                return
            default:
                onTransportError('收到不支持的实时消息，请刷新页面后重试。')
        }
    }

    function startEventSourceFallback(message) {
        if (closed) {
            return
        }

        closeWebSocket()
        if (!reconnectTimer) {
            const delay = Math.min(30000, 1000 * 2 ** Math.min(retry++, 5))
            reconnectTimer = globalThis.setTimeout(connectWebSocket, delay + Math.random() * 500)
        }
        if (sse) {
            return
        }

        updateState({
            connected: false,
            degraded: true,
            mode: 'sse',
        })
        onTransportError(message || '实时主链路暂时不可用，已切回兼容模式。')

        let source
        try {
            source = createEventSource(buildEventSourceUrl(currentNickname))
        } catch {
            onTransportError('实时连接初始化失败，请稍后刷新页面。')
            return
        }

        sse = source
        source.onopen = () => {
            if (sse !== source) {
                return
            }
            updateState({
                connected: true,
                degraded: true,
                mode: 'sse',
            })
        }
        source.onerror = () => {
            if (sse !== source) {
                return
            }
            updateState({
                connected: false,
                degraded: true,
                mode: 'sse',
            })
            onTransportError('实时连接暂时不可用，页面会自动重连。')
        }

        const handleNamedEvent = (applier) => (event) => {
            if (sse !== source) return
            try {
                const payload = JSON.parse(event.data)
                applier(payload)
                updateState({
                    connected: true,
                    degraded: true,
                    mode: 'sse',
                })
            } catch {
                onTransportError('实时消息解析失败，请刷新页面后重试。')
            }
        }

        source.addEventListener('public_state', handleNamedEvent(onPublicDelta))
        source.addEventListener('public_meta', handleNamedEvent(onPublicMeta))
        source.addEventListener('user_state', handleNamedEvent(onUserDelta))
        source.addEventListener('room_state', handleNamedEvent(onRoomState))
        source.addEventListener('online_count', handleNamedEvent(onOnlineCount))
    }

    function connectWebSocket() {
        clearReconnectTimer()
        if (closed) return
        if (!sse) updateState({connected: false, degraded: false, mode: 'ws'})

        let socket
        try {
            const url = buildWebSocketUrl()
            socket = createWebSocket(url + (url.includes('?') ? '&' : '?') + 'combat=v2')
        } catch {
            startEventSourceFallback('实时主链路暂时不可用，已切回兼容模式。')
            return
        }

        ws = socket
        syncTimeout = globalThis.setTimeout(() => {
            if (ws === socket) startEventSourceFallback('战斗握手超时，正在重新连接。')
        }, 8000)
        socket.binaryType = 'arraybuffer'
        socket.onopen = () => {
            if (ws !== socket) {
                return
            }
            wsOpen = true
            socket.send(JSON.stringify({
                type: 'hello',
                nickname: currentNickname,
                combatV2: true,
            }))
        }
        socket.onmessage = (event) => {
            if (ws !== socket) {
                return
            }
            handleSocketMessage(event.data)
        }
        socket.onerror = () => {
            if (ws !== socket) {
                return
            }
            startEventSourceFallback('实时主链路暂时不可用，已切回兼容模式。')
        }
        socket.onclose = () => {
            if (ws !== socket) {
                return
            }
            startEventSourceFallback('实时主链路暂时不可用，已切回兼容模式。')
        }
    }

    return {
        connect({nickname = ''} = {}) {
            closed = false
            currentNickname = trimNickname(nickname)
            connectWebSocket()
        },
        reconnect({nickname = ''} = {}) {
            currentNickname = trimNickname(nickname)
            closeEventSource()
            closeWebSocket()
            connectWebSocket()
        },
        sendClick(slug, comboCount = 0, {roomId, bossId, sessionId} = {}) {
            if (!ws || !wsOpen || syncPending || sse) {
                return false
            }

            try {
                if (combatV2) {
                    const match = /^boss-part:([0-4])-([0-4])$/.exec(slug)
                    if (!match || !bossId || !roomId || roomId === 'hall' || !sessionId) return false
                    const slotPlusOne = 1 + Number(match[1]) + Number(match[2]) * 5
                    for (const command of pendingCommands.values()) {
                        if (command.slug === slug) return false
                    }
                    const commandId = `${serverClock + Math.floor(performance.now() - snapshotTick)}.${createCommandId()}`
                    pendingCommands.set(commandId, {slug, deadline: performance.now() + 5000})
                    armAckTimeout()
                    ws.send(encodeRealtimeClickRequest({slotPlusOne, comboCount, commandId, roomId, bossId, sessionId}))
                } else {
                    ws.send(encodeRealtimeClickRequest({slug, comboCount}))
                }
                return true
            } catch {
                startEventSourceFallback('实时主链路暂时不可用，已切回兼容模式。')
                return false
            }
        },
        requestSync,
        close() {
            closed = true
            clearReconnectTimer()
            closeEventSource()
            closeWebSocket()
            updateState({
                connected: false,
                degraded: false,
                mode: 'idle',
            })
        },
    }
}
