import {readFileSync} from 'node:fs'
import {compile, createRenderer, ssrContextKey} from 'vue'
import {compileScript, parse} from 'vue/compiler-sfc'
import {afterEach, expect, it, vi} from 'vitest'
import App from './App.vue'

const loaded = vi.hoisted(() => [])
vi.mock('./pages/PublicPage.vue', () => ({default: {render: () => '玩家'}}))
vi.mock('./pages/AdminPage.vue', () => {
    loaded.push('后台')
    return {default: {render: () => '后台'}}
})
vi.mock('./pages/BattleFxGalleryPage.vue', () => {
    loaded.push('特效')
    return {default: {render: () => '特效'}}
})
vi.mock('./pages/TalentBuffDemoPage.vue', () => {
    loaded.push('天赋')
    throw new Error('模拟发布后旧资源失效')
})

// Node 下 Vite 默认提供服务端模板，用同一份源码编译客户端模板执行真实入口分支。
const source = readFileSync(new URL('./App.vue', import.meta.url), 'utf8')
const {descriptor} = parse(source)
App.render = compile(descriptor.template.content, {
    prefixIdentifiers: true,
    bindingMetadata: compileScript(descriptor, {id: 'app'}).bindings,
})
const renderer = createRenderer({
    patchProp() {},
    createElement: () => ({}),
    createText: text => ({text}),
    insert: (node, parent) => { parent.child = node },
    remove() {},
    parentNode: () => root,
    nextSibling: () => null,
    setElementText: (node, text) => { node.text = text },
})
let root
let app
function mount(pathname) {
    const events = []
    vi.stubGlobal('window', {location: {pathname}, dispatchEvent: event => events.push(event.type)})
    root = {}
    app = renderer.createApp(App)
    app.provide(ssrContextKey, {})
    app.mount(root)
    return events
}
afterEach(() => {
    app?.unmount()
    vi.unstubAllGlobals()
})

it('玩家首页同步挂载且不访问其他页面模块', () => {
    const before = loaded.length
    const events = mount('/')
    expect(root.child.text).toBe('玩家')
    expect(events).toEqual(['long:entry-ready'])
    expect(loaded.slice(before)).toEqual([])
})

it.each([['/admin/rooms', '后台'], ['/internal/battle-fx-gallery', '特效']])('只加载匹配 %s 的模块', async (path, page) => {
    const before = loaded.length
    const events = mount(path)
    expect(root.child.text).toContain('正在加载')
    await vi.dynamicImportSettled()
    expect(loaded.slice(before)).toEqual([page])
    expect(root.child.text).toBe(page)
    expect(events).toEqual(['long:entry-ready'])
})

it('隐藏页的动态模块失败会通知入口恢复，不会误挂载玩家页面', async () => {
    const events = mount('/__talent-buff-demo')
    await vi.dynamicImportSettled()
    expect(root.child.text).not.toBe('玩家')
    expect(events).toEqual(['long:entry-error'])
})
