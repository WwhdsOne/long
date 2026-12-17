import {readFileSync} from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

import {describe, expect, it} from 'vitest'

const currentDir = path.dirname(fileURLToPath(import.meta.url))
const stateSource = readFileSync(path.resolve(currentDir, './publicPageState.js'), 'utf8')

describe('PublicPage 点击响应链路', () => {
    it('Boss 攻击通过 WebSocket 发送，不再走攻击 POST 接口', () => {
        const clickSegment = stateSource.slice(
            stateSource.indexOf('async function clickButton'),
            stateSource.indexOf('async function submitNickname('),
        )

        expect(clickSegment).toContain('ensureRealtimeTransport().sendClick')
        expect(clickSegment).not.toContain('/api/boss/parts/')
    })

    it('点击成功后不会把断连状态直接改成已连接', () => {
        const clickSegment = stateSource.slice(
            stateSource.indexOf('async function clickButton'),
            stateSource.indexOf('async function submitNickname('),
        )

        expect(clickSegment).not.toContain('liveConnected.value = true')
    })

    it('战斗只主动发送点击，离页不再自动攻击或补领挂机奖励', () => {
        expect(stateSource).not.toMatch(/createAutoClickLoop|startAutoClick|stopAutoClick|autoClickTargetKey/)
        expect(stateSource).not.toMatch(/\/api\/player\/(afk|presence)/)
    })
})
