import request from '@/utils/request.js'

/** 上传附件：multipart 表单，参数 bizType、bizId、file */
export function uploadAttachment(formData) {
  return request.post('/attachments', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

/** 某条业务记录的附件列表 */
export function listAttachments(params = {}) {
  return request.get('/attachments', { params })
}

/** 受控下载：返回 blob，前端据此触发浏览器下载 */
export function downloadAttachment(id) {
  return request.get(`/attachments/${id}/download`, { responseType: 'blob' })
}

export function deleteAttachment(id) {
  return request.delete(`/attachments/${id}`)
}
