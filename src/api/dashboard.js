import request from '@/utils/request.js'

/**
 * 看板汇总：项目、合同、结算概况 + 待办清单 + 欠款最多的项目。
 * 全部由后端按明细实时汇总，前端不自行加总。
 * @returns {Promise<import('@/types/index.js').Dashboard>}
 */
export function getDashboard() {
  return request.get('/dashboard')
}
