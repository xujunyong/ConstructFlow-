import { deleteAttachment, downloadAttachment, uploadAttachment } from '@/api/attachments.js'
import { ALLOWED_FILE_EXTENSIONS, MAX_FILE_SIZE } from '@/constants/index.js'

/**
 * 公共附件工具（组件层 / 工具层共用，业务页面只调这里，不自己拼 FormData、不自己拼下载 URL）。
 * 文件类型与大小上限按设计文档第 9.1 节：pdf、jpg、jpeg、png、doc、docx、xls、xlsx，
 * 单个文件不超过 20 MB；确认后改配置（constants/index.js）即可，不改代码。
 */
export function getFileExtension(fileName) {
  return String(fileName || '').split('.').pop()?.toLowerCase() || ''
}

/** 校验单个文件：格式与大小，返回 { ok, message } */
export function validateAttachmentFile(file) {
  if (!file || !file.name) return { ok: false, message: '请选择文件' }
  const ext = getFileExtension(file.name)
  if (!ALLOWED_FILE_EXTENSIONS.includes(ext)) {
    return { ok: false, message: `不支持的文件格式：${ext}，仅支持 ${ALLOWED_FILE_EXTENSIONS.join('、')}` }
  }
  if (file.size > MAX_FILE_SIZE) return { ok: false, message: '文件超过 20 MB 上限' }
  return { ok: true }
}

/**
 * 批量上传合同文件：先建合同、拿到合同 id 后再调本函数，一个文件一个
 * uploadAttachment 调用，逐个上传；中途某文件失败不影响其他文件。
 * 返回 { uploaded, failed }，failed 里带每个失败文件的文件名与原因，
 * 调用方据此提示“合同已创建，但某文件上传失败”，不出现“合同建好了文件丢了”。
 */
export async function uploadContractFiles(bizType, bizId, files) {
  const uploaded = []
  const failed = []
  for (const file of files || []) {
    const check = validateAttachmentFile(file)
    if (!check.ok) {
      failed.push({ file_name: file?.name || '', message: check.message })
      continue
    }
    const formData = new FormData()
    formData.append('bizType', bizType)
    formData.append('bizId', String(bizId))
    formData.append('file', file)
    try {
      uploaded.push(await uploadAttachment(formData))
    } catch (error) {
      failed.push({ file_name: file.name, message: error?.message || '上传失败' })
    }
  }
  return { uploaded, failed }
}

/** 下载单个附件：走已有的附件下载接口，用上传时的原文件名触发浏览器下载 */
export async function downloadAttachmentFile(attachment) {
  if (!attachment?.id) throw new Error('附件不存在')
  const response = await downloadAttachment(attachment.id)
  const blob = response?.data || response
  if (!(blob instanceof Blob)) throw new Error('下载失败：返回的不是文件')
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = attachment.file_name || '下载文件'
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export { deleteAttachment }
