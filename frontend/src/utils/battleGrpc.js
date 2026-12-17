import grpcWeb from '@improbable-eng/grpc-web'
import {realtime} from '../proto/realtime.js'
import {bossDelta, clickAck, int64, toPlain} from './realtimeProto.js'

const {grpc} = grpcWeb
const play = {
    service: {serviceName: 'realtime.Battle'},
    methodName: 'Play',
    requestStream: true,
    responseStream: true,
    requestType: realtime.BattleInput,
    // 先让 gRPC 库完成分帧。在 onMessage 的错误边界内才解码不可信的服务端数据。
    responseType: {deserializeBinary: data => data},
}
const method = '/' + play.service.serviceName + '/' + play.methodName

function readSnapshot(message) {
    const {bossStatic, bossRuntime, userStats, myBossStats} = message
    if (!bossStatic?.id || !bossStatic.roomId || !['active', 'defeated'].includes(bossRuntime?.status) ||
        !userStats?.nickname || userStats.nickname !== myBossStats?.nickname || int64(userStats.clickCount) < 0 || int64(myBossStats.damage) < 0 ||
        !bossStatic.parts.length || bossStatic.parts.length > 25 || bossStatic.parts.length !== bossRuntime.parts.length) {
        throw new Error('房间快照不完整')
    }
    let mask = 0
    const parts = (list, runtime) => {
        let seen = 0
        return list.map(p => {
            const bit = 1 << (p.x + 5 * p.y)
            const hp = int64(runtime ? p.currentHp : p.maxHp)
            if (p.x < 0 || p.x > 4 || p.y < 0 || p.y > 4 || seen & bit || hp < 0 ||
                runtime && (!(mask & bit) || p.alive !== (hp > 0))) {
                throw new Error('房间快照部位无效')
            }
            seen |= bit
            if (!runtime) mask |= bit
            return runtime ? {x: p.x, y: p.y, currentHp: hp, alive: p.alive} : {
                x: p.x, y: p.y, maxHp: hp, armor: int64(p.armor), type: p.type, damageAffinity: p.damageAffinity,
                imagePath: p.imagePath, displayName: p.displayName,
            }
        })
    }
    const layout = parts(bossStatic.parts, false)
    const state = parts(bossRuntime.parts, true)
    if (int64(bossRuntime.currentHp) < 0 || int64(message.bossVersion) < 0 ||
        bossRuntime.status === 'defeated' !== (int64(bossRuntime.currentHp) === 0)) {
        throw new Error('房间快照与布局不符')
    }
    return {
        type: 'snapshot', sessionId: message.sessionId, serverTime: int64(message.serverTime),
        public: {
            roomId: bossStatic.roomId, bossId: bossStatic.id, bossVersion: int64(message.bossVersion),
            acceptedSeq: int64(message.acceptedSeq), committedSeq: int64(message.committedSeq), epoch: int64(message.epoch),
            bossStatic: {
                id: bossStatic.id, roomId: bossStatic.roomId, templateId: bossStatic.templateId, queueId: bossStatic.queueId,
                name: bossStatic.name, maxHp: int64(bossStatic.maxHp), parts: layout, startedAt: int64(bossStatic.startedAt),
                goldOnKill: int64(bossStatic.goldOnKill), stoneOnKill: int64(bossStatic.stoneOnKill),
                talentPointsOnKill: int64(bossStatic.talentPointsOnKill),
            },
            bossRuntime: {
                status: bossRuntime.status, currentHp: int64(bossRuntime.currentHp),
                defeatedAt: int64(bossRuntime.defeatedAt), parts: state,
            },
        },
        user: {
            roomId: bossStatic.roomId,
            talentCombatState: message.talentCombatState ? toPlain(message.talentCombatState) : {},
            comboCount: int64(message.comboCount),
            comboRemainingMs: int64(message.comboRemainingMs),
            userStats: {nickname: userStats.nickname, clickCount: int64(userStats.clickCount)},
            myBossStats: {nickname: myBossStats.nickname, damage: int64(myBossStats.damage), rank: myBossStats.rank},
        },
    }
}

function readOutput(data) {
    const output = realtime.BattleOutput.decode(data)
    switch (output.body) {
        case 'snapshot':
            return readSnapshot(output.snapshot)
        case 'ack':
            if (!output.ack.commandId) throw new Error('缺少回执编号')
            return {type: 'click_ack', payload: clickAck(output.ack)}
        case 'delta': {
            const frame = bossDelta(output.delta, true)
            const runtime = frame.payload.bossRuntime
            if (!['active', 'defeated'].includes(runtime.status) || runtime.status === 'defeated' !== (runtime.currentHp === 0)) {
                throw new Error('战斗状态与血量不符')
            }
            // 房间服务不持有全服总点击，proto3 缺省的 0 不能覆盖大厅数据。
            delete frame.payload.totalVotes
            return frame
        }
        case 'rank': {
            const {entries, count} = output.rank
            if (entries.length > 10 || count < entries.length) throw new Error('房间伤害榜无效')
            const bossLeaderboard = entries.map(({rank, nickname, damage}) => ({rank, nickname, damage: int64(damage)}))
            return {type: 'rank', payload: {bossLeaderboard, bossLeaderboardCount: count}}
        }
        case 'error': {
            const {code, commandId, message} = output.error
            if (!/^[A-Z][A-Z0-9_]{0,63}$/.test(code)) throw new Error('房间错误码无效')
            return {type: 'error', code, commandId, message: message.slice(0, 180)}
        }
        default:
            throw new Error('未知的房间消息')
    }
}

// 只接受当前同源房间方法，短期票据仅出现在流内的第一条 protobuf 消息中。
export function openBattleStream({origin, session, admission, onMessage, onEnd}) {
    const {roomId, bossId, sessionId} = session
    const {url, ticket} = admission
    if (!/^[1-9]\d*$/.test(roomId) || url !== '/battle/' + roomId + method || !ticket || typeof ticket !== 'string' || ticket.length > 1024 ||
        admission.roomId !== roomId || admission.bossId !== bossId || admission.sessionId !== sessionId) {
        throw new Error('票据与战斗会话不符')
    }
    const stream = grpc.client(play, {host: origin + url.slice(0, -method.length), transport: grpc.WebsocketTransport()})
    let stopped = false
    function close() {
        if (stopped) return
        stopped = true
        stream.close()
    }
    function send(input) {
        stream.send({serializeBinary: () => realtime.BattleInput.encode(input).finish()})
    }
    stream.onMessage(data => {
        try {
            onMessage(readOutput(data))
        } catch {
            close()
            onEnd(grpc.Code.DataLoss)
        }
    })
    stream.onEnd(code => {
        if (stopped) return
        stopped = true
        onEnd(code)
    })
    stream.start()
    send({ticket})
    return {send, close}
}
