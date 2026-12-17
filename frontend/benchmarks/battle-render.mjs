// 与 battle-render.py 配套，仅在隔离的生产构建中导出连接标志。
import {createApp, nextTick} from 'vue'
import BattlePage from '../src/pages/BattlePage.vue'
import {usePublicPageState, websocketReady} from '../src/pages/publicPageState.js'
import {applyBossDeltaMessage, buildBossStateFromSnapshot} from '../src/utils/bossState.js'
import {formatIntegerExact, ratioPercent} from '../src/utils/formatNumber.js'
import '../src/style.css'

const state = usePublicPageState()
const bossId = 'sample'
const parts = Array.from({length: 25}, (_, index) => ({
    x: index % 5, y: Math.floor(index / 5), type: 'weak',
    displayName: '模拟部位' + index, maxHp: '1000000', armor: '125',
}))
const bossStatic = {roomId: '1', name: '模拟首领', maxHp: '25000000', parts}
const bossRuntime = {status: 'active', currentHp: bossStatic.maxHp, parts: []}
let model = {
    boss: buildBossStateFromSnapshot({bossId, bossStatic, bossRuntime}),
    bossStaticById: {[bossId]: bossStatic}, epoch: 1, bossVersion: 1,
}
state.rooms.value = [{id: '1', displayName: '模拟战斗'}]
state.nickname.value = '模拟玩家'
state.battle.session.value = {roomId: '1', bossId, sessionId: 'sample', phase: 'fighting'}
state.battle.ready.value = websocketReady.value = true
state.boss.value = model.boss
state.loading.value = false
const app = createApp(BattlePage)
app.mount('#app')

const cell = (index) => document.querySelectorAll('.boss-zone-button')[index]
const key = (index) => `boss-part:${parts[index].x}-${parts[index].y}`
function check(value) {
    if (!value) throw Error('战斗页面未按样例更新')
}

function updateHp(index) {
    const {x, y, currentHp} = model.boss.parts[index]
    model = applyBossDeltaMessage(model, {
        roomId: '1', bossId, epoch: 1, baseVersion: model.bossVersion, bossVersion: Number(model.bossVersion) + 1,
        bossRuntime: {status: 'active', currentHp: String(Number(model.boss.currentHp) - 1),
            parts: [{x, y, currentHp: String(Number(currentHp) - 1)}]},
    })
    state.boss.value = model.boss
}

const burst = (id) => ({
    id, type: 'normal', value: String(id), ttl: 1200, scale: 1, offsetX: 0, offsetY: 0,
    particles: Array.from({length: 6}, (_, i) => ({id: i, x: i, y: i, size: 3, color: '#fff'})),
})

// 每次更新等待一次 Vue 渲染与 DOM 提交。无用户登录、真实网络、强制布局和绘制。
window.runSample = async (name, count) => {
    state.damageBursts.value = {}
    await nextTick()
    const start = performance.now()
    for (let i = 0; i < count; i++) {
        if (name === 'combo') state.comboCount.value++
        if (name === 'hp') updateHp(i % 25)
        if (name === 'damage') {
            state.damageBursts.value = {...state.damageBursts.value, [key((i * 6) % 30)]: [burst(i)]}
        }
        await nextTick()
    }
    const elapsed = performance.now() - start
    check(document.querySelectorAll('.boss-zone-button').length === 25 && !cell(0).disabled)
    if (name === 'combo') check(document.querySelector('.status-panel--combo .status-panel__primary')
        .textContent.trim() === 'x' + state.comboCount.value)
    if (name === 'hp') model.boss.parts.forEach((part, i) => {
        check(cell(i).ariaLabel.includes(formatIntegerExact(part.currentHp)))
        check(cell(i).querySelector('.boss-part-cell__fill').style.width === ratioPercent(part.currentHp, part.maxHp) + '%')
    })
    if (name === 'damage') {
        check(cell(24).querySelector('.boss-zone-button__damage-burst').textContent.includes(String(count - 1)))
        check(document.querySelectorAll('.boss-zone-button__damage-particle').length === 30)
    }
    state.damageBursts.value = {}
    return elapsed * 1000 / count
}

window.checkGrid = async () => {
    state.pendingKeys.value = new Set([key(1)])
    state.talentVisualState.value.collapsePartKeys.push('2-0')
    state.talentVisualState.value.doomMarks = ['3-0']
    state.bleedBursts.value = {[key(4)]: [burst(12345)]}
    await nextTick()
    check(!cell(0).disabled && cell(1).disabled && cell(2).classList.contains('talent-hammer-strike'))
    check(cell(3).querySelector('.boss-part-cell__doom-mark') && cell(4).textContent.includes('12345'))
    state.pendingKeys.value = new Set()
    state.talentVisualState.value.collapsePartKeys = []
    state.talentVisualState.value.doomMarks = []
    state.bleedBursts.value = {}
    websocketReady.value = false
    await nextTick()
    check(document.querySelectorAll('.boss-zone-button:disabled').length === 25)
    check(!cell(2).classList.contains('talent-hammer-strike') && !cell(3).querySelector('.boss-part-cell__doom-mark'))
    check(!cell(4).textContent.includes('12345'))
    websocketReady.value = true
    await nextTick()
    check(!cell(1).disabled)
    state.boss.value = {...model.boss, parts: [{...model.boss.parts[0], currentHp: '0', alive: false}]}
    await nextTick()
    check(cell(0).classList.contains('boss-part-cell--dead') && cell(0).disabled)
    check(document.querySelectorAll('.boss-zone-button--empty').length === 24 && cell(24).disabled)
    state.boss.value = model.boss
    await nextTick()
    check(!cell(0).disabled && !cell(24).disabled)
}

function hit() {
    cell(12).dispatchEvent(new PointerEvent('pointerdown', {clientX: 640, clientY: 480, bubbles: true}))
}

window.playSparks = async () => {
    hit()
    check(document.querySelectorAll('.sword-spark').length === 12)
    for (let i = 0; i < 36; i++) await new Promise(requestAnimationFrame)
    check(!document.querySelector('.sword-spark'))
}

window.checkUnmount = async () => {
    for (let i = 0; i < 12; i++) {
        hit()
        await new Promise(requestAnimationFrame)
        await new Promise(requestAnimationFrame)
    }
    check(document.querySelectorAll('.sword-spark').length > 12)
    app.unmount()
    check(!document.querySelector('.sword-spark'))
}
