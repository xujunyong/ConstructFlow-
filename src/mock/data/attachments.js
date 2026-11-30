/**
 * Mock 数据：附件。
 * 与 src/types/index.js 的 Attachment 类型字段一致。
 * Mock 模式下不存真实文件：上传只登记一条记录（文件名、大小取自上传的文件），
 * 下载返回一段占位文本 Blob，删除只删记录。
 */
export const attachmentsSeed = [
  { id: 1, biz_type: 'contract_up', biz_id: 1, file_name: '李沧区市民中心施工合同扫描件.pdf', file_ext: 'pdf', file_size: 1245000, created_at: '2025-03-05 10:20:00' },
  { id: 2, biz_type: 'contract_up', biz_id: 2, file_name: '云麓府施工总承包合同扫描件.pdf', file_ext: 'pdf', file_size: 2380000, created_at: '2025-04-12 15:40:00' },
  { id: 3, biz_type: 'contract_down', biz_id: 1, file_name: '诚信劳务分包合同扫描件.pdf', file_ext: 'pdf', file_size: 860000, created_at: '2025-03-08 09:15:00' },
  { id: 4, biz_type: 'invoice', biz_id: 1, file_name: 'MD-FP-2025-001 发票影像.pdf', file_ext: 'pdf', file_size: 320000, created_at: '2025-03-15 11:00:00' },
  { id: 5, biz_type: 'contract_down', biz_id: 6, file_name: '建华混凝土采购合同扫描件.pdf', file_ext: 'pdf', file_size: 1120000, created_at: '2025-05-02 14:30:00' },
  { id: 6, biz_type: 'arrears_doc', biz_id: 6, file_name: '建华混凝土欠款确认书.pdf', file_ext: 'pdf', file_size: 450000, created_at: '2025-07-05 16:00:00' }
]
