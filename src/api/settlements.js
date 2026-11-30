import request from '@/utils/request.js'

/**
 * 结算列表：跨项目查全部合同的计价、付款、欠款，一行一个合同。
 * 筛选：projectId（项目）、companyId（签约公司）、status（结算状态）、
 * contractType（up/down）、category（对下类别）、keyword（项目/合同/签约方）。
 * @returns {Promise<{list: import('@/types/index.js').SettlementRow[], total: number, page: number, pageSize: number, totals: object}>}
 */
export function listSettlements(params = {}) {
  return request.get('/settlements', { params })
}
