/**
 * Mock 错误：形状与真实后端经 request.js 拦截器处理后的错误一致。
 * - error.code：业务 code（409 / 400 / 401 / 403 / 404）
 * - error.payload：{ code, message, data }，页面据此取明细清单
 * - error.response：{ status, data: { code, message, data } }，与 axios 错误形状一致
 */
export class MockError extends Error {
  constructor(status, message, data = null) {
    super(message)
    this.name = 'MockError'
    this.code = status
    this.payload = { code: status, message, data }
    this.response = { status, data: { code: status, message, data } }
  }
}

export function badRequest(message, data = null) {
  return new MockError(400, message, data)
}

export function unauthorized(message = '用户名或密码错误') {
  return new MockError(401, message)
}

export function forbidden(message = '无权限') {
  return new MockError(403, message)
}

export function notFound(message = '记录不存在') {
  return new MockError(404, message)
}

export function conflict(message, data = null) {
  return new MockError(409, message, data)
}
