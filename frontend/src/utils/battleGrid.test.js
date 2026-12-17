import {computed, reactive, shallowRef} from 'vue'
import {describe, expect, it} from 'vitest'
import {buildBossGrid} from './battleGrid.js'

function setup() {
    const parts = shallowRef(Array.from({length: 25}, (_, index) => ({
        x: index % 5, y: Math.floor(index / 5), alive: true,
        currentHp: '9007199254740993', maxHp: '18014398509481986', armor: '125',
    })))
    const effects = reactive({pendingKeys: new Set(), damageBursts: {}, bleedBursts: {}, collapsePartKeys: [], doomMarks: []})
    const rows = computed(previous => buildBossGrid(parts.value, effects, previous))
    return {parts, effects, rows}
}

describe('战斗网格按行复用', () => {
    it('保留高精度血量，单部位变化只替换对应部位与行，换布局清空旧格', () => {
        const {parts, rows} = setup()
        const first = rows.value
        expect(first[0][0].healthPercent).toBe(50)
        parts.value = [...parts.value].reverse()
        expect(rows.value).toBe(first)
        parts.value = [{...parts.value[0], currentHp: '0', alive: false}, ...parts.value.slice(1)]
        expect(rows.value[4]).not.toBe(first[4])
        expect(rows.value[4][4]).toMatchObject({alive: false, healthPercent: 0})
        expect(rows.value[4][3]).toBe(first[4][3])
        for (let y = 0; y < 4; y++) expect(rows.value[y]).toBe(first[y])
        parts.value = [parts.value[0]]
        expect(rows.value[0][0]).toBeNull()
        expect(rows.value[4][4].alive).toBe(false)
        parts.value = undefined
        expect(rows.value).toEqual([])
    })

    it('正确处理未回执、伤害、流血、崩塌与末日标记的添加与清空', () => {
        const {effects, rows} = setup()
        const first = rows.value
        const key = 'boss-part:1-2'
        effects.pendingKeys.add(key)
        effects.damageBursts = {[key]: [{id: 1}]}
        effects.bleedBursts = {[key]: [{id: 2}]}
        effects.collapsePartKeys.push('1-2')
        effects.doomMarks = ['1-2']
        const updated = rows.value
        expect(updated[2][1]).toMatchObject({pending: true, damage: [{id: 1}], bleed: [{id: 2}], collapsed: true, marked: true})
        expect(updated[2][0]).toBe(first[2][0])
        expect(updated[1]).toBe(first[1])
        effects.pendingKeys.clear()
        effects.damageBursts = {}
        effects.bleedBursts = {}
        effects.collapsePartKeys.pop()
        effects.doomMarks = []
        expect(rows.value[2][1]).toMatchObject({pending: false, damage: [], bleed: [], collapsed: false, marked: false})
        expect(rows.value[2]).not.toBe(updated[2])
    })
})
