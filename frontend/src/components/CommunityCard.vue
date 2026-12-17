<script setup>
import {ref} from 'vue'
import wechatGroupImage from '../assets/community/wechat-group.png'

// 预览平时不可见。首次悬停、触屏或键盘聚焦时才创建图片，之后复用浏览器已解码的内容。
const preview = ref(false)
</script>

<template>
  <article class="hero-info-card hero-info-card--community" aria-label="游戏交流群" tabindex="0"
           @pointerenter="preview = true" @focus="preview = true">
    <span class="hero-info-card__eyebrow">游戏交流群</span>
    <strong class="hero-info-card__value">鼠标悬停查看微信群</strong>
    <div v-if="preview" class="hero-info-card__preview" role="img" aria-label="微信群二维码预览">
      <img :src="wechatGroupImage" alt="Hai-World 微信群二维码" decoding="async"/>
    </div>
  </article>
</template>
