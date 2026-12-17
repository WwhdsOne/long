<script setup>
import {shallowRef} from 'vue'
import PublicPage from './pages/PublicPage.vue'

const currentPath = window.location.pathname
const loadPage = currentPath.startsWith('/admin')
    ? () => import('./pages/AdminPage.vue')
    : currentPath.startsWith('/internal/battle-fx-gallery')
        ? () => import('./pages/BattleFxGalleryPage.vue')
        : currentPath.startsWith('/__talent-buff-demo')
            ? () => import('./pages/TalentBuffDemoPage.vue')
            : null

// 玩家首页同步挂载。其他入口等待自己的模块和样式，加载失败时不挂载玩家页面。
const currentView = shallowRef(loadPage ? null : PublicPage)
if (loadPage) {
    loadPage().then(page => {
        currentView.value = page.default
    }).catch(() => window.dispatchEvent(new Event('long:entry-error')))
}

function pageReady() {
    window.dispatchEvent(new Event('long:entry-ready'))
}
</script>

<template>
  <component v-if="currentView" :is="currentView" @vue:mounted="pageReady"/>
  <p v-else role="status">正在加载页面…</p>
</template>
