import axios from 'axios'
import { ElMessage } from 'element-plus'
import { isMockEnabled, mockAdapter } from '@/mock/index.js'

/**
 * 唯一的 Axios 实例。所有业务接口只通过本文件发请求，
 * 业务代码禁止在页面 / api 模块里另建 axios 实例或直接拼 URL。
 * 后端统一返回 { code, message, data }；code 为 0 表示成功。
 *
 * Mock 拦截只在这一层：VITE_USE_MOCK=true 时，请求拦截器把本次
 * 请求的 adapter 换成 mockAdapter，不发真实 HTTP，改走 src/mock/
 * 的处理器；开关关闭时行为与原来完全一致。
 */
const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || '/api',
  timeout: 30000
})

const TOKEN_KEY = 'constructflow_token'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

request.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  // Mock 开关：只在这里换 adapter，api 模块与业务页面无感知
  if (isMockEnabled()) config.adapter = mockAdapter
  return config
})

request.interceptors.response.use(
  (response) => {
    const payload = response.data
    // 文件下载等二进制响应直接返回原始响应
    if (response.config.responseType === 'blob') return response
    if (payload && typeof payload === 'object' && 'code' in payload) {
      if (payload.code !== 0) {
        const error = new Error(payload.message || '请求失败')
        error.code = payload.code
        error.payload = payload
        throw error
      }
      return payload.data
    }
    return payload
  },
  (error) => {
    if (error?.response?.status === 401) {
      setToken('')
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    } else if (error?.response?.data?.message) {
      ElMessage.error(error.response.data.message)
    } else if (error?.message && !error?.payload) {
      ElMessage.error(error.message)
    }
    throw error
  }
)

export default request
