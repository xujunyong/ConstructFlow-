import request from '@/utils/request.js'

/** 项目下全部合同：返回 up、down 两组，down 再按类别分组；支持按签约公司筛选 */
export function listProjectContracts(projectId, params = {}) {
  return request.get(`/projects/${projectId}/contracts`, { params })
}

export function createContractUp(data) {
  return request.post('/contracts/up', data)
}

export function createContractDown(data) {
  return request.post('/contracts/down', data)
}

export function getContractUp(id) {
  return request.get(`/contracts/up/${id}`)
}

export function getContractDown(id) {
  return request.get(`/contracts/down/${id}`)
}

export function updateContractUp(id, data) {
  return request.put(`/contracts/up/${id}`, data)
}

export function updateContractDown(id, data) {
  return request.put(`/contracts/down/${id}`, data)
}

export function deleteContractUp(id) {
  return request.delete(`/contracts/up/${id}`)
}

export function deleteContractDown(id) {
  return request.delete(`/contracts/down/${id}`)
}
