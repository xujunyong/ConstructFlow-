import request from '@/utils/request.js'

/** 仅对下合同；列表同时返回系统参考欠款供对照 */
export function listArrears(contractId, params = {}) {
  return request.get(`/contracts/down/${contractId}/arrears`, { params })
}

/** 仅对下合同 */
export function createArrears(contractId, data) {
  return request.post(`/contracts/down/${contractId}/arrears`, data)
}

export function updateArrears(id, data) {
  return request.put(`/arrears/${id}`, data)
}

export function deleteArrears(id) {
  return request.delete(`/arrears/${id}`)
}
