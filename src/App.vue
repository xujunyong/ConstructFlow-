<template>
  <!-- 登录页不用全局布局（全屏品牌登录页）；登录后走左侧导航 + 顶部栏 + 面包屑的 AppLayout -->
  <div v-if="isMock" class="cf-mock-badge" title="Mock 模式：数据只存在内存里，刷新页面会重置，不要当真实数据用">Mock 模式</div>
  <router-view v-if="route.meta.public" />
  <AppLayout v-else>
    <router-view />
  </AppLayout>
</template>

<script setup>
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth.js'
import { isMockEnabled } from '@/mock/index.js'
import AppLayout from '@/layout/AppLayout.vue'

const route = useRoute()
const authStore = useAuthStore()
const isMock = isMockEnabled()
</script>
