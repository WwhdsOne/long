import {execFileSync} from 'node:child_process'
import {mkdtempSync, readFileSync, rmSync} from 'node:fs'
import {createRequire} from 'node:module'
import {tmpdir} from 'node:os'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {brotliDecompressSync, gunzipSync, gzipSync} from 'node:zlib'
import {expect, it, onTestFinished} from 'vitest'

// 独立生产构建避免继承 Vitest 的 Vue 编译器缓存，不覆盖后端嵌入的静态产物。
it('大厅保留同步入口，非首页功能的脚本和样式按需下载', () => {
    const out = mkdtempSync(join(tmpdir(), 'long-entry-'))
    onTestFinished(() => rmSync(out, {recursive: true, force: true}))
    const vite = dirname(createRequire(import.meta.url).resolve('vite/package.json'))
    execFileSync(process.execPath, [join(vite, 'bin/vite.js'), 'build', '--manifest', '--outDir', out, '--logLevel', 'error'], {
        cwd: fileURLToPath(new URL('../', import.meta.url)),
        env: {...process.env, NODE_ENV: 'production'},
        timeout: 25_000,
    })
    const read = name => readFileSync(join(out, name), 'utf8')
    const manifest = JSON.parse(read('.vite/manifest.json'))
    const html = read('index.html')
    const initial = new Set()
    function visit(key) {
        const chunk = manifest[key]
        if (initial.has(chunk.file)) return
        initial.add(chunk.file)
        for (const file of chunk.css ?? []) initial.add(file)
        for (const dependency of chunk.imports ?? []) visit(dependency)
    }
    visit('index.html')
    // 递归计入静态依赖和公共分包，按 HTTP 文件分别压缩后求和。
    const sizes = [...initial].map(name => {
        const data = read(name)
        // 浏览器会把外部 @import 的网络错误报在入口样式上，导致换版保护误判。
        if (name.endsWith('.css')) expect(data).not.toMatch(/@import\s*(?:url\()?['"]?https?:/i)
        return {name, bytes: Buffer.byteLength(data), gzip: gzipSync(data).length}
    })
    const sum = (list, field) => list.reduce((total, item) => total + item[field], 0)
    for (const suffix of ['.js', '.css', '']) {
        const group = sizes.filter(file => file.name.endsWith(suffix))
        expect(group.length).toBeGreaterThan(0)
        if (suffix === '.js') expect(sum(group, 'bytes')).toBeLessThan(500_000)
        console.info('玩家首页', suffix || '合计', group.length, '个文件', sum(group, 'bytes'), '字节，gzip', sum(group, 'gzip'), '字节')
    }
    for (const {file} of Object.values(manifest)) {
        if (file.endsWith('.js')) expect(Buffer.byteLength(read(file)), file).toBeLessThan(500_000)
    }
    const assets = new Set(Object.values(manifest).flatMap(chunk => [chunk.file, ...(chunk.css ?? [])]))
    for (const file of assets) {
        if (!/\.(js|css)$/.test(file)) continue
        const raw = readFileSync(join(out, file))
        expect(gunzipSync(readFileSync(join(out, file + '.gz'))).equals(raw), file).toBe(true)
        expect(brotliDecompressSync(readFileSync(join(out, file + '.br'))).equals(raw), file).toBe(true)
    }
    const home = [...initial].map(read).join('\n')
    const battle = manifest['src/utils/battleGrpc.js']
    expect(battle.isDynamicEntry).toBe(true)
    expect(initial.has(battle.file)).toBe(false)
    expect(home).not.toContain('grpc-websockets')
    expect(read(battle.file)).toContain('grpc-websockets')
    expect(home).toContain('battle-page-hud__title-part')
    expect(home).toContain('.nickname-form__submit--ghost')
    for (const [page, marker, rootClass] of [
        ['AdminPage', '.admin-grid', 'admin-shell'],
        ['BattleFxGalleryPage', '.bfxg__gallery', 'battle-fx-gallery-page'],
        ['TalentBuffDemoPage', '.talent-buff-demo', 'talent-buff-demo-page'],
        ['ArmoryPage', '.armory-backpack-grid', 'armory-backpack-grid'],
        ['MessagesPage', '.player-hud__message-form', 'messages-page__grid'],
        ['ShopPage', '.shop-cursor-grid', 'shop-cursor-grid'],
        ['TaskPage', '.task-card__grid', 'task-card__grid'],
        ['TalentsPage', '.talent-page', 'talent-page'],
        ['PixelEffectCanvas', '.pixel-canvas', 'pixel-canvas'],
    ]) {
        const key = (page === 'PixelEffectCanvas' ? 'src/components/' : 'src/pages/') + page + '.vue'
        const chunk = manifest[key]
        expect(chunk?.isDynamicEntry, key).toBe(true)
        expect(initial.has(chunk.file)).toBe(false)
        expect(read(chunk.file)).toContain(rootClass)
        expect(html).not.toContain(chunk.file)
        expect(home).not.toContain(rootClass)
        expect(home).not.toContain(marker)
        expect(chunk.css?.some(name => !initial.has(name) && !html.includes(name) && read(name).includes(marker))).toBe(true)
    }
}, 30_000)
