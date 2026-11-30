import request from '@/utils/request.js'

/** @param {'up'|'down'} type */
export function listInvoices(type, contractId, params = {}) {
  return request.get(`/contracts/${type}/${contractId}/invoices`, { params })
}

/** @param {'up'|'down'} type */
export function createInvoice(type, contractId, data) {
  return request.post(`/contracts/${type}/${contractId}/invoices`, data)
}

export function updateInvoice(id, data) {
  return request.put(`/invoices/${id}`, data)
}

export function deleteInvoice(id) {
  return request.delete(`/invoices/${id}`)
}
