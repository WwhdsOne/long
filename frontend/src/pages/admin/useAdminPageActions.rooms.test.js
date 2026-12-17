import {ref} from 'vue'
import {afterEach, describe, expect, it, vi} from 'vitest'
import {createAdminPageActions} from './useAdminPageActions'
import {readErrorMessage} from './request'

const room = {id: '22', displayName: '夏日', generation: '9007199254740993', state: 'open', open: true, memberCount: 3}

function setup() {
    const state = {
        adminRoomSettings: ref([room]),
        errorMessage: ref(''),
        saving: ref(false),
        setSuccess: vi.fn(),
        fetchAdminRoomSettings: vi.fn(),
        fetchWithTimeout: vi.fn(),
        readErrorMessage,
    }
    return {...state, ...createAdminPageActions(state)}
}

afterEach(() => vi.unstubAllGlobals())

describe('后台房间命令', () => {
    it('新建默认关闭，超时后手动重试沿用命令号且禁止重复点击', async () => {
        const admin = setup()
        admin.fetchWithTimeout.mockRejectedValueOnce(new Error('网络异常'))
            .mockResolvedValueOnce(Response.json({...room, state: 'closed', open: false}))
        const first = admin.createRoom(' 夏日 ')
        await admin.createRoom('夏日')
        await first
        expect(admin.fetchWithTimeout).toHaveBeenCalledTimes(1)
        expect(admin.errorMessage.value).toContain('未确认')
        expect(admin.setSuccess).not.toHaveBeenCalled()
        expect(admin.fetchAdminRoomSettings).toHaveBeenCalledOnce()
        expect(await admin.createRoom('夏日')).toBe(true)
        const [url, options] = admin.fetchWithTimeout.mock.calls[0]
        expect(url).toBe('/api/admin/rooms')
        expect(options.method).toBe('POST')
        expect(JSON.parse(options.body)).toEqual({displayName: '夏日', commandId: expect.stringMatching(/^[\da-f-]{32,36}$/i)})
        expect(options.body).toBe(admin.fetchWithTimeout.mock.calls[1][1].body)
        expect(admin.setSuccess).toHaveBeenCalledOnce()
        expect(admin.saving.value).toBe(false)
    })

    it('关闭前确认清退人数，只有确认后才按所见版本提交', async () => {
        const confirm = vi.fn().mockReturnValueOnce(false).mockReturnValueOnce(true)
        vi.stubGlobal('window', {confirm})
        const admin = setup()
        admin.fetchWithTimeout.mockResolvedValue(Response.json({...room, state: 'draining', open: false}))
        await admin.setRoomOpen(room, false)
        expect(confirm.mock.calls[0][0]).toContain('3 名')
        expect(admin.fetchWithTimeout).not.toHaveBeenCalled()
        await admin.setRoomOpen(room, false)
        const [url, options] = admin.fetchWithTimeout.mock.calls[0]
        expect(url).toBe('/api/admin/rooms/22/desired-state')
        expect(options.method).toBe('PUT')
        expect(JSON.parse(options.body)).toEqual({open: false, expectedGeneration: room.generation, commandId: expect.any(String)})
        expect(admin.setSuccess.mock.calls[0][0]).toContain('清退')
    })

    it('提示等待容量，取消排队沿用当前代次，不误报玩家被清退', async () => {
        const confirm = vi.fn().mockReturnValue(true)
        vi.stubGlobal('window', {confirm})
        const admin = setup()
        const waiting = {...room, memberCount: 0, state: 'waiting'}
        admin.fetchWithTimeout.mockResolvedValueOnce(Response.json(waiting))
            .mockResolvedValueOnce(Response.json({...waiting, state: 'closed', open: false}))
        expect(await admin.setRoomOpen({...room, state: 'closed', open: false}, true)).toBe(true)
        expect(admin.setSuccess.mock.calls[0][0]).toContain('等待容量')
        expect(await admin.setRoomOpen(waiting, false)).toBe(true)
        expect(confirm.mock.calls[0][0]).toContain('取消')
        expect(confirm.mock.calls[0][0]).not.toContain('清退')
        expect(JSON.parse(admin.fetchWithTimeout.mock.calls[1][1].body)).toMatchObject({open: false, expectedGeneration: waiting.generation})
    })

    it('旧版本和启动失败后重新拉取列表，不假设房间已开放', async () => {
        const admin = setup()
        for (const code of ['ROOM_GENERATION_CONFLICT', 'ROOM_COMMAND_CONFLICT', 'ROOM_START_FAILED']) {
            admin.fetchWithTimeout.mockResolvedValueOnce(Response.json({message: '请检查房间', code}, {status: 409}))
            await admin.setRoomOpen({...room, state: 'closed', open: false}, true)
            expect(admin.errorMessage.value).toContain('请检查房间')
        }
        expect(admin.fetchAdminRoomSettings).toHaveBeenCalledTimes(3)
        expect(admin.setSuccess).not.toHaveBeenCalled()
    })

    it('明确启动失败后使用新的命令号恢复服务', async () => {
        const admin = setup()
        admin.fetchWithTimeout.mockResolvedValueOnce(Response.json({error: 'ROOM_START_FAILED'}, {status: 503}))
            .mockResolvedValueOnce(Response.json(room))
        await admin.setRoomOpen(room, true)
        expect(admin.errorMessage.value).toContain('未就绪')
        await admin.setRoomOpen(room, true)
        expect(admin.fetchWithTimeout.mock.calls[0][1].body).not.toEqual(admin.fetchWithTimeout.mock.calls[1][1].body)
    })
})
