import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { fetchMe, login as loginApi } from '@/api/auth.js'
import { setToken } from '@/utils/request.js'

/** 登录用户 store：只存登录态与当前用户，不存业务列表数据 */
export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const token = ref(localStorage.getItem('constructflow_token') || '')

  const isLoggedIn = computed(() => Boolean(token.value))
  const isAdmin = computed(() => user.value?.role === 'admin')

  async function login(username, password) {
    const data = await loginApi({ username, password })
    token.value = data.token
    setToken(data.token)
    user.value = data.user || null
    return data
  }

  async function loadMe() {
    if (!token.value) return null
    const data = await fetchMe()
    user.value = data.user || data
    return user.value
  }

  function logout() {
    token.value = ''
    user.value = null
    setToken('')
  }

  return { user, token, isLoggedIn, isAdmin, login, loadMe, logout }
})
