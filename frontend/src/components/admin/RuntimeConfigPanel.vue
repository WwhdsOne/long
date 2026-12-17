<script setup>
import {computed, onMounted, onUnmounted, ref} from 'vue'

const status = ref(null)
const loading = ref(false)
const error = ref('')
const labels = {active: '已生效', restart_required: '待重启', rejected: '更新失败'}
const rules = computed(() => (status.value?.active?.rules || [])
    .map(({windowMs, limit}) => {
      const duration = windowMs % 60000 === 0 ? `${windowMs / 60000} 分钟`
          : windowMs % 1000 === 0 ? `${windowMs / 1000} 秒` : `${windowMs} 毫秒`
      return `${duration} 内 ${limit} 次`
    }).join(' · '))

let timer
let controller

async function refresh() {
  if (loading.value) return
  loading.value = true
  controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 8000)
  try {
    const response = await fetch('/api/admin/config/runtime', {cache: 'no-store', signal: controller.signal})
    if (!response.ok) {
      if (response.status === 401) status.value = null
      error.value = response.status === 401 ? '登录已失效，请重新登录。' : '暂时无法读取配置状态。'
      return
    }
    status.value = await response.json()
    error.value = ''
  } catch {
    error.value = '读取配置状态失败，请稍后刷新。'
  } finally {
    loading.value = false
    clearTimeout(timeout)
  }
}

onMounted(() => {
  refresh()
  timer = setInterval(() => {
    if (!document.hidden) refresh()
  }, 15000)
})
onUnmounted(() => {
  clearInterval(timer)
  controller?.abort()
})
</script>

<template>
  <section class="social-card runtime-config">
    <div class="social-card__head">
      <p class="vote-stage__eyebrow">运行配置</p>
      <button class="nickname-form__ghost" type="button" :disabled="loading" @click="refresh">
        {{ loading ? '正在刷新' : '刷新状态' }}
      </button>
    </div>
    <p v-if="error" class="feedback feedback--error" role="status">{{ error }}</p>
    <template v-if="status">
      <div class="runtime-config__status" aria-live="polite">
        <strong :class="{'feedback--error': status.state === 'rejected'}">{{ labels[status.state] }}</strong>
        <span>{{ status.source === 'file' ? '本地 YAML' : 'Consul' }}</span>
        <span>进程内版本 {{ status.revision }}</span>
        <span>{{ new Date(status.updatedAt).toLocaleString('zh-CN', {hour12: false}) }}</span>
      </div>
      <p v-if="status.state === 'restart_required'" class="social-card__copy">
        {{ status.restart.join('、') }} 需要重启，整份新配置尚未生效。
      </p>
      <p v-else-if="status.state === 'rejected'" class="social-card__copy">{{ status.message }}，沿用上次有效配置。</p>
      <dl class="runtime-config__values">
        <div><dt>当前日志等级</dt><dd>{{ status.active.logLevel }}</dd></div>
        <div><dt>广播间隔</dt><dd>{{ status.active.debounceMs }} 毫秒</dd></div>
        <div><dt>点击限流</dt><dd>{{ rules }}</dd></div>
      </dl>
    </template>
  </section>
</template>

<style scoped>
.runtime-config__status,
.runtime-config__values {
  display: flex;
  flex-wrap: wrap;
  gap: .65rem 1.5rem;
  align-items: baseline;
  margin: .85rem 0 0;
}

.runtime-config__status span,
.runtime-config__values dt {
  font-size: .85rem;
  opacity: .74;
}

.runtime-config__values dd {
  margin: .25rem 0 0;
  font-variant-numeric: tabular-nums;
}
</style>
