import request from '@/utils/request.js'

/** @param {'up'|'down'} type */
export function listValuations(type, contractId, params = {}) {
  return request.get(`/contracts/${type}/${contractId}/valuations`, { params })
}

/** @param {'up'|'down'} type */
export function createValuation(type, contractId, data) {
  return request.post(`/contracts/${type}/${contractId}/valuations`, data)
}

export function updateValuation(id, data) {
  return request.put(`/valuations/${id}`, data)
}

export function deleteValuation(id) {
  return request.delete(`/valuations/${id}`)
}
