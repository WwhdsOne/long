import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {applyBossDeltaMessage, applyBossPartStateDeltas, buildBossStateFromSnapshot} from '../src/utils/bossState.js'
import {decodeRealtimeBinaryMessage, encodeRealtimeClickRequest} from '../src/utils/realtimeProto.js'

// 由后端 TestCombatBrowserInterop 提供真实帧，标准输出只写二进制攻击。
const frames = JSON.parse(readFileSync(0, 'utf8'))
const bytes = name => Buffer.from(frames[name], 'base64')
const decode = name => decodeRealtimeBinaryMessage(bytes(name)).payload
const snapshot = JSON.parse(bytes('snapshot').toString('utf8'))
const {roomId, bossId, bossStatic} = snapshot.public
assert.equal(snapshot.combatV2, true)
assert.equal(snapshot.public.totalVotes, '9007199254740993')
const boss = buildBossStateFromSnapshot(snapshot.public)
assert.equal(boss.currentHp, '9007199254740995')
assert.equal(boss.parts[0].currentHp, '9007199254740993')
const base = {boss, bossVersion: 0, bossStaticById: {[bossId]: bossStatic}}
const first = applyBossDeltaMessage(base, decode('initial'))
assert.equal(first.bossVersion, 1)
assert.equal(first.shouldSync, false)
const ack = decode('ack')
assert.equal(ack.clickCount, '9223372036854775807')
assert.equal(ack.myBossDamage, '9007199254740993')
assert.equal(ack.button.key, 'boss-part:0-0')
const local = applyBossPartStateDeltas(first.boss, ack.partStateDeltas, bossStatic)
const patch = decode('patch')
assert.equal(patch.baseVersion, 1)
assert.equal(patch.bossRuntime.parts.length, 1)
assert.equal(patch.bossRuntime.parts[0].alive, false)
const second = applyBossDeltaMessage({...first, boss: local}, patch)
assert.equal(second.bossVersion, 2)
assert.equal(second.boss.currentHp, '9007199254740993')
assert.equal(second.boss.parts[1].currentHp, '0')
assert.deepEqual(local, second.boss)
assert.equal(applyBossDeltaMessage(first, decode('next')).shouldSync, true)
const third = applyBossDeltaMessage(second, decode('next'))
assert.equal(third.boss.currentHp, '9007199254740992')
assert.equal(applyBossDeltaMessage(third, patch).boss, third.boss)
const killed = applyBossDeltaMessage(first, decode('kill'))
assert.equal(killed.shouldSync, false)
assert.equal(killed.bossVersion, 4)
assert.equal(killed.boss.currentHp, '0')
assert.equal(killed.boss.status, 'defeated')
assert.ok(killed.boss.parts.every(part => !part.alive && part.currentHp === '0'))
process.stdout.write(encodeRealtimeClickRequest({slotPlusOne: 1, comboCount: 3, commandId: ack.commandId, sessionId: 'session-2', roomId, bossId}))
