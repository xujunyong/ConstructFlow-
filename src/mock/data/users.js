/**
 * Mock 数据：登录用户。
 * 与 src/types/index.js 的 User 类型字段一致，另有内部字段 password，
 * 仅供 mock 登录校验用，返回给页面前会被去掉，绝不外泄。
 * Mock 登录账号（见 README）：
 * - admin / admin123（管理员）
 * - zhangsan / 123456（普通经办人）
 */
export const usersSeed = [
  { id: 1, username: 'admin', display_name: '管理员', role: 'admin', status: 'active', password: 'admin123' },
  { id: 2, username: 'zhangsan', display_name: '张三', role: 'operator', status: 'active', password: '123456' },
  { id: 3, username: 'lisi', display_name: '李四', role: 'operator', status: 'disabled', password: '123456' }
]

/** 去掉内部字段后返回给页面 */
export function toPublicUser(user) {
  if (!user) return null
  const { password, ...rest } = user
  return rest
}
