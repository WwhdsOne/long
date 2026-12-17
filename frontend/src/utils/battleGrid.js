import {formatCompact, formatIntegerExact, ratioPercent} from './formatNumber.js'

const empty = Object.freeze([])

// 增量合并保留未变化部位的引用。行内所有动态显示项都纳入比较，供外层 v-memo 按行跳过渲染。
export function buildBossGrid(parts, effects, previous) {
    if (!Array.isArray(parts)) return []
    const grid = Array.from({length: 5}, () => Array(5).fill(null))
    const {pendingKeys, damageBursts, bleedBursts, collapsePartKeys, doomMarks} = effects
    for (const part of parts) {
        const {x, y} = part
        if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || x >= 5 || y >= 5) continue
        const old = previous?.[y]?.[x]
        const zoneKey = `${x}-${y}`
        const buttonKey = `boss-part:${zoneKey}`
        const pending = pendingKeys.has(buttonKey)
        const damage = damageBursts[buttonKey] || empty
        const bleed = bleedBursts[buttonKey] || empty
        const collapsed = collapsePartKeys.includes(zoneKey)
        const marked = doomMarks.includes(zoneKey)
        if (old?.source === part && old.pending === pending && old.damage === damage &&
            old.bleed === bleed && old.collapsed === collapsed && old.marked === marked) {
            grid[y][x] = old
            continue
        }
        const view = old?.source === part ? old : {
            ...part, source: part, zoneKey, buttonKey,
            healthPercent: ratioPercent(part.currentHp, part.maxHp),
            healthText: `${formatIntegerExact(part.currentHp)}/${formatIntegerExact(part.maxHp)}`,
            armorText: formatCompact(part.armor),
        }
        grid[y][x] = {...view, pending, damage, bleed, collapsed, marked}
    }
    if (!previous?.length) return grid
    let changed = false
    for (let y = 0; y < grid.length; y++) {
        if (grid[y].every((zone, x) => zone === previous[y][x])) grid[y] = previous[y]
        else changed = true
    }
    return changed ? grid : previous
}
