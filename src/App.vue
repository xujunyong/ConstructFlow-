<template>
  <el-container class="app-layout">
    <div v-if="isMock" class="mock-badge" title="Mock 模式：数据只存在内存里，刷新页面会重置，不要当真实数据用">Mock 模式</div>
    <el-header v-if="authStore.isLoggedIn" class="app-header">
      <div class="app-title" @click="router.push('/companies')">ConstructFlow 建筑企业合同与开票管理系统</div>
      <div class="app-nav">
        <el-button link @click="router.push('/companies')">公司列表</el-button>
        <el-button v-if="authStore.isAdmin" link @click="router.push('/users')">用户管理</el-button>
        <span class="app-user">{{ authStore.user?.display_name || authStore.user?.username }}</span>
        <el-button link @click="handleLogout">退出登录</el-button>
      </div>
    </el-header>
    <el-main class="app-main">
      <router-view />
    </el-main>
  </el-container>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth.js'
import { isMockEnabled } from '@/mock/index.js'

const router = useRouter()
const authStore = useAuthStore()
const isMock = isMockEnabled()

function handleLogout() {
  authStore.logout()
  router.push('/login')
}
</script>

<style>
html,
body,
#app {
  margin: 0;
  height: 100%;
}
.app-layout {
  min-height: 100vh;
}
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #fff;
  border-bottom: 1px solid #ebeef5;
}
.app-title {
  font-weight: 600;
  cursor: pointer;
}
.app-nav {
  display: flex;
  align-items: center;
  gap: 8px;
}
.app-user {
  color: #606266;
  font-size: 14px;
}
.app-main {
  background: #f5f7fa;
}
.mock-badge {
  position: fixed;
  right: 16px;
  bottom: 16px;
  z-index: 9999;
  padding: 6px 12px;
  border-radius: 4px;
  background: #e6a23c;
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}
</style>
