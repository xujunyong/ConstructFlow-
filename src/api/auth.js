import request from '@/utils/request.js'

/** 登录，返回 { token, user } */
export function login(data) {
  return request.post('/auth/login', data)
}

/** 取当前登录用户，用于刷新后恢复登录态 */
export function fetchMe() {
  return request.get('/auth/me')
}
