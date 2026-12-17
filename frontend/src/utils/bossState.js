function normalizeIntegerString(value, fallback = '0') {
    const raw = String(value ?? '').trim()
    return /^\d+$/.test(raw) ? raw.replace(/^0+(?=\d)/, '') || '0' : fallback
}

function normalizeBossPart(part) {
    if (!part || typeof part !== 'object') return part
    const damageAffinity = String(part.damageAffinity || '').trim()
    return {
        ...part,
        ...(damageAffinity ? {damageAffinity} : {}),
        maxHp: normalizeIntegerString(part.maxHp),
        currentHp: normalizeIntegerString(part.currentHp),
        armor: normalizeIntegerString(part.armor),
    }
}

function normalizeBossStaticPart(part) {
    if (!part || typeof part !== 'object') return part
    const damageAffinity = String(part.damageAffinity || '').trim()
    return {
        ...part,
        ...(damageAffinity ? {damageAffinity} : {}),
        maxHp: normalizeIntegerString(part.maxHp),
        armor: normalizeIntegerString(part.armor),
    }
}

function normalizeBossStaticPayload(bossStatic) {
    if (!bossStatic || typeof bossStatic !== 'object') {
        return null
    }
    return {
        ...bossStatic,
        maxHp: normalizeIntegerString(bossStatic.maxHp),
        goldOnKill: normalizeIntegerString(bossStatic.goldOnKill),
        stoneOnKill: normalizeIntegerString(bossStatic.stoneOnKill),
        talentPointsOnKill: normalizeIntegerString(bossStatic.talentPointsOnKill),
        parts: Array.isArray(bossStatic.parts) ? bossStatic.parts.map(normalizeBossStaticPart) : [],
    }
}

function normalizeBossRuntimePart(part) {
    if (!part || typeof part !== 'object') return part
    return {
        ...part,
        currentHp: normalizeIntegerString(part.currentHp),
        alive: Boolean(part.alive),
    }
}

function normalizeBossRuntimePayload(bossRuntime) {
    if (!bossRuntime || typeof bossRuntime !== 'object') {
        return null
    }
    return {
        ...bossRuntime,
        currentHp: normalizeIntegerString(bossRuntime.currentHp),
        parts: Array.isArray(bossRuntime.parts) ? bossRuntime.parts.map(normalizeBossRuntimePart) : [],
    }
}

function bossPartKey(part) {
    if (!part || typeof part !== 'object') return ''
    return `${Number(part.x)}:${Number(part.y)}`
}

function mergeBossParts(currentParts, incomingParts) {
    const normalizedCurrent = Array.isArray(currentParts) ? currentParts.map(normalizeBossPart) : []
    const normalizedIncoming = Array.isArray(incomingParts) ? incomingParts.map(normalizeBossPart) : []
    if (normalizedCurrent.length === 0) {
        return normalizedIncoming
    }
    if (normalizedIncoming.length === 0) {
        return normalizedCurrent
    }

    const mergedByKey = new Map()
    for (const part of normalizedCurrent) {
        mergedByKey.set(bossPartKey(part), part)
    }
    for (const part of normalizedIncoming) {
        const key = bossPartKey(part)
        const current = mergedByKey.get(key)
        if (!current) {
            mergedByKey.set(key, part)
            continue
        }

        const currentHp = hpBigInt(current.currentHp)
        const incomingHp = hpBigInt(part.currentHp)
        const useIncomingHp = incomingHp <= currentHp
        mergedByKey.set(key, {
            ...current,
            ...part,
            currentHp: useIncomingHp ? part.currentHp : current.currentHp,
            alive: useIncomingHp ? incomingHp > 0n : currentHp > 0n,
        })
    }

    return normalizedCurrent.map((part) => mergedByKey.get(bossPartKey(part)) || part)
}

export function normalizeBossState(boss) {
    if (!boss || typeof boss !== 'object') return boss ?? null
    return {
        ...boss,
        maxHp: normalizeIntegerString(boss.maxHp),
        currentHp: normalizeIntegerString(boss.currentHp),
        parts: Array.isArray(boss.parts) ? boss.parts.map(normalizeBossPart) : [],
    }
}

export function buildBossStateFromSnapshot(payload) {
    const bossId = String(payload?.bossId || '').trim()
    const bossStatic = normalizeBossStaticPayload(payload?.bossStatic)
    const bossRuntime = normalizeBossRuntimePayload(payload?.bossRuntime)
    if (!bossId || !bossStatic || !bossRuntime) {
        return null
    }

    const runtimeByKey = new Map()
    for (const part of bossRuntime.parts) {
        runtimeByKey.set(bossPartKey(part), part)
    }

    return normalizeBossState({
        id: bossId,
        templateId: bossStatic.templateId,
        roomId: bossStatic.roomId,
        queueId: bossStatic.queueId,
        name: bossStatic.name,
        status: bossRuntime.status,
        maxHp: bossStatic.maxHp,
        currentHp: bossRuntime.currentHp,
        goldOnKill: bossStatic.goldOnKill,
        stoneOnKill: bossStatic.stoneOnKill,
        talentPointsOnKill: bossStatic.talentPointsOnKill,
        startedAt: bossStatic.startedAt,
        defeatedAt: bossRuntime.defeatedAt,
        parts: bossStatic.parts.map((part) => {
            const runtimePart = runtimeByKey.get(bossPartKey(part))
            const currentHp = runtimePart?.currentHp ?? part.maxHp
            return {
                ...part,
                currentHp,
                alive: runtimePart?.alive ?? hpBigInt(currentHp) > 0n,
            }
        }),
    })
}

export function exactCounter(value) {
    if (typeof value === 'number') return Number.isSafeInteger(value) && value >= 0 ? value : 0
    if (typeof value !== 'string' || !/^\d{1,19}$/.test(value)) return 0
    const number = Number(value)
    if (Number.isSafeInteger(number)) return number
    return BigInt(value) <= 9223372036854775807n ? normalizeIntegerString(value) : 0
}

export function incrementCounter(value, delta) {
    if (typeof value === 'number' && Number.isSafeInteger(delta) && Number.isSafeInteger(value + delta)) {
        return Math.max(0, value + delta)
    }
    const sum = BigInt(value) + BigInt(delta)
    return sum > BigInt(Number.MAX_SAFE_INTEGER) ? sum.toString() : Math.max(0, Number(sum))
}

const positionsByLayout = new WeakMap()

function gridSlot(part) {
    const x = part?.x
    const y = part?.y
    return Number.isInteger(x) && Number.isInteger(y) && x >= 0 && x < 5 && y >= 0 && y < 5 ? y * 5 + x : -1
}

function partPositions(layout, parts) {
    const cached = positionsByLayout.get(layout)
    if (cached) return cached
    const positions = new Int8Array(25).fill(-1)
    for (let i = 0; i < parts.length; i++) {
        const slot = gridSlot(parts[i])
        if (slot < 0 || positions[slot] !== -1) return null
        positions[slot] = i
    }
    positionsByLayout.set(layout, positions)
    return positions
}

function incomingHp(current, value, allowIncrease) {
    const next = typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
        ? String(value) : normalizeIntegerString(value, '')
    if (!next) return null
    if (allowIncrease || next.length < current.length || (next.length === current.length && next < current)) return next
    return current
}

function compareCounter(a, b) {
    if (typeof a === 'number' && typeof b === 'number') return a - b
    if (a === b) return 0
    return BigInt(a) < BigInt(b) ? -1 : 1
}

export function applyBossDeltaMessage(currentState, payload) {
    const {bossStaticById = {}, boss: rawBoss} = currentState ?? {}
    const boss = typeof rawBoss?.currentHp === 'string' ? rawBoss : normalizeBossState(rawBoss)
    const bossVersion = exactCounter(currentState?.bossVersion)
    const epoch = exactCounter(currentState?.epoch)
    const unchanged = (shouldSync) => ({bossStaticById, bossVersion, epoch, boss: boss ?? null, shouldSync})
    const bossId = payload?.bossId
    const nextVersion = exactCounter(payload?.bossVersion)
    const compact = payload?.baseVersion != null
    const full = compact && payload.full === true
    const nextEpoch = compact ? exactCounter(payload.epoch) : epoch
    const generation = compareCounter(nextEpoch, epoch)
    if (generation < 0) return unchanged(false)
    if (generation > 0 && !full) return unchanged(true)
    if (!bossId || (!nextVersion && !full)) return unchanged(false)
    const layout = bossStaticById[bossId]
    if (!boss || boss.id !== bossId || !layout || typeof layout !== 'object') return unchanged(true)
    if (boss.roomId && payload.roomId && boss.roomId !== payload.roomId) return unchanged(true)
    if (!generation && compareCounter(nextVersion, bossVersion) <= 0) return unchanged(false)
    if (compact) {
        if (!full && exactCounter(payload.baseVersion) !== bossVersion) return unchanged(true)
    } else if (bossVersion && incrementCounter(bossVersion, 1) !== nextVersion) return unchanged(true)

    const runtime = payload.bossRuntime
    if (!runtime || !Array.isArray(runtime.parts) || !Array.isArray(boss.parts)) return unchanged(true)
    if (full && runtime.parts.length !== boss.parts.length) return unchanged(true)
    const positions = partPositions(layout, boss.parts)
    if (!positions) return unchanged(true)

    // 活动中私有回执可能先于广播到达，同场只降血。新基准由权威快照替换。
    const allowIncrease = full || boss.status !== 'active' || runtime.status !== 'active'
    const currentHp = incomingHp(boss.currentHp, runtime.currentHp, allowIncrease)
    if (currentHp == null) return unchanged(true)
    let seen = 0
    let parts = boss.parts
    for (const part of runtime.parts) {
        const slot = gridSlot(part)
        if (slot < 0 || seen & (1 << slot)) return unchanged(true)
        seen |= 1 << slot
        const index = positions[slot]
        const previous = parts[index]
        if (!previous || previous.x !== part.x || previous.y !== part.y) return unchanged(true)
        const hp = incomingHp(previous.currentHp, part.currentHp, allowIncrease)
        if (hp == null) return unchanged(true)
        const alive = hp !== '0'
        if (hp === previous.currentHp && alive === previous.alive) continue
        if (parts === boss.parts) parts = parts.slice()
        parts[index] = {...previous, currentHp: hp, alive}
    }
    return {
        bossStaticById,
        bossVersion: nextVersion,
        epoch: nextEpoch,
        boss: {
            ...boss,
            status: runtime.status || boss.status,
            currentHp,
            defeatedAt: runtime.defeatedAt ?? boss.defeatedAt,
            parts,
        },
        shouldSync: false,
    }
}

function hpBigInt(value) {
    try {
        return BigInt(normalizeIntegerString(value))
    } catch {
        return 0n
    }
}

function bigIntToString(value) {
    return value < 0n ? '0' : value.toString()
}

export function mergeBossState(currentBoss, incomingBoss) {
    if (!incomingBoss || typeof incomingBoss !== 'object') {
        return incomingBoss ?? null
    }
    const normalizedIncoming = normalizeBossState(incomingBoss)
    if (!currentBoss || typeof currentBoss !== 'object') {
        return normalizedIncoming
    }
    const normalizedCurrent = normalizeBossState(currentBoss)

    if (normalizedCurrent.id !== normalizedIncoming.id) {
        return normalizedIncoming
    }
    if (normalizedCurrent.status !== 'active' || normalizedIncoming.status !== 'active') {
        return normalizedIncoming
    }

    const currentHp = hpBigInt(normalizedCurrent.currentHp)
    const incomingHp = hpBigInt(normalizedIncoming.currentHp)
    return {
        ...normalizedCurrent,
        ...normalizedIncoming,
        currentHp: incomingHp > currentHp ? normalizedCurrent.currentHp : normalizedIncoming.currentHp,
        parts: mergeBossParts(normalizedCurrent.parts, normalizedIncoming.parts),
    }
}

export function applyBossPartStateDeltas(currentBoss, deltas) {
    if (!currentBoss || typeof currentBoss !== 'object') {
        return currentBoss ?? null
    }
    if (!Array.isArray(deltas) || deltas.length === 0) {
        return normalizeBossState(currentBoss)
    }

    const normalizedBoss = normalizeBossState(currentBoss)
    if (!Array.isArray(normalizedBoss.parts) || normalizedBoss.parts.length === 0) {
        return normalizedBoss
    }

    let nextBossHp = hpBigInt(normalizedBoss.currentHp)
    const nextParts = normalizedBoss.parts.map((part) => {
        const matched = deltas.find((delta) => Number(delta?.x) === Number(part.x) && Number(delta?.y) === Number(part.y))
        if (!matched) {
            return part
        }

        const currentPartHp = hpBigInt(part.currentHp)
        const beforePartHp = hpBigInt(matched.beforeHp)
        const nextPartHp = hpBigInt(matched.afterHp)
        if (currentPartHp > beforePartHp || nextPartHp >= currentPartHp) {
            return part
        }

        nextBossHp -= currentPartHp - nextPartHp
        return {
            ...part,
            currentHp: bigIntToString(nextPartHp),
            alive: nextPartHp > 0n,
        }
    })

    return {
        ...normalizedBoss,
        currentHp: bigIntToString(nextBossHp),
        parts: nextParts,
    }
}
