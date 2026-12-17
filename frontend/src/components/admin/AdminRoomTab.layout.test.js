import {readFileSync} from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

import {describe, expect, it} from 'vitest'

const currentDir = path.dirname(fileURLToPath(import.meta.url))
const source = readFileSync(path.resolve(currentDir, './AdminRoomTab.vue'), 'utf8')

describe('AdminRoomTab 布局', () => {
    it('提供房间显示名编辑表单', () => {
        expect(source).toContain('displayName')
        expect(source).toContain('保存房间名')
        expect(source).toContain('房间 ID')
        expect(source).toContain('未命名时默认显示')
        expect(source).toContain('当前 Boss')
        expect(source).toContain('循环状态')
    })

    it('展示运行状态和战斗阶段，允许重试异常操作', () => {
        expect(source).toContain('room.state')
        expect(source).toContain('room.phase')
        expect(source).toContain('room.memberCount')
        expect(source).toContain('重试启动')
        expect(source).toContain('重试关闭')
        expect(source).toContain("waiting: '等待容量'")
        expect(source).toContain('取消排队')
        expect(source).toContain('room.lastError')
        expect(source).toContain('创建房间')
        expect(source).toContain('关房')
    })

    it('按是否已生成方案展示到账人数和可读的异常原因', () => {
        expect(source).toContain('room.settlement.countsKnown')
        expect(source).toContain('room.settlement.granted')
        expect(source).toContain('room.settlement.qualified')
        expect(source).toContain('failureLabels[room.settlement.failure]')
        expect(source).toContain('待人工核查')
        expect(source).toContain('room.settlement.bossId')
        expect(source).toContain("room.phase !== 'review'")
        expect(source).toContain("['pending', 'retrying'].includes(room.settlement?.state)")
    })
})
