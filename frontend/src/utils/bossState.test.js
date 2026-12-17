import {describe, expect, it} from 'vitest'

import {applyBossDeltaMessage, applyBossPartStateDeltas, buildBossStateFromSnapshot, mergeBossState} from './bossState'

describe('mergeBossState', () => {
    it('同一只活动 Boss 收到更高血量的旧消息时，不会把血量回退', () => {
        const current = {
            id: 'boss-1',
            status: 'active',
            currentHp: 80,
            maxHp: 100,
        }
        const incoming = {
            id: 'boss-1',
            status: 'active',
            currentHp: 90,
            maxHp: 100,
        }

        expect(mergeBossState(current, incoming)).toEqual({
            ...current,
            currentHp: '80',
            maxHp: '100',
            parts: [],
        })
    })

    it('同一只活动 Boss 总血量回退保护生效时，仍会接收部位血量向下变化', () => {
        const current = {
            id: 'boss-1',
            status: 'active',
            currentHp: 80,
            maxHp: 100,
            parts: [
                {x: 0, y: 0, currentHp: 40, maxHp: 50, armor: 3, alive: true, type: 'soft'},
                {x: 1, y: 0, currentHp: 20, maxHp: 50, armor: 8, alive: true, type: 'heavy'},
            ],
        }
        const incoming = {
            id: 'boss-1',
            status: 'active',
            currentHp: 90,
            maxHp: 100,
            parts: [
                {x: 0, y: 0, currentHp: 40, maxHp: 50, armor: 3, alive: true, type: 'soft'},
                {x: 1, y: 0, currentHp: 10, maxHp: 50, armor: 8, alive: true, type: 'heavy'},
            ],
        }

        expect(mergeBossState(current, incoming)).toEqual({
            id: 'boss-1',
            status: 'active',
            currentHp: '80',
            maxHp: '100',
            parts: [
                {x: 0, y: 0, currentHp: '40', maxHp: '50', armor: '3', alive: true, type: 'soft'},
                {x: 1, y: 0, currentHp: '10', maxHp: '50', armor: '8', alive: true, type: 'heavy'},
            ],
        })
    })

    it('同一只活动 Boss 收到更低血量的新消息时，会继续向下更新', () => {
        const current = {
            id: 'boss-1',
            status: 'active',
            currentHp: 80,
            maxHp: 100,
        }
        const incoming = {
            id: 'boss-1',
            status: 'active',
            currentHp: 70,
            maxHp: 100,
        }

        expect(mergeBossState(current, incoming)).toEqual({
            ...incoming,
            currentHp: '70',
            maxHp: '100',
            parts: [],
        })
    })

    it('同一只活动 Boss 的后续增量没带 parts 时，保留现有部位数据', () => {
        const current = {
            id: 'boss-1',
            status: 'active',
            currentHp: 80,
            maxHp: 100,
            parts: [
                {x: 0, y: 0, currentHp: 40, maxHp: 50, armor: 3, alive: true, type: 'soft'},
                {x: 1, y: 0, currentHp: 20, maxHp: 50, armor: 8, alive: true, type: 'heavy'},
            ],
        }
        const incoming = {
            id: 'boss-1',
            status: 'active',
            currentHp: 60,
            maxHp: 100,
        }

        expect(mergeBossState(current, incoming)).toEqual({
            ...incoming,
            currentHp: '60',
            maxHp: '100',
            parts: [
                {x: 0, y: 0, currentHp: '40', maxHp: '50', armor: '3', alive: true, type: 'soft'},
                {x: 1, y: 0, currentHp: '20', maxHp: '50', armor: '8', alive: true, type: 'heavy'},
            ],
        })
    })

    it('同一只活动 Boss 的后续增量只带部分 parts 时，按坐标合并并保留未更新部位', () => {
        const current = {
            id: 'boss-1',
            status: 'active',
            currentHp: 80,
            maxHp: 100,
            parts: [
                {x: 0, y: 0, currentHp: 40, maxHp: 50, armor: 3, alive: true, type: 'soft'},
                {x: 1, y: 0, currentHp: 20, maxHp: 50, armor: 8, alive: true, type: 'heavy'},
            ],
        }
        const incoming = {
            id: 'boss-1',
            status: 'active',
            currentHp: 60,
            maxHp: 100,
            parts: [
                {x: 1, y: 0, currentHp: 10, maxHp: 50, armor: 6, alive: true, type: 'heavy'},
            ],
        }

        expect(mergeBossState(current, incoming)).toEqual({
            ...incoming,
            currentHp: '60',
            maxHp: '100',
            parts: [
                {x: 0, y: 0, currentHp: '40', maxHp: '50', armor: '3', alive: true, type: 'soft'},
                {x: 1, y: 0, currentHp: '10', maxHp: '50', armor: '6', alive: true, type: 'heavy'},
            ],
        })
    })

    it('切换到下一只 Boss 时，即使血量更高也要接受', () => {
        const current = {
            id: 'boss-1',
            status: 'active',
            currentHp: 1,
            maxHp: 100,
        }
        const incoming = {
            id: 'boss-2',
            status: 'active',
            currentHp: 500,
            maxHp: 500,
        }

        expect(mergeBossState(current, incoming)).toEqual({
            ...incoming,
            currentHp: '500',
            maxHp: '500',
            parts: [],
        })
    })

    it('大整数血量用字符串比较时，也不会把旧消息回退覆盖成更高血量', () => {
        const current = {
            id: 'boss-1',
            status: 'active',
            currentHp: '9223372036854775799',
            maxHp: '9223372036854775800',
        }
        const incoming = {
            id: 'boss-1',
            status: 'active',
            currentHp: '9223372036854775800',
            maxHp: '9223372036854775800',
        }

        expect(mergeBossState(current, incoming)).toEqual({
            ...current,
            parts: [],
        })
    })
})

describe('applyBossPartStateDeltas', () => {
    it('同格连击依次合并，重复回执原样返回，其他格子保持引用', () => {
        const boss = {
            id: 'a', status: 'active', currentHp: '9007199254740998',
            parts: [{x: 2, y: 3, currentHp: '5', alive: true}, {x: 0, y: 0, currentHp: '9007199254740993', alive: true}],
        }
        const layout = {parts: boss.parts}
        const deltas = [
            {x: 0, y: 0, beforeHp: '9007199254740993', afterHp: 12},
            {x: 0, y: 0, beforeHp: 12, afterHp: 0},
        ]
        const updated = applyBossPartStateDeltas(boss, deltas, layout)
        expect(updated.parts[1]).toMatchObject({currentHp: '0', alive: false})
        expect(updated.currentHp).toBe('5')
        expect(updated.parts[0]).toBe(boss.parts[0])
        expect(boss.parts[1].currentHp).toBe('9007199254740993')
        expect(applyBossPartStateDeltas(updated, deltas, layout)).toBe(updated)
    })

    it('click_ack 的部位增量会同步部位血量和 Boss 总血量', () => {
        const current = {
            id: 'boss-1',
            status: 'active',
            currentHp: 80,
            maxHp: 100,
            parts: [
                {x: 0, y: 0, currentHp: 40, maxHp: 50, armor: 3, alive: true, type: 'soft'},
                {x: 1, y: 0, currentHp: 40, maxHp: 50, armor: 8, alive: true, type: 'heavy'},
            ],
        }

        expect(applyBossPartStateDeltas(current, [
            {x: 1, y: 0, beforeHp: 40, afterHp: 31, damage: 9, partType: 'heavy'},
        ])).toEqual({
            id: 'boss-1',
            status: 'active',
            currentHp: '71',
            maxHp: '100',
            parts: [
                {x: 0, y: 0, currentHp: '40', maxHp: '50', armor: '3', alive: true, type: 'soft'},
                {x: 1, y: 0, currentHp: '31', maxHp: '50', armor: '8', alive: true, type: 'heavy'},
            ],
        })
    })

    it('过时的部位增量不会把血量回抬', () => {
        const current = {
            id: 'boss-1',
            status: 'active',
            currentHp: 71,
            maxHp: 100,
            parts: [
                {x: 0, y: 0, currentHp: 40, maxHp: 50, armor: 3, alive: true, type: 'soft'},
                {x: 1, y: 0, currentHp: 31, maxHp: 50, armor: 8, alive: true, type: 'heavy'},
            ],
        }

        expect(applyBossPartStateDeltas(current, [
            {x: 1, y: 0, beforeHp: 40, afterHp: 35, damage: 5, partType: 'heavy'},
        ])).toEqual({
            id: 'boss-1',
            status: 'active',
            currentHp: '71',
            maxHp: '100',
            parts: [
                {x: 0, y: 0, currentHp: '40', maxHp: '50', armor: '3', alive: true, type: 'soft'},
                {x: 1, y: 0, currentHp: '31', maxHp: '50', armor: '8', alive: true, type: 'heavy'},
            ],
        })
    })

    it('旧 Boss 的击杀增量晚到时，不会把新 Boss 同坐标部位错误打成残血或死亡', () => {
        const current = {
            id: 'boss-2',
            status: 'active',
            currentHp: 200,
            maxHp: 200,
            parts: [
                {x: 0, y: 0, currentHp: 100, maxHp: 100, armor: 0, alive: true, type: 'soft'},
                {x: 1, y: 0, currentHp: 100, maxHp: 100, armor: 0, alive: true, type: 'heavy'},
            ],
        }

        expect(applyBossPartStateDeltas(current, [
            {x: 1, y: 0, beforeHp: 8, afterHp: 0, damage: 8, partType: 'heavy'},
        ])).toEqual({
            id: 'boss-2',
            status: 'active',
            currentHp: '200',
            maxHp: '200',
            parts: [
                {x: 0, y: 0, currentHp: '100', maxHp: '100', armor: '0', alive: true, type: 'soft'},
                {x: 1, y: 0, currentHp: '100', maxHp: '100', armor: '0', alive: true, type: 'heavy'},
            ],
        })
    })
})

describe('Boss Delta 状态机', () => {
    function initialState() {
        const bossStatic = {
            roomId: '1', maxHp: '9007199254740999',
            parts: [{x: 4, y: 4, maxHp: '6'}, {x: 0, y: 0, maxHp: '9007199254740993'}],
        }
        const boss = buildBossStateFromSnapshot({
            bossId: 'a', bossStatic, bossRuntime: {status: 'active', currentHp: bossStatic.maxHp},
        })
        return {bossStaticById: {a: bossStatic}, bossVersion: '9007199254740992', boss}
    }

    it('跨安全整数边界按版本逐个接收，只复制有变化的格子且不修改旧状态', () => {
        const current = initialState()
        const frame = {
            roomId: '1', bossId: 'a', bossVersion: '9007199254740993',
            bossRuntime: {status: 'active', currentHp: '9007199254740998', parts: [
                {x: 0, y: 0, currentHp: '9007199254740992', alive: true},
            ]},
        }
        const next = applyBossDeltaMessage(current, frame)
        expect(next.shouldSync).toBe(false)
        expect(next.bossVersion).toBe(frame.bossVersion)
        expect(next.boss.currentHp).toBe(frame.bossRuntime.currentHp)
        expect(next.boss.parts[0]).toBe(current.boss.parts[0])
        expect(next.boss.parts[1].currentHp).toBe('9007199254740992')
        expect(current.boss.parts[1].currentHp).toBe('9007199254740993')
        expect(applyBossDeltaMessage(next, frame).boss).toBe(next.boss)
        expect(applyBossDeltaMessage(current, {...frame, bossVersion: '9007199254740994'}).shouldSync).toBe(true)
        expect(applyBossDeltaMessage(current, {...frame, roomId: '2'}).boss).toBe(current.boss)
    })

    it('0 版本可建立基准，击杀状态与零血量覆盖活动状态', () => {
        const current = {...initialState(), bossVersion: 0}
        const next = applyBossDeltaMessage(current, {
            roomId: '1', bossId: 'a', bossVersion: 1,
            bossRuntime: {status: 'defeated', currentHp: 0, defeatedAt: 123, parts: [
                {x: 4, y: 4, currentHp: 0, alive: false},
                {x: 0, y: 0, currentHp: 0, alive: false},
            ]},
        })
        expect(next.boss).toMatchObject({status: 'defeated', currentHp: '0', defeatedAt: 123})
        expect(next.boss.parts.every((part) => !part.alive && part.currentHp === '0')).toBe(true)
    })

    it('V2 补丁核对基准后允许合并跳号，错误代次、错误位置和不完整全量不能覆盖现有状态', () => {
        const current = {...initialState(), bossVersion: 2, epoch: 3}
        const frame = {
            roomId: '1', bossId: 'a', bossVersion: 8, baseVersion: 2, full: false, epoch: 3,
            bossRuntime: {status: 'active', currentHp: '9007199254740993', parts: [
                {x: 4, y: 4, currentHp: 0, alive: false},
            ]},
        }
        const next = applyBossDeltaMessage(current, frame)
        expect(next.bossVersion).toBe(8)
        expect(next.boss.parts[0].alive).toBe(false)
        expect(applyBossDeltaMessage(current, {...frame, epoch: 2}).boss).toBe(current.boss)
        for (const override of [
            {baseVersion: 3}, {epoch: 4}, {full: true},
            {bossRuntime: {...frame.bossRuntime, parts: [{x: 3, y: 4, currentHp: 0, alive: false}]}},
        ]) {
            expect(applyBossDeltaMessage(current, {...frame, ...override})).toMatchObject({
                shouldSync: true, bossVersion: 2, boss: current.boss,
            })
        }
        const replaced = applyBossDeltaMessage(next, {
            ...frame, bossVersion: 1, full: true, epoch: 4,
            bossRuntime: {status: 'active', currentHp: current.boss.currentHp, parts: current.boss.parts},
        })
        expect(replaced.shouldSync).toBe(false)
        expect(replaced.epoch).toBe(4)
        expect(replaced.boss.parts[0].alive).toBe(true)
        expect(replaced.bossVersion).toBe(1)
    })

    it('snapshot 会把静态态与运行态合并成完整 Boss 基线', () => {
        expect(buildBossStateFromSnapshot({
            bossId: 'boss-1',
            bossStatic: {
                name: '木桩王',
                maxHp: 100,
                parts: [
                    {x: 0, y: 0, type: 'soft', displayName: '头部', maxHp: 50, armor: 3, damageAffinity: 'normal'},
                    {x: 1, y: 0, type: 'arcane', displayName: '甲壳', maxHp: 50, armor: 8, damageAffinity: 'magic_only'},
                ],
            },
            bossRuntime: {
                status: 'active',
                currentHp: 91,
                parts: [
                    {x: 0, y: 0, currentHp: 41, alive: true},
                    {x: 1, y: 0, currentHp: 50, alive: true},
                ],
            },
        })).toMatchObject({
            id: 'boss-1',
            name: '木桩王',
            status: 'active',
            maxHp: '100',
            currentHp: '91',
            parts: [
                {x: 0, y: 0, type: 'soft', displayName: '头部', maxHp: '50', currentHp: '41', armor: '3', alive: true, damageAffinity: 'normal'},
                {x: 1, y: 0, type: 'arcane', displayName: '甲壳', maxHp: '50', currentHp: '50', armor: '8', alive: true, damageAffinity: 'magic_only'},
            ],
        })
    })

    it('版本连续时会合并 boss delta 并推进版本号', () => {
        const current = {
            bossStaticById: {
                'boss-1': {
                    name: '木桩王',
                    maxHp: 100,
                    parts: [
                        {x: 0, y: 0, type: 'soft', displayName: '头部', maxHp: 50, armor: 3},
                        {x: 1, y: 0, type: 'heavy', displayName: '甲壳', maxHp: 50, armor: 8},
                    ],
                },
            },
            bossVersion: 5,
            boss: {
                id: 'boss-1',
                name: '木桩王',
                status: 'active',
                maxHp: 100,
                currentHp: 91,
                parts: [
                    {x: 0, y: 0, type: 'soft', displayName: '头部', maxHp: 50, currentHp: 41, armor: 3, alive: true},
                    {x: 1, y: 0, type: 'heavy', displayName: '甲壳', maxHp: 50, currentHp: 50, armor: 8, alive: true},
                ],
            },
        }

        expect(applyBossDeltaMessage(current, {
            bossId: 'boss-1',
            bossVersion: 6,
            bossRuntime: {
                status: 'active',
                currentHp: 80,
                parts: [
                    {x: 1, y: 0, currentHp: 39, alive: true},
                ],
            },
        })).toMatchObject({
            bossStaticById: current.bossStaticById,
            bossVersion: 6,
            boss: {
                id: 'boss-1',
                name: '木桩王',
                status: 'active',
                maxHp: '100',
                currentHp: '80',
                parts: [
                    {x: 0, y: 0, type: 'soft', displayName: '头部', maxHp: '50', currentHp: '41', armor: '3', alive: true},
                    {x: 1, y: 0, type: 'heavy', displayName: '甲壳', maxHp: '50', currentHp: '39', armor: '8', alive: true},
                ],
            },
            shouldSync: false,
        })
    })

    it('版本跳号时会要求重同步而不是盲目 merge', () => {
        const current = {
            bossStaticById: {
                'boss-1': {
                    name: '木桩王',
                    maxHp: 100,
                    parts: [{x: 0, y: 0, type: 'soft', displayName: '头部', maxHp: 100, armor: 3}],
                },
            },
            bossVersion: 6,
            boss: {
                id: 'boss-1',
                name: '木桩王',
                status: 'active',
                maxHp: 100,
                currentHp: 80,
                parts: [{x: 0, y: 0, type: 'soft', displayName: '头部', maxHp: 100, currentHp: 80, armor: 3, alive: true}],
            },
        }

        expect(applyBossDeltaMessage(current, {
            bossId: 'boss-1',
            bossVersion: 8,
            bossRuntime: {
                status: 'active',
                currentHp: 70,
                parts: [{x: 0, y: 0, currentHp: 70, alive: true}],
            },
        })).toMatchObject({
            bossStaticById: current.bossStaticById,
            bossVersion: 6,
            boss: {
                id: 'boss-1',
                name: '木桩王',
                status: 'active',
                maxHp: '100',
                currentHp: '80',
                parts: [{x: 0, y: 0, type: 'soft', displayName: '头部', maxHp: '100', currentHp: '80', armor: '3', alive: true}],
            },
            shouldSync: true,
        })
    })
})
