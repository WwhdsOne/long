const roomErrors = {
    ROOM_GENERATION_CONFLICT: '房间状态已变化，请核对后重试。',
    ROOM_COMMAND_CONFLICT: '房间操作编号冲突，请核对房间状态后重试。',
    ROOM_START_FAILED: '房间服务未就绪，请检查状态后重试。',
    BATTLE_LOCKED: '战斗中无法修改当前 Boss 的配置，请在本场结束后重试。',
}

export function adminErrorMessage(payload, fallback) {
    if (payload?.message) return payload.message
    return Object.hasOwn(roomErrors, payload?.error) ? roomErrors[payload.error] : fallback
}

export async function readErrorMessage(response, fallback) {
    try {
        return adminErrorMessage(await response.json(), fallback)
    } catch {
        // 忽略异常，使用兜底文案。
    }
    return fallback
}

export async function fetchWithTimeout(input, init = {}, timeoutMs = 8000) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)

    try {
        return await fetch(input, {
            ...init,
            signal: controller.signal,
        })
    } finally {
        clearTimeout(timer)
    }
}
