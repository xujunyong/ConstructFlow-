import request from '@/utils/request.js'

export function listCompanies(params = {}) {
  return request.get('/companies', { params })
}

export function createCompany(data) {
  return request.post('/companies', data)
}

export function getCompany(id) {
  return request.get(`/companies/${id}`)
}

export function updateCompany(id, data) {
  return request.put(`/companies/${id}`, data)
}

export function deleteCompany(id) {
  return request.delete(`/companies/${id}`)
}

/** 该公司参与的项目列表，合作项目带 isCooperative 标识与其余参与公司 */
export function listCompanyProjects(companyId, params = {}) {
  return request.get(`/companies/${companyId}/projects`, { params })
}

/** 公司层级汇总：只统计归属本公司的合同额、已开票、已计价、已付款、欠款 */
export function getCompanySummary(companyId) {
  return request.get(`/companies/${companyId}/summary`)
}
