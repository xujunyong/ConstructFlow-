import request from '@/utils/request.js'

/** 仅管理员可用 */
export function listUsers(params = {}) {
  return request.get('/users', { params })
}

export function createUser(data) {
  return request.post('/users', data)
}

export function updateUser(id, data) {
  return request.put(`/users/${id}`, data)
}
