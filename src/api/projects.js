import request from '@/utils/request.js'

export function createProject(data) {
  return request.post('/projects', data)
}

export function getProject(id) {
  return request.get(`/projects/${id}`)
}

export function updateProject(id, data) {
  return request.put(`/projects/${id}`, data)
}

/** 添加参与公司：公司、角色、分工 */
export function addProjectCompany(projectId, data) {
  return request.post(`/projects/${projectId}/companies`, data)
}

/** 修改某参与公司的分工或份额 */
export function updateProjectCompany(projectId, companyId, data) {
  return request.put(`/projects/${projectId}/companies/${companyId}`, data)
}

/** 更换牵头公司 */
export function changeProjectLead(projectId, data) {
  return request.post(`/projects/${projectId}/lead`, data)
}

/**
 * 移出参与公司。名下有合同、开票或付款时后端返回 409 和明细清单，
 * 调用方把清单展示出来，不要只弹一句“不能移出”。
 */
export function removeProjectCompany(projectId, companyId) {
  return request.delete(`/projects/${projectId}/companies/${companyId}`)
}

/** 项目汇总：项目总额 + 按参与公司拆分的金额 + 未归属金额（后端汇总） */
export function getProjectSummary(projectId) {
  return request.get(`/projects/${projectId}/summary`)
}
