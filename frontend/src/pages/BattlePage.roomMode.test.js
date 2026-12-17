import {readFileSync} from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

import {describe, expect, it} from 'vitest'

const currentDir = path.dirname(fileURLToPath(import.meta.url))
const battleSource = readFileSync(path.resolve(currentDir, './BattlePage.vue'), 'utf8')
const stateSource = readFileSync(path.resolve(currentDir, './publicPageState.js'), 'utf8')
const sessionSource = readFileSync(path.resolve(currentDir, '../components/BattleSessionBar.vue'), 'utf8')
const publicSource = readFileSync(path.resolve(currentDir, './PublicPage.vue'), 'utf8')

describe('BattlePage 房间战斗页', () => {
    it('顶部统计只保留点击与 Boss 击杀四项', () => {
        expect(battleSource).toContain('我的点击')
        expect(battleSource).toContain('总点击')
        expect(battleSource).toContain('我的Boss击杀数')
        expect(battleSource).toContain('总Boss击杀数')
    })

    it('大厅和战斗房间按 hall 态切换显示内容', () => {
        expect(battleSource).toContain("const HALL_ROOM_ID = 'hall'")
        expect(battleSource).toContain('const isHallRoom = computed(() => String(currentRoomId.value || \'\') === HALL_ROOM_ID)')
        expect(battleSource).toContain("const displayName = String(currentRoom.value?.displayName || '').trim()")
        expect(battleSource).toContain('v-if="isHallRoom"')
        expect(battleSource).toContain('v-if="!isHallRoom"')
        expect(battleSource).toContain('class="feedback-panel feedback-panel--compact hall-leaderboard-panel"')
        expect(battleSource).toContain('大厅点击总榜')
    })

    it('场间选择在公共页，查看任务、装备时仍可退出或继续', () => {
        expect(publicSource).toContain('<BattleSessionBar')
        expect(sessionSource).toContain("choose('continue')")
        expect(sessionSource).toContain("choose('exit')")
        expect(sessionSource).toContain('未选择将自动返回大厅')
        expect(sessionSource).toContain('已选择继续')
        expect(sessionSource).toContain('本场未开启循环')
        expect(sessionSource).toContain('装备、天赋和任务领奖已锁定')
    })

    it('房间冷却结束时间由首拉、切房返回和 room_state 同步', () => {
        expect(stateSource).toContain('const roomSwitchCooldownEndsAt = ref(0)')
        expect(stateSource).toContain('function setRoomSwitchCooldown(remainingSeconds) {')
        expect(stateSource).toContain('function applyRoomState(payload) {')
        expect(stateSource).toContain('setRoomSwitchCooldown(payload?.cooldownRemainingSeconds ?? payload?.switchCooldownRemainingSeconds ?? 0)')
        expect(stateSource).toContain('const request = ++roomRequest')
        expect(stateSource).toContain('onRoomState(payload) {')
        expect(stateSource).toContain('applyRoomState(payload)')
    })

    it('战斗中移除随时退出，非战斗态禁用攻击', () => {
        expect(battleSource).not.toContain('joinRoom(HALL_ROOM_ID)')
        expect(battleSource).not.toContain('exitCurrentRoom')
        expect(battleSource).toContain('!canAttack.value')
        expect(stateSource).toContain('!canAttack.value')
    })
})
