import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth.js'
import { getToken } from '@/utils/request.js'

/**
 * 路由声明文件：路由表、懒加载、登录守卫都在这里。
 * 业务页面不自己定义路由。
 */
const routes = [
  { path: '/', redirect: '/dashboard' },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/LoginView.vue'),
    meta: { title: '登录', public: true }
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('@/views/dashboard/DashboardView.vue'),
    meta: { title: '看板' }
  },
  {
    path: '/companies',
    name: 'Companies',
    component: () => import('@/views/companies/CompaniesView.vue'),
    meta: { title: '公司字典' }
  },
  {
    path: '/projects',
    name: 'Projects',
    component: () => import('@/views/projects/ProjectsView.vue'),
    meta: { title: '项目列表' }
  },
  {
    path: '/settlements',
    name: 'Settlements',
    component: () => import('@/views/settlements/SettlementsView.vue'),
    meta: { title: '结算列表' }
  },
  {
    path: '/companies/:companyId/projects',
    name: 'CompanyProjects',
    component: () => import('@/views/companies/CompanyProjectsView.vue'),
    meta: { title: '公司项目列表' }
  },
  {
    path: '/projects/:projectId',
    name: 'ProjectDetail',
    component: () => import('@/views/projects/ProjectDetailView.vue'),
    meta: { title: '项目详情' }
  },
  {
    path: '/contracts/up/:contractId',
    name: 'ContractUpDetail',
    component: () => import('@/views/contracts/ContractUpDetailView.vue'),
    meta: { title: '对上合同详情' }
  },
  {
    path: '/contracts/down/:contractId',
    name: 'ContractDownDetail',
    component: () => import('@/views/contracts/ContractDownDetailView.vue'),
    meta: { title: '对下合同详情' }
  },
  {
    path: '/users',
    name: 'Users',
    component: () => import('@/views/users/UsersView.vue'),
    meta: { title: '用户管理', adminOnly: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach(async (to) => {
  const authStore = useAuthStore()
  if (to.meta.public) return true
  if (!getToken()) return { path: '/login', query: { redirect: to.fullPath } }
  if (!authStore.user) {
    try {
      await authStore.loadMe()
    } catch {
      return { path: '/login', query: { redirect: to.fullPath } }
    }
  }
  if (to.meta.adminOnly && !authStore.isAdmin) {
    return { path: '/dashboard' }
  }
  return true
})

router.afterEach((to) => {
  document.title = to.meta.title
    ? `${to.meta.title} - ConstructFlow`
    : 'ConstructFlow 建筑企业合同与开票管理系统'
})

export default router
