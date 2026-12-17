import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {describe, expect, it} from 'vitest'

const source = readFileSync(fileURLToPath(new URL('./RuntimeConfigPanel.vue', import.meta.url)), 'utf8')
const dashboard = readFileSync(fileURLToPath(new URL('./AdminDashboardTab.vue', import.meta.url)), 'utf8')

describe('后台运行配置', () => {
    it('只在总览页加载只读参数，并清理定时请求', () => {
        expect(dashboard).toContain('<RuntimeConfigPanel')
        expect(source).toContain("fetch('/api/admin/config/runtime'")
        expect(source).toContain("cache: 'no-store'")
        expect(source).toContain('clearInterval(timer)')
        expect(source).toContain('controller?.abort()')
        expect(source).not.toContain('v-html')
    })

    it('展示有效版本和需重启、失败状态，不展示敏感字段', () => {
        for (const token of ['status.revision', 'status.source', 'status.active.logLevel', 'status.active.debounceMs',
            'windowMs', 'restart_required', 'rejected', 'status.restart', 'status.message']) {
            expect(source).toContain(token)
        }
        expect(source).not.toMatch(/password|jwtSecret|redisPrefix|nicknameWhitelist|apiKey/i)
    })
})
