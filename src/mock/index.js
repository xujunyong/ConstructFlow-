/**
 * Mock 总入口：开关 + 请求适配器。
 * 拦截只发生在这里和 src/utils/request.js 的请求拦截器里，
 * src/api/ 下的模块不改调用方式、不直接判断 mock 开关。
 */
import { handleMockRequest } from './handlers.js'

/** 开关：环境变量 VITE_USE_MOCK，默认关闭 */
export function isMockEnabled() {
  return import.meta.env.VITE_USE_MOCK === 'true'
}

/**
 * Axios 自定义 adapter：mock 开启时不发真实 HTTP，改走 mock 处理器，
 * 返回与真实接口相同的 { code, message, data } 信封，交给
 * request.js 已有的响应拦截器解包，行为与真实后端完全一致。
 * 下载接口返回 Blob，同样交给拦截器的 blob 分支处理。
 */
export async function mockAdapter(config) {
  // 稍作延迟，模拟真实网络往返，避免页面瞬间闪变
  await new Promise((resolve) => setTimeout(resolve, 120))
  const result = handleMockRequest(
    config.method || 'get',
    config.url,
    config.params,
    config.data,
    config
  )
  if (result instanceof Blob) {
    return {
      data: result, status: 200, statusText: 'OK', headers: {}, config, request: {}
    }
  }
  return {
    data: { code: 0, message: 'ok', data: result },
    status: 200, statusText: 'OK', headers: {}, config, request: {}
  }
}
