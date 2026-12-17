import {createSSRApp, ref} from 'vue'
import {renderToString} from 'vue/server-renderer'
import {describe, expect, it, vi} from 'vitest'
import PublicPage from './PublicPage.vue'

const hits = vi.hoisted(() => [])
vi.mock('./publicPageState', () => ({
    usePublicPageState: () => ({
        currentPublicPage: ref(page),
        isLoggedIn: ref(false),
        combatStats: ref({}),
        registerPublicPageLifecycle() {},
        publicPages: [],
    }),
}))
vi.mock('./BattlePage.vue', () => ({default: {render: () => '当前大厅'}}))
vi.mock('./MessagesPage.vue', () => {
    hits.push('messages')
    return {__esModule: true, default: {render: () => '消息内容'}}
})
vi.mock('./ArmoryPage.vue', () => {
    hits.push('armory')
    return {__esModule: true, default: {props: ['focusSection'], render() { return '装备分区 ' + this.focusSection }}}
})
vi.mock('./ShopPage.vue', () => {
    hits.push('shop')
    return {__esModule: true, default: {render: () => '商店内容'}}
})
vi.mock('./TalentsPage.vue', () => {
    hits.push('talents')
    return {__esModule: true, default: {render: () => '天赋内容'}}
})
vi.mock('./TaskPage.vue', () => {
    hits.push('tasks')
    throw new Error('模拟旧任务页分包失效')
})

let page
async function render(value, onError) {
    page = value
    const app = createSSRApp(PublicPage)
    if (onError) app.config.errorHandler = onError
    return renderToString(app)
}

describe('玩家页面首次挂载', () => {
    it('大厅不触发其他分区，首次进装备页透传定位，其他分区复用同一模块', async () => {
        const before = hits.length
        expect(await render('battle')).toContain('当前大厅')
        expect(hits.length).toBe(before)
        for (const section of ['inventory', 'stats', 'loadout', 'resources']) {
            const content = await render(section)
            expect(content).toContain('装备分区 ' + section)
            expect(content).not.toContain('wechat-group')
            expect(content).not.toContain('微信群二维码')
        }
        expect(hits.slice(before)).toEqual(['armory'])
    })

    it.each([['shop', '商店内容'], ['talents', '天赋内容'], ['messages', '消息内容']])('访问 %s 时只加载对应组件', async (id, label) => {
        const before = hits.length
        expect(await render(id)).toContain(label)
        expect(hits.slice(before)).toEqual([id])
    })

    it('任务分包失效时保留导航并提供手动刷新，玩家仍可返回大厅', async () => {
        const error = vi.fn()
        const content = await render('tasks', error)
        expect(error).toHaveBeenCalledOnce()
        expect(content).toContain('前台导航')
        expect(content).toContain('刷新页面')
        expect(await render('battle')).toContain('当前大厅')
    })
})
