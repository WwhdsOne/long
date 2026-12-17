import {defineConfig} from 'vite'
import vue from '@vitejs/plugin-vue'
import {readFile, writeFile} from 'node:fs/promises'
import {join} from 'node:path'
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
            '/api': {
                target: devApiTarget,
                changeOrigin: true,
                ws: true,
            },
        },
    },
})
