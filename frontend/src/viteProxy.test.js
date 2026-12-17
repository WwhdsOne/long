import {mkdtemp, mkdir, rm} from 'node:fs/promises'
import {createServer as httpServer} from 'node:http'
import {join} from 'node:path'
import {once} from 'node:events'
import {createServer} from 'vite'
import {describe, expect, it} from 'vitest'

import config, {battleProxy, devApiTarget} from '../vite.config.js'

describe('vite 开发代理', () => {
    it('会为 /api 显式开启 WebSocket 代理，并使用本地后端监听地址', () => {
        expect(devApiTarget).toBe('http://127.0.0.1:2333')
        expect(config.server?.proxy?.['/api']).toEqual({
            target: 'http://127.0.0.1:2333',
            changeOrigin: true,
            ws: true,
        })
    })

    it('只匹配完整战斗方法，不能用查询串携带票据或跨目录', () => {
        const matcher = new RegExp(Object.keys(config.server.proxy).find(key => key.startsWith('^/battle/')))
        expect(matcher.test('/battle/42/realtime.Battle/Play')).toBe(true)
        for (const url of ['/battle/../realtime.Battle/Play', '/battle/2/realtime.Battle/Play?ticket=XX',
            '/battle/0/realtime.Battle/Play', '/battle/1/realtimeXBattle/Play', '/battle/1/realtime.Battle/List']) {
            expect(matcher.test(url)).toBe(false)
        }
    })

    it.skipIf(process.platform === 'win32')('Vite 并发升级转到独立房间套接字，保留原始 Host、Origin 和子协议', async () => {
        const root = await mkdtemp('/tmp/long-vite-')
        const calls = []
        const rooms = []
        let vite
        try {
            for (const id of ['12', '76']) {
                await mkdir(join(root, id))
                const room = httpServer().on('upgrade', (req, socket) => {
                    calls.push({id, url: req.url, headers: req.headers})
                    // 截止到握手转发。gRPC 交换由流测试单独覆盖。
                    socket.end('HTTP/1.1 403 Forbidden\r\nContent-Length: 0\r\n\r\n')
                })
                rooms.push(room)
                room.listen(join(root, id, 'battle.sock'))
                await once(room, 'listening')
            }
            const path = Object.keys(config.server.proxy).find(key => key.startsWith('^/battle/'))
            vite = await createServer({
                root, configFile: false, optimizeDeps: {noDiscovery: true}, logLevel: 'silent',
                server: {hmr: false, watch: null, proxy: {[path]: battleProxy(root)}},
            })
            vite.httpServer.listen(0, '127.0.0.1')
            await once(vite.httpServer, 'listening')
            const host = '127.0.0.1:' + vite.httpServer.address().port
            await Promise.all(['12', '76'].map(id => new Promise(resolve => {
                const socket = new WebSocket('ws://' + host + '/battle/' + id + '/realtime.Battle/Play', {
                    protocols: ['grpc-websockets'],
                    headers: {Origin: 'http://' + host, Cookie: 'session=test', Authorization: 'Bearer test'},
                })
                socket.onerror = resolve
            })))
            expect(calls).toHaveLength(2)
            for (const {id, url, headers} of calls) {
                expect(url).toBe('/battle/' + id + '/realtime.Battle/Play')
                expect(headers).toMatchObject({host, origin: 'http://' + host, 'sec-websocket-protocol': 'grpc-websockets'})
                expect(headers).not.toHaveProperty('cookie')
                expect(headers).not.toHaveProperty('authorization')
            }
        } finally {
            await vite?.close()
            for (const room of rooms) room.close()
            await rm(root, {recursive: true, force: true})
        }
    })
})
