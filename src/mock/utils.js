import { fromCents, toCents } from '@/utils/money.js'

/** 深拷贝种子数据，mock 状态与种子互不影响 */
export function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

export function toNumber(value, fallback = null) {
  if (value === null || value === undefined || value === '') return fallback
  const num = Number(value)
  return Number.isNaN(num) ? fallback : num
}

/** 金额列表求和（整数分换算，返回两位小数字符串） */
export function sumAmounts(items, field = 'amount') {
  let total = 0n
  items.forEach((item) => {
    const cents = toCents(item?.[field])
    if (cents !== null) total += cents
  })
  return fromCents(total)
}

/**
 * 分页：返回 { list, total, page, pageSize }，与真实接口的分页结构一致。
 * params.page / pageSize 为字符串或数字均可，缺省 page=1、pageSize=20。
 */
export function paginate(list, params = {}) {
  const page = Math.max(1, toNumber(params.page, 1) || 1)
  const pageSize = Math.max(1, toNumber(params.pageSize, 20) || 20)
  const total = list.length
  return {
    list: list.slice((page - 1) * pageSize, page * pageSize),
    total,
    page,
    pageSize
  }
}

/** 按关键字过滤：任一字段包含关键字（不区分大小写）即命中 */
export function filterKeyword(list, keyword, fields) {
  if (!keyword) return list
  const key = String(keyword).trim().toLowerCase()
  if (!key) return list
  return list.filter((item) => fields.some((field) => String(item?.[field] ?? '').toLowerCase().includes(key)))
}

/** 解析请求体：axios 传到 adapter 时对象已被转成 JSON 字符串，FormData 除外 */
export function parseBody(data) {
  if (data === null || data === undefined || data === '') return {}
  if (data instanceof FormData) return data
  if (typeof data === 'string') {
    try {
      return JSON.parse(data)
    } catch {
      return {}
    }
  }
  return data
}

/** 从 Authorization 头里取 mock 令牌对应的用户名：mock-token-<username> */
export function usernameFromAuthHeader(headers) {
  const raw = headers?.Authorization || headers?.authorization || headers?.get?.('Authorization') || ''
  const match = String(raw).match(/^Bearer mock-token-(.+)$/)
  return match ? match[1] : null
}
