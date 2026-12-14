import {describe, expect, it} from 'vitest'

import {buildOSSObjectKey, buildPublicAssetURL, sanitizeUploadFileName, uploadImageWithPolicy} from './ossUpload'

describe('ossUpload', () => {
    it('上传异常且无法确认图片时保留原始错误', async () => {
        const cause = new Error('网络中断')
        const file = new File(['test'], 'test.png')
        const policy = {host: 'https://example.com', publicBaseUrl: 'https://cdn.example.com'}
        await expect(uploadImageWithPolicy(file, policy, {
            fetchImpl: async () => { throw cause },
            verifyPublicImage: async () => false,
        })).rejects.toMatchObject({cause})
    })

    it('会清洗文件名里的空格和特殊字符，并保留扩展名', () => {
        expect(sanitizeUploadFileName('小小英雄 头像(最终版).webp')).toBe('file.webp')
        expect(sanitizeUploadFileName('spark cat@2x.webp')).toBe('spark-cat-2x.webp')
    })

    it('会基于目录和时间戳拼出 OSS 对象 key', () => {
        expect(buildOSSObjectKey('uploads/heroes/', 'spark cat.webp', 123456)).toBe('uploads/heroes/123456-spark-cat.webp')
        expect(buildOSSObjectKey('uploads/heroes', 'boss.png', 42)).toBe('uploads/heroes/42-boss.png')
    })

    it('会把 publicBaseUrl 和对象 key 组装成最终公开地址', () => {
        expect(buildPublicAssetURL('https://cdn.example.com/', 'uploads/heroes/1-a.webp')).toBe('https://cdn.example.com/uploads/heroes/1-a.webp')
        expect(buildPublicAssetURL('https://cdn.example.com', 'uploads/heroes/1-a.webp')).toBe('https://cdn.example.com/uploads/heroes/1-a.webp')
    })
})
