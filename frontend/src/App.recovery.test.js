import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {describe, expect, it, vi} from 'vitest'

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
const bootstrap = html.match(/<script>([\s\S]*?)<\/script>/)[1]
const original = 'https://game.test/admin/rooms?tab=boss#preview'

// 入口 JS 失效时 Vue 还未启动。直接执行 HTML 中的兜底代码，不依赖浏览器或测试服务器。
function start(href = original, online = true) {
    const window = new EventTarget()
    const document = new EventTarget()
    const app = {hidden: false}
    const link = {hidden: true}
    const location = {href, replace: vi.fn()}
    const history = {state: {page: 2}, replaceState: vi.fn()}
    document.getElementById = () => null
    runInNewContext(bootstrap, {window, document, location, history, navigator: {onLine: online}, URL})
    function body() {
        document.getElementById = id => id === 'app' ? app : link
        document.dispatchEvent(new Event('DOMContentLoaded'))
    }
    return {window, app, link, body, location, history}
}

describe('发布换版时的入口恢复', () => {
    it('旧入口失效只跳转一次，失败不循环刷新，手动重试保留原路由和参数', () => {
        const first = start()
        const error = new Event('error')
        first.window.matches = selector => selector.includes('script[type="module"][src^="/assets/"]')
        first.window.dispatchEvent(error)
        first.window.dispatchEvent(new Event('long:entry-error'))
        expect(first.location.replace).toHaveBeenCalledTimes(1)
        const url = first.location.replace.mock.calls[0][0]
        expect(url).toMatch(/admin\/rooms\?tab=boss&__long_entry_retry=\d+#preview$/)
        const retry = start(url)
        retry.window.dispatchEvent(new Event('long:entry-error'))
        retry.body()
        expect(retry.location.replace).not.toHaveBeenCalled()
        expect(retry.link.hidden).toBe(false)
        expect(retry.app.hidden).toBe(true)
        const manual = new URL(retry.link.href)
        manual.searchParams.delete('__long_entry_retry')
        expect(manual.href).toBe(original)
    })

    it('离线时直接显示人工重试，加载完成后清除标记及错误监听', () => {
        const offline = start(original, false)
        offline.body()
        offline.window.dispatchEvent(new Event('long:entry-error'))
        expect(offline.link.hidden).toBe(false)
        expect(offline.location.replace).not.toHaveBeenCalled()
        const success = start(offline.link.href)
        success.body()
        success.window.dispatchEvent(new Event('long:entry-ready'))
        expect(success.history.replaceState).toHaveBeenCalledWith(success.history.state, '', original)
        success.window.dispatchEvent(new Event('long:entry-error'))
        expect(success.app.hidden).toBe(false)
        expect(success.link.hidden).toBe(true)
        expect(success.location.replace).not.toHaveBeenCalled()
    })

    it('普通运行时错误和无关资源失败不会导致页面重载', () => {
        const load = start()
        load.window.dispatchEvent(new Event('error'))
        load.window.matches = () => false
        load.window.dispatchEvent(new Event('error'))
        expect(load.location.replace).not.toHaveBeenCalled()
    })
})
