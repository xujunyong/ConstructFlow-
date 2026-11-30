/** 对下合同类别：labor 人工 / machine 机械 / material 材料 */
export const CONTRACT_CATEGORIES = [
  { value: 'labor', label: '人工' },
  { value: 'machine', label: '机械' },
  { value: 'material', label: '材料' }
]
export const CONTRACT_CATEGORY_LABEL = Object.fromEntries(
  CONTRACT_CATEGORIES.map((item) => [item.value, item.label])
)

/** 项目状态 */
export const PROJECT_STATUS = [
  { value: 'in_progress', label: '在建' },
  { value: 'completed', label: '已完工' },
  { value: 'suspended', label: '已停工' }
]
export const PROJECT_STATUS_LABEL = Object.fromEntries(
  PROJECT_STATUS.map((item) => [item.value, item.label])
)

/** 参与公司角色 */
export const PARTICIPANT_ROLES = [
  { value: 'lead', label: '牵头' },
  { value: 'partner', label: '参与' }
]

/** 用户角色 */
export const USER_ROLES = [
  { value: 'admin', label: '管理员' },
  { value: 'operator', label: '普通经办人' }
]
export const USER_ROLE_LABEL = Object.fromEntries(
  USER_ROLES.map((item) => [item.value, item.label])
)

/** 发票类型 */
export const INVOICE_TYPES = ['增值税专用发票', '增值税普通发票']

/** 付款方式 */
export const PAY_METHODS = ['银行转账', '承兑', '现金']

/** 合同类型：up 对上 / down 对下 */
export const CONTRACT_TYPES = {
  UP: 'up',
  DOWN: 'down'
}

/** 发票方向：out 开出（对上）/ in 收到（对下） */
export const INVOICE_DIRECTIONS = {
  OUT: 'out',
  IN: 'in'
}

/** 附件挂载的业务类型 */
export const ATTACHMENT_BIZ_TYPES = [
  'contract_up',
  'contract_down',
  'invoice',
  'valuation',
  'payment',
  'arrears_doc',
  'project'
]

/** 允许上传的附件扩展名（与设计文档第 9.1 节一致） */
export const ALLOWED_FILE_EXTENSIONS = ['pdf', 'jpg', 'jpeg', 'png', 'doc', 'docx', 'xls', 'xlsx']
/** 单文件大小上限（字节），20 MB */
export const MAX_FILE_SIZE = 20 * 1024 * 1024
