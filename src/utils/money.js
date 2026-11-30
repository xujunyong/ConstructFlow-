/**
 * 金额工具：金额在前后端之间一律传两位小数字符串。
 * 禁止用 JS 浮点数直接加减金额；内部换算用整数分（BigInt）。
 */

/** 把金额字符串转成整数分（BigInt），非法返回 null */
export function toCents(value) {
  if (value === null || value === undefined || value === '') return null
  const text = String(value).trim()
  if (!/^-?\d+(\.\d{1,2})?$/.test(text)) return null
  const negative = text.startsWith('-')
  const [intPart, fracPart = ''] = text.replace('-', '').split('.')
  const cents = BigInt(intPart || '0') * 100n + BigInt((fracPart + '00').slice(0, 2))
  return negative ? -cents : cents
}

/** 把整数分转回两位小数字符串 */
export function fromCents(cents) {
  const value = BigInt(cents)
  const negative = value < 0n
  const abs = negative ? -value : value
  const intPart = abs / 100n
  const fracPart = String(abs % 100n).padStart(2, '0')
  return `${negative ? '-' : ''}${intPart}.${fracPart}`
}

/** 两个金额字符串相加，返回两位小数字符串（仅用于本地校验提示，汇总以服务端为准） */
export function addMoney(a, b) {
  const x = toCents(a)
  const y = toCents(b)
  if (x === null || y === null) return null
  return fromCents(x + y)
}

/** 金额字符串是否合法（>=0，最多两位小数） */
export function isValidMoney(value) {
  if (value === null || value === undefined || value === '') return false
  return /^\d+(\.\d{1,2})?$/.test(String(value).trim())
}

/** 格式化显示：千分位 + 两位小数，原始值不改 */
export function formatMoney(value) {
  if (value === null || value === undefined || value === '') return '0.00'
  const [intPart, fracPart = '00'] = String(value).split('.')
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return `${grouped}.${(fracPart + '00').slice(0, 2)}`
}

/** 规范化为两位小数字符串，非法返回原值 */
export function normalizeMoney(value) {
  const cents = toCents(value)
  return cents === null ? value : fromCents(cents)
}
