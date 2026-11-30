import request from '@/utils/request.js'

/** 全局搜索：按公司、项目、甲方或签约方、合同编号统一检索 */
export function search(keyword) {
  return request.get('/search', { params: { keyword } })
}

export { getCompanySummary } from './companies.js'
export { getProjectSummary } from './projects.js'
