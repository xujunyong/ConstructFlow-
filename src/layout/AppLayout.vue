<template>
  <!--
    全局布局（Ant Design Pro / vue-pure-admin 的经典模式：深色左侧导航 + 顶部栏 + 面包屑 + 内容区）。
    登录页不走这个布局（App.vue 里按登录态区分）。
  -->
  <el-container class="cf-layout">
    <el-aside :width="collapsed ? '64px' : '220px'" class="cf-sidebar">
      <div class="cf-logo" @click="go('/dashboard')" title="回到看板">
        <span class="cf-logo-mark">C</span>
        <span v-show="!collapsed" class="cf-logo-text">
          <span class="cf-logo-name">ConstructFlow</span><br />
          <span class="cf-logo-sub">合同与开票管理</span>
        </span>
      </div>
      <el-menu
        :default-active="activeMenu"
        :collapse="collapsed"
        background-color="#001529"
        text-color="rgba(255,255,255,0.65)"
        active-text-color="#fff"
        router
      >
        <el-menu-item index="/dashboard">
          <el-icon><Odometer /></el-icon>
          <template #title>看板</template>
        </el-menu-item>
        <el-menu-item index="/companies">
          <el-icon><OfficeBuilding /></el-icon>
          <template #title>公司字典</template>
        </el-menu-item>
        <el-menu-item index="/projects">
          <el-icon><FolderOpened /></el-icon>
          <template #title>项目列表</template>
        </el-menu-item>
        <el-menu-item index="/settlements">
          <el-icon><Tickets /></el-icon>
          <template #title>结算列表</template>
        </el-menu-item>
        <el-menu-item v-if="authStore.isAdmin" index="/users">
          <el-icon><User /></el-icon>
          <template #title>用户管理</template>
        </el-menu-item>
      </el-menu>
      <div style="flex: 1" />
      <div class="cf-sidebar-foot" v-show="!collapsed">单人日常登记查询系统</div>
    </el-aside>

    <el-container>
      <el-header class="cf-topbar">
        <el-button link @click="collapsed = !collapsed" :title="collapsed ? '展开菜单' : '收起菜单'">
          <el-icon size="18"><Fold v-if="!collapsed" /><Expand v-else /></el-icon>
        </el-button>
        <el-breadcrumb separator="/">
          <el-breadcrumb-item :to="{ path: '/dashboard' }">首页</el-breadcrumb-item>
          <el-breadcrumb-item v-for="crumb in crumbs" :key="crumb.path">
            {{ crumb.title }}
          </el-breadcrumb-item>
        </el-breadcrumb>
        <div class="cf-topbar-right">
          <el-tooltip content="当前是 Mock 模式时，数据只存在内存里，刷新页面会重置" placement="bottom" :disabled="!isMock">
            <el-tag v-if="isMock" type="warning">Mock 模式</el-tag>
          </el-tooltip>
          <el-dropdown @command="handleCommand">
            <span class="cf-topbar-user">
              <span class="cf-avatar">{{ userInitial }}</span>
              <span>{{ authStore.user?.display_name || authStore.user?.username || '用户' }}</span>
              <el-icon><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <el-main class="cf-content">
        <div class="cf-page">
          <slot />
        </div>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowDown, Expand, Fold, FolderOpened, Odometer, OfficeBuilding, Tickets, User } from '@element-plus/icons-vue'
import { useAuthStore } from '@/stores/auth.js'
import { useAppStore } from '@/stores/app.js'
import { isMockEnabled } from '@/mock/index.js'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const appStore = useAppStore()
const collapsed = ref(false)
const isMock = isMockEnabled()

const userInitial = computed(() => {
  const name = authStore.user?.display_name || authStore.user?.username || '用'
  return name.slice(0, 1)
})

const activeMenu = computed(() => {
  if (route.path.startsWith('/dashboard')) return '/dashboard'
  if (route.path.startsWith('/companies')) return '/companies'
  if (route.path.startsWith('/projects') || route.path.startsWith('/contracts')) return '/projects'
  if (route.path.startsWith('/settlements')) return '/settlements'
  if (route.path.startsWith('/users')) return '/users'
  return '/dashboard'
})

/** 面包屑：按路由匹配的 meta.title 生成，详情页补上当前公司/项目名 */
const crumbs = computed(() => {
  const list = route.matched
    .filter((r) => r.meta?.title && r.path !== '/')
    .map((r) => ({ path: r.path, title: r.meta.title }))
  if (route.name === 'CompanyProjects' && appStore.currentCompanyName) {
    list[list.length - 1].title = `${appStore.currentCompanyName} 的项目`
  }
  if (route.name === 'ProjectDetail' && appStore.currentProjectName) {
    list[list.length - 1].title = appStore.currentProjectName
  }
  return list
})

function go(path) {
  router.push(path)
}

function handleCommand(command) {
  if (command === 'logout') {
    authStore.logout()
    router.push('/login')
  }
}
</script>

<style scoped>
.cf-sidebar-foot {
  padding: 12px 20px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.35);
  white-space: nowrap;
}
.el-menu-item.is-active {
  background-color: var(--cf-brand) !important;
}
</style>
