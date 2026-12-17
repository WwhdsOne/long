import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {setTimeout as wait} from 'node:timers/promises'
import {decodeRealtimeBinaryMessage, encodeRealtimeClickRequest} from '../src/utils/realtimeProto.js'

// 仅限独立测试库和房间执行器，关闭 Turnstile，使用三个空白玩家账号。
// Node 26，环境变量见下。只新建测试模板及房间，结束时关房，测试记录由隔离实例统一回收。
function required(name) {
    const value = process.env['LONG_SMOKE_' + name]
    if (!value?.trim()) throw new Error('请设置 LONG_SMOKE_' + name)
    return value
}
const port = Number(/^http:\/\/(?:127\.0\.0\.1|localhost):([1-9]\d{3,4})\/?$/.exec(required('URL'))?.[1])
assert.ok(port >= 1024 && port <= 65535 && port !== 16002, '仅接受本地隔离服务 http://127.0.0.1:测试端口，禁止使用 16002')
assert.ok(Number(process.versions.node.split('.')[0]) >= 26, '请使用 Node 26 或更新版本')
assert.ok(!process.env.NODE_USE_ENV_PROXY && !process.execArgv.includes('--use-env-proxy'), '请关闭 Node 环境代理')
const base = 'http://127.0.0.1:' + port
const started = performance.now()
const log = message => console.log('[' + ((performance.now() - started) / 1000).toFixed(2) + 's] ' + message)
const admin = {username: required('ADMIN'), password: required('ADMIN_PASSWORD')}
const password = required('PASSWORD')
const players = ['PLAYER', 'IDLE', 'EXIT'].map(key => ({nickname: required(key)}))
const [player, idle, quitter] = players
assert.equal(new Set(players.map(p => p.nickname.trim())).size, 3, '三个玩家必须不同')

async function api(client, path, body, status = 200, method = body ? 'POST' : 'GET') {
    const headers = {'Content-Type': 'application/json'}
    if (client.cookie) headers.Cookie = client.cookie
    const response = await fetch(base + '/api/' + path, {
        method, headers, body: JSON.stringify(body), redirect: 'error', signal: AbortSignal.timeout(20000),
    })
    const data = await response.json()
    assert.equal(response.status, status, method + ' ' + path.split('?')[0] + ' 返回 ' + response.status + ' ' + (data?.error || ''))
    if (path.endsWith('/login')) {
        client.cookie = response.headers.getSetCookie().map(s => s.split(';')[0]).join('; ')
        assert.ok(client.cookie, '登录后没有收到 Cookie')
    }
    return data
}

async function session(client) {
    return api(client, 'rooms/session?nickname=' + encodeURIComponent(client.nickname))
}

async function until(label, check, timeout = 10000) {
    const end = performance.now() + timeout
    do {
        const result = await check()
        if (result) return result
        await wait(100)
    } while (performance.now() < end)
    throw new Error(label + ' 超时')
}

let socket
async function connect(client, current) {
    const ws = new WebSocket('ws://127.0.0.1:' + port + '/api/ws?combat=v2', {headers: {Cookie: client.cookie}})
    socket = ws
    ws.binaryType = 'arraybuffer'
    const inbox = []
    let failure
    ws.onopen = () => ws.send(JSON.stringify({type: 'hello', nickname: client.nickname, combatV2: true}))
    ws.onerror = () => { failure = new Error('WebSocket 连接失败') }
    ws.onclose = () => { failure ??= new Error('WebSocket 已断开') }
    ws.onmessage = ({data}) => {
        try {
            const msg = typeof data === 'string' ? JSON.parse(data) : decodeRealtimeBinaryMessage(data)
            if (['snapshot', 'boss_delta', 'click_ack', 'error'].includes(msg.type)) inbox.push(msg)
        } catch (error) {
            failure = error
        }
    }
    const next = (type, filter = () => true) => until(type, () => {
        if (failure) throw failure
        const index = inbox.findIndex(msg => msg.type === 'error' || (msg.type === type && filter(msg.payload)))
        if (index < 0) return
        const [msg] = inbox.splice(index, 1)
        assert.equal(msg.type, type, '收到意外消息 ' + (msg.code || msg.type))
        return msg.payload ?? msg
    })
    const snapshot = await next('snapshot')
    const tick = performance.now()
    assert.equal(snapshot.combatV2, true)
    assert.equal(snapshot.public.roomId, current.roomId)
    assert.equal(snapshot.public.bossId, current.bossId)
    assert.equal(snapshot.roomState.session.sessionId, current.sessionId)
    assert.equal(snapshot.public.bossRuntime.status, 'active')
    assert.equal(Number(snapshot.public.bossRuntime.currentHp), 2)
    const command = () => (snapshot.serverTime + Math.floor(performance.now() - tick)) + '.' + randomUUID()
    const attack = async (slotPlusOne, commandId = command(), sessionId = current.sessionId, expectedError) => {
        ws.send(encodeRealtimeClickRequest({roomId: current.roomId, bossId: current.bossId, sessionId, commandId, slotPlusOne}))
        const reply = await next(expectedError ? 'error' : 'click_ack')
        assert.equal(reply.commandId, commandId)
        if (expectedError) assert.equal(reply.code, expectedError)
        return reply
    }
    const delta = async hp => {
        const frame = await next('boss_delta', p => p.bossId === current.bossId && p.bossRuntime?.currentHp === hp)
        assert.equal(frame.roomId, current.roomId)
        assert.ok(frame.baseVersion != null, '没有收到 V2 战况帧')
        assert.equal(frame.bossRuntime.status, hp > 0 ? 'active' : 'defeated')
        return frame
    }
    return {command, attack, delta}
}

function choice(client, session, value, expected = 200, commandId = randomUUID()) {
    const {sessionId, membershipVersion, windowId} = session
    return api(client, 'rooms/choice', {nickname: client.nickname, sessionId, membershipVersion, windowId, choice: value, commandId}, expected)
}

async function run() {
    await api(admin, 'admin/login', {username: admin.username, password: admin.password})
    const tag = 'smoke-' + randomUUID().slice(0, 12)
    const create = {displayName: tag, commandId: randomUUID()}
    const room = await api(admin, 'admin/rooms', create)
    const roomId = room.id
    assert.match(roomId, /^[1-9]\d*$/)
    assert.equal(room.displayName, tag)
    assert.equal(room.state, 'closed')
    assert.equal((await api(admin, 'admin/rooms', create)).id, roomId)
    const controlRoom = (id) => (open, expectedGeneration, commandId = randomUUID(), status = 200) =>
        api(admin, 'admin/rooms/' + id + '/desired-state', {open, expectedGeneration, commandId}, status, 'PUT')
    const control = controlRoom(roomId)
    const inspect = async (id = roomId) => (await api(admin, 'admin/rooms')).find(r => r.id === id)
    let waiting
    const layout = [0, 4].map(x => ({x, y: 0, type: 'soft', maxHp: 1}))
    await api(admin, 'admin/boss/pool', {id: tag, name: '联调目标', layout, goldOnKill: 100, maxHp: 2})
    await api(admin, 'admin/boss/cycle/queue', {roomId, templateIds: [tag]}, 200, 'PUT')
    const target = await api(admin, 'admin/boss/cycle/enable?roomId=' + roomId, {})
    assert.equal(target.roomId, roomId)
    assert.ok(target.id)
    log('后台已创建独立测试房 ' + roomId + '，配置循环 Boss')
    const join = (client, id = roomId, status) => api(client, 'rooms/join', {nickname: client.nickname, roomId: id}, status)
    try {
        const openCommand = randomUUID()
        const live = await control(true, room.generation, openCommand)
        assert.equal(live.state, 'open')
        assert.equal((await control(true, room.generation, openCommand)).generation, live.generation)
        assert.equal((await control(false, room.generation, randomUUID(), 409)).error, 'ROOM_GENERATION_CONFLICT')
        if (process.env.LONG_SMOKE_CAPACITY === '1') {
            const spare = await api(admin, 'admin/rooms', {displayName: tag + '-q', commandId: randomUUID()})
            const request = controlRoom(spare.id)
            const queued = await request(true, spare.generation)
            assert.equal(queued.state, 'waiting')
            assert.equal(queued.memberCount, 0)
            assert.ok(queued.lastError)
            const cancelled = await request(false, queued.generation)
            assert.equal(cancelled.state, 'closed')
            waiting = await request(true, cancelled.generation)
            assert.equal(waiting.state, 'waiting')
            assert.equal((await api(admin, 'ready')).ok, true)
            log('容量不足时排队、取消和已有房间就绪检查通过')
        }
        for (const client of players) {
            const login = await api(client, 'player/auth/login', {nickname: client.nickname, password})
            assert.equal(login.nickname, client.nickname)
            assert.equal((await session(client)).currentRoomId, 'hall')
            const joined = await join(client)
            assert.equal(joined.session?.phase, 'fighting')
            assert.equal(joined.session.bossId, target.id)
            client.initial = joined.session
        }
        assert.equal((await inspect()).memberCount, 3)
        assert.equal((await join(player, 'hall', 409)).error, 'BATTLE_LOCKED')
        assert.equal((await api(player, 'talents/reset', {}, 409)).error, 'BATTLE_LOCKED')
        const profile = await api(player, 'player/profile')
        log('开房、三人登录、进入战斗、换房和天赋锁通过')
        const {attack, command, delta} = await connect(player, player.initial)
        await attack(1, command(), idle.initial.sessionId, 'BATTLE_LOCKED')
        const id = command()
        const first = await attack(1, id)
        assert.equal(first.bossDamage, 1)
        assert.equal(first.partStateDeltas[0].afterHp, 0)
        assert.equal(first.clickCount, (profile.userStats?.clickCount ?? 0) + 1)
        await delta(1)
        assert.equal((await attack(1, id)).clickCount, first.clickCount)
        await attack(5, id, player.initial.sessionId, 'ROOM_COMMAND_CONFLICT')
        assert.equal((await session(idle)).session.phase, 'fighting')
        const kill = await attack(5)
        assert.equal(kill.clickCount, first.clickCount + 1)
        assert.equal(kill.myBossDamage, 2)
        assert.equal((await delta(0)).full, true)
        socket.close()
        const window = (await session(player)).session
        assert.equal(window.phase, 'intermission')
        assert.equal(window.deadlineAt - window.startedAt, 30000)
        assert.equal((await api(player, 'talents/reset', {}, 409)).error, 'BATTLE_LOCKED')
        const confirm = randomUUID()
        for (let i = 0; i < 2; i++) {
            assert.equal((await choice(player, window, 'continue', 200, confirm)).session.choice, 'continue')
        }
        const exitWindow = (await session(quitter)).session
        assert.equal((await choice(quitter, exitWindow, 'exit')).currentRoomId, 'hall')
        const pending = await session(idle)
        assert.equal(pending.session.windowId, window.windowId)
        assert.equal(pending.session.choice, '')
        log('V2 握手、攻击去重、击杀、继续及主动退出通过，等待 30 秒选择截止')
        await wait(Math.max(0, window.deadlineAt - pending.serverTime - 4000))
        const before = await session(idle)
        if (before.serverTime < window.deadlineAt) assert.equal(before.session?.sessionId, idle.initial.sessionId)
        await wait(Math.max(0, window.deadlineAt - before.serverTime))
        const next = await until('继续战斗', async () => {
            const view = await session(player)
            if (view.session?.phase === 'fighting' && view.session.bossId !== target.id) return view.session
        }, 15000)
        assert.equal(next.sessionId, player.initial.sessionId)
        assert.equal(next.choice, '')
        assert.equal((await session(idle)).session, null)
        assert.equal((await choice(idle, pending.session, 'continue', 409)).error, 'WINDOW_CLOSED')
        assert.equal((await inspect()).memberCount, 1)
        const after = await api(player, 'player/profile')
        assert.equal(after.userStats.clickCount, kill.clickCount)
        assert.ok(after.gold > profile.gold, '击杀奖励未到账')
        await connect(player, next)
        log('自动清退、拒绝旧窗口、奖励到账和下一场重连通过')
    } finally {
        socket?.close()
        const latest = await inspect()
        assert.equal(latest?.displayName, tag, '房间标识变化，停止关闭')
        if (latest.open || latest.state !== 'closed') {
            const closed = await control(false, latest.generation)
            assert.equal(closed.state, 'closed')
            assert.equal(closed.memberCount, 0)
        }
    }
    for (const client of players) assert.equal((await session(client)).currentRoomId, 'hall')
    if (waiting) {
        const start = await until('等待自动开房', async () => {
            const view = await inspect(waiting.id)
            return view.state === 'open' && view
        }, 20000)
        assert.equal(start.displayName, tag + '-q')
        const request = controlRoom(waiting.id)
        assert.equal((await request(false, waiting.generation, randomUUID(), 409)).error, 'ROOM_GENERATION_CONFLICT')
        assert.equal((await request(false, start.generation)).state, 'closed')
        log('释放容量自动开房及拒绝旧取消命令通过')
    }
    log('后台关闭测试房间，全部检查通过')
}

await run()
