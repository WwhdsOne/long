import assert from 'node:assert/strict'
import {performance} from 'node:perf_hooks'
import {realtime} from '../src/proto/realtime.js'
import {applyBossDeltaMessage, applyBossPartStateDeltas, buildBossStateFromSnapshot} from '../src/utils/bossState.js'
import {decodeRealtimeBinaryMessage, realtimeBinaryType} from '../src/utils/realtimeProto.js'

// 每一轮都从同一份 320 版快照出发，分别比较整组变化和仅末格变化。
const roomId = '1'
const bossId = 'boss-20261214-01'
const parts = Array.from({length: 16}, (_, i) => ({
    x: i % 4, y: Math.floor(i / 4), currentHp: i === 0 ? 0 : 50000 - i, alive: i !== 0,
}))
const bossStatic = {
    id: bossId, roomId, name: '测试', templateId: 'T', queueId: 'Q', maxHp: '800000',
    startedAt: 1690000000, goldOnKill: '1', stoneOnKill: '2', talentPointsOnKill: '0',
    parts: parts.map(({x, y}) => ({x, y, displayName: '部位' + x + y, maxHp: '50000', armor: '0'})),
}

function sample(partial, compact) {
    const boss = buildBossStateFromSnapshot({
        bossId, bossStatic,
        bossRuntime: {
            status: 'active',
            currentHp: partial ? 749895 : 800000,
            parts: parts.map((part, i) => partial && i !== 15 ? part : {...part, currentHp: 50000, alive: true}),
        },
    })
    const state = {bossStaticById: {[bossId]: bossStatic}, bossVersion: 320, boss}
    const changed = partial ? parts.slice(-1) : parts
    const runtime = {status: 'active', currentHp: 749880}
    if (compact) {
        runtime.slots = Uint8Array.from(changed, (p) => p.y * 5 + p.x + (p.alive ? 32 : 0))
        runtime.life = changed.map((p) => p.currentHp)
    } else {
        // 与服务端 proto3 编码一致，零值字段不占用负载。
        runtime.parts = changed.map((p) => Object.fromEntries(Object.entries(p).filter(([, v]) => v)))
    }
    const frame = {totalVotes: 1234567, roomId, bossId, bossVersion: 321, runtime}
    if (compact) {
        frame.baseVersion = 320
        if (!partial) frame.full = true
    }
    const type = compact ? realtime.BossDeltaV2 : realtime.BossDelta
    const id = compact ? realtimeBinaryType.bossDeltaV2 : realtimeBinaryType.bossDelta
    const buffer = Uint8Array.from([id, ...type.encode(frame).finish()])
    if (!compact) assert.equal(buffer.length, partial ? 55 : 214)
    const decode = () => decodeRealtimeBinaryMessage(buffer).payload
    const payload = decode()
    const apply = (delta) => applyBossDeltaMessage(state, delta).boss
    const last = (value) => Number(value.parts.at(-1).currentHp)
    const reference = apply(payload)
    assert.equal(reference.currentHp, '749880')
    assert.equal(reference.parts[0].alive, false)
    assert.equal(last(reference), 49985)
    assert.equal(last(state.boss), 50000)
    return {
        bytes: buffer.length,
        decode: () => Number(decode().bossRuntime.parts.at(-1).currentHp),
        merge: () => last(apply(payload)),
        combined: () => last(apply(decode())),
    }
}

function measure(fn, count) {
    let guard = 0
    const start = performance.now()
    for (let i = 0; i < count; i++) guard += fn()
    const elapsed = performance.now() - start
    assert.equal(guard, 49985 * count)
    return elapsed * 1000 / count
}

function ackSample() {
    const bytes = realtime.ClickAck.encode({
        delta: 1, bossDamage: 15, myBossDamage: 235, button: {key: 'boss-part:3-3'},
        partStateDeltas: [{x: 3, y: 3, damage: 15, beforeHp: 50000, afterHp: 49985, partType: 'soft'}],
    }).finish()
    const frame = Uint8Array.from([realtimeBinaryType.clickAck, ...bytes])
    const boss = buildBossStateFromSnapshot({bossId, bossStatic, bossRuntime: {status: 'active', currentHp: 800000}})
    return {
        name: 'ACK 单部位', field: 'combined', bytes: frame.length, count: 4000, samples: [],
        fn: () => {
            const {partStateDeltas} = decodeRealtimeBinaryMessage(frame).payload
            return Number(applyBossPartStateDeltas(boss, partStateDeltas, bossStatic).parts[15].currentHp)
        },
    }
}

const cases = [ackSample()]
measure(cases[0].fn, cases[0].count)
for (const compact of realtime.BossDeltaV2 && realtimeBinaryType.bossDeltaV2 ? [false, true] : [false]) {
    for (const partial of [false, true]) {
        const data = sample(partial, compact)
        const name = (compact ? 'V2' : 'V1') + (partial ? ' 单部位' : ' 16 部位')
        for (const field of ['decode', 'merge', 'combined']) {
            const count = field === 'decode' ? 20000 : 4000
            measure(data[field], count)
            cases.push({name, field, bytes: data.bytes, fn: data[field], count, samples: []})
        }
    }
}
for (let round = 0; round < 9; round++) {
    for (let i = 0; i < cases.length; i++) {
        const test = cases[(i + round) % cases.length]
        test.samples.push(measure(test.fn, test.count))
    }
}
console.log('Node', process.version, '每帧中位数（微秒）')
for (const test of cases) {
    console.log(test.name, test.bytes, 'B', test.field, test.samples.sort((a, b) => a - b)[4].toFixed(3))
}
