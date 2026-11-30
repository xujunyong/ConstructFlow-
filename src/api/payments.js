import request from '@/utils/request.js'

/** 仅对下合同 */
export function listPayments(contractId, params = {}) {
  return request.get(`/contracts/down/${contractId}/payments`, { params })
}

/** 仅对下合同；付款公司默认等于合同签约公司，可改 */
export function createPayment(contractId, data) {
  return request.post(`/contracts/down/${contractId}/payments`, data)
}

export function updatePayment(id, data) {
  return request.put(`/payments/${id}`, data)
}

export function deletePayment(id) {
  return request.delete(`/payments/${id}`)
}
