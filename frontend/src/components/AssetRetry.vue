<script setup>
defineOptions({inheritAttrs: false})
defineProps({label: {type: String, default: '页面'}})

// 玩家可能仍在战斗或填写表单，切页失败后只提供主动刷新，不自动中断当前会话。
function reload() {
  const url = new URL(window.location.href)
  url.searchParams.set('__long_entry_retry', Date.now())
  window.location.replace(url.href)
}
</script>

<template>
  <p class="feedback feedback--error" role="alert">
    {{ label }}加载失败，请检查网络或刷新以获取最新版本。
    <button class="nickname-form__ghost" type="button" @click="reload">刷新页面</button>
  </p>
</template>
