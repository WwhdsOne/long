import {defineConfig} from 'vite'
import vue from '@vitejs/plugin-vue'
import {readFile, writeFile} from 'node:fs/promises'
import {isAbsolute, join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {promisify} from 'node:util'
import {brotliCompress, constants, gzip} from 'node:zlib'

// 以写入磁盘的最终字节为准，避免网关为每次访问重复压缩相同脚本。
const compressAssets = {
    name: 'precompress-assets',
    apply: 'build',
    async writeBundle({dir}, bundle) {
        const scripts = Object.keys(bundle).filter(name => /^assets\/.+\.(js|css)$/.test(name))
        await Promise.all(scripts.map(async name => {
            const path = join(dir, name)
            const data = await readFile(path)
            const br = await promisify(brotliCompress)(data, {params: {[constants.BROTLI_PARAM_QUALITY]: 9}})
            const gz = await promisify(gzip)(data, {level: 9})
            await Promise.all([writeFile(path + '.br', br), writeFile(path + '.gz', gz)])
        }))
    },
}

function resolveDevApiTarget() {
    const explicitTarget = process.env.LONG_DEV_API_TARGET?.trim()
    if (explicitTarget) {
        return explicitTarget
    }

    const host = process.env.LONG_LISTEN_HOST?.trim() || '127.0.0.1'
    const port = process.env.LONG_LISTEN_PORT?.trim() || '2333'
    return `http://${host}:${port}`
}

export const devApiTarget = resolveDevApiTarget()

const battleMethod = '^/battle/([1-9][0-9]*)/realtime\\.Battle/Play$'
const battlePath = new RegExp(battleMethod)
export function battleProxy(root = process.env.LONG_ROOM_ROOT || fileURLToPath(new URL('../.long-rooms', import.meta.url))) {
    return {
        ws: true,
        changeOrigin: false,
        bypass(req, res) {
            // 只有 WebSocket 升级进入房间，不提供套接字目录的 HTTP 访问。
            if (res || !isAbsolute(root) || !battlePath.test(req.url)) return false
        },
        configure(proxy) {
            const ws = proxy.ws.bind(proxy)
            proxy.ws = (req, socket, head) => {
                const match = battlePath.exec(req.url)
                if (!match || !isAbsolute(root)) return socket.destroy()
                delete req.headers.cookie
                delete req.headers.authorization
                // 每次升级传独立 target，避免两个房间并发时覆盖彼此的套接字。
                ws(req, socket, head, {target: {protocol: 'http:', socketPath: join(root, match[1], 'battle.sock')}})
            }
        },
    }
}

// https://vite.dev/config/
export default defineConfig({
    plugins: [vue(), compressAssets],
    build: {
        outDir: '../backend/public',
        emptyOutDir: true,
    },
    server: {
        host: '0.0.0.0',
        port: 5173,
        proxy: {
            [battleMethod]: battleProxy(),
            '/api': {
                target: devApiTarget,
                changeOrigin: true,
                ws: true,
            },
        },
    },
})
