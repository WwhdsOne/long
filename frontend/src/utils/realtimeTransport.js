import {decodeRealtimeBinaryMessage} from './realtimeProto'
import {createBattleTransport} from './battleTransport'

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
    const onTransportState = options.onTransportState || (() => {
    })
    const onTransportError = options.onTransportError || (() => {
    })

    let ws = null
    let wsOpen = false
    let combatV2 = false
    let battle
    let syncPending = false
    let syncTimeout = 0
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
                retry = 0
                combatV2 = message.combatV2 === true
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
                // 大厅不具备战斗权限，迟到的旧回执不能修改玩家进度。
                return
            case 'error':
                onTransportError(message.message || '实时消息处理失败，请稍后重试。', message.code)
                if (message.code === 'STATE_FETCH_FAILED') {
                    startEventSourceFallback('大厅快照暂时不可用，正在恢复连接。')
                }
                return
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

    function disconnect() {
        clearReconnectTimer()
        closeEventSource()
        closeWebSocket()
        battle?.close()
        battle = null
    }

    function connect({nickname = '', session = null} = {}) {
        disconnect()
        closed = false
        currentNickname = trimNickname(nickname)
        if (session) {
            if (session.phase !== 'fighting') return
            battle = createBattleTransport(session, {...options, nickname: currentNickname})
            return battle.connect()
        }
        connectWebSocket()
    }

    return {
        connect,
        reconnect: connect,
        sendClick(...args) {
            return battle?.sendClick(...args) ?? false
        },
        requestSync() {
            return battle ? battle.requestSync() : requestSync()
        },
        close() {
            closed = true
            disconnect()
            updateState({
                connected: false,
                degraded: false,
                mode: 'idle',
            })
        },
    }
}
