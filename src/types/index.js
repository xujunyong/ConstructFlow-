/**
 * 实体类型声明（JSDoc @typedef）。业务代码只引用这些类型，
 * 不在页面或组件里重复定义实体字段。
 *
 * 金额字段一律为两位小数字符串（例如 "123456.00"），
 * 日期字段为 YYYY-MM-DD 字符串，时间字段为 ISO 字符串。
 */

/**
 * 公司
 * @typedef {Object} Company
 * @property {number} id
 * @property {string} code 公司编号，全系统唯一
 * @property {string} name 公司名称
 * @property {string} [tax_no] 统一社会信用代码 / 税号（预留）
 * @property {string} [address] 注册地址（预留）
 * @property {string} [contact_name] 联系人（预留）
 * @property {string} [contact_phone] 联系电话（预留）
 * @property {string} [bank_name] 开户银行（预留）
 * @property {string} [bank_account] 银行账号（预留）
 * @property {number} [projectCount] 参与项目数
 * @property {number} [cooperativeProjectCount] 其中合作项目数
 * @property {'active'|'suspended'} [status] 合作状态：合作中 / 暂停合作（字典维护，默认合作中）
 * @property {string} [remark] 备注
 */

/**
 * 看板汇总（GET /dashboard 返回，后端按明细实时汇总，前端不自行加总）
 * @typedef {Object} Dashboard
 * @property {Object} projects 项目概况 { total, notStarted, inProgress, completed, suspended }
 * @property {Object} companies 公司概况 { total, active, cooperativeProjects }
 * @property {Object} contracts 合同概况 { total, upTotal, downTotal, withoutFile, withoutInvoiceFile }
 * @property {Object} settlement 结算概况 { totalContractAmount, totalInvoiceAmount, totalValuationAmount, totalPaymentAmount, referenceArrearsTotal, arrearsProjectCount, pendingValuationCount, pendingPaymentCount, pendingArrearsCount }
 * @property {DashboardTodo[]} todos 待办清单，按紧急程度排
 * @property {Object[]} topArrearsProjects 欠款最多的项目 [{ projectId, projectName, referenceArrears }]
 */

/**
 * 看板待办
 * @typedef {Object} DashboardTodo
 * @property {string} id 待办唯一标识，如 "noFile:up:1"
 * @property {'noFile'|'noInvoice'|'noValuation'|'pendingPayment'|'pendingArrears'} type 待办类型
 * @property {string} title 待办文案
 * @property {number} projectId 所属项目 id
 * @property {string} projectName 所属项目名称
 * @property {number} contractId 所属合同 id
 * @property {'up'|'down'} contractType 所属合同类型
 * @property {string} [amount] 涉及金额（两位小数字符串）
 * @property {string} targetPath 点击跳转地址，如 "/contracts/down/1"
 */

/**
 * 结算行：按合同汇总的一行（对上、对下合同各一行）
 * @typedef {Object} SettlementRow
 * @property {string} id 行标识，如 "up-1" / "down-1"
 * @property {'up'|'down'} contractType 合同类型
 * @property {number} contractId 合同 id
 * @property {number} projectId 所属项目 id
 * @property {string} projectName 所属项目名称
 * @property {string} [category] 对下类别 labor/machine/material
 * @property {string} counterpartyName 签约方（对上是甲方，对下是签约方）
 * @property {number} companyId 签约公司 id
 * @property {string} companyName 签约公司名称
 * @property {string} [contractNo] 合同编号
 * @property {string} [contractName] 合同名称
 * @property {string} amount 合同金额（两位小数字符串）
 * @property {string} totalInvoiceAmount 累计开票/收票
 * @property {string} totalValuationAmount 累计计价
 * @property {string} totalPaymentAmount 累计付款（对上合同为 "0.00"）
 * @property {string} referenceArrears 参考欠款 = 累计计价 - 累计付款（对上合同为 "0.00"）
 * @property {string} [arrearsAmount] 已登记欠款金额（仅对下）
 * @property {boolean} hasArrearsRecord 是否已登记欠款书（仅对下）
 * @property {boolean} hasFile 是否已上传合同文件
 * @property {'pending_valuation'|'pending_payment'|'pending_arrears'|'settled'} status 结算状态
 */

/**
 * 项目
 * @typedef {Object} Project
 * @property {number} id
 * @property {string} code 项目编号
 * @property {string} name 项目名称
 * @property {string} [location] 项目所在地
 * @property {string} [start_date] 开工日期 YYYY-MM-DD
 * @property {'in_progress'|'completed'|'suspended'} status 项目状态
 * @property {ProjectCompany[]} [companies] 参与公司清单，牵头在前
 * @property {boolean} [isCooperative] 是否合作项目
 * @property {string} [remark] 备注
 */

/**
 * 项目参与公司
 * @typedef {Object} ProjectCompany
 * @property {number} project_id
 * @property {number} company_id
 * @property {string} company_name 公司名称
 * @property {'lead'|'partner'} role 牵头 / 参与
 * @property {string} [division] 分工内容
 * @property {string} [share_type] 合作份额类型（预留）
 * @property {string} [share_value] 合作份额数值（预留）
 * @property {string} [join_date] 加入日期
 * @property {'active'|'removed'} [status] 在场 / 已移出
 */

/**
 * 对上合同（与甲方）
 * @typedef {Object} ContractUp
 * @property {number} id
 * @property {number} project_id 所属项目
 * @property {string} client_name 甲方名称
 * @property {string} [contract_no] 合同编号
 * @property {string} [contract_name] 合同名称
 * @property {string} [sign_date] 签约日期 YYYY-MM-DD
 * @property {string} amount 合同金额（两位小数字符串）
 * @property {ContractUpCompany[]} [companies] 签约公司（联合签约多家）
 * @property {string} [totalInvoiceAmount] 累计开票金额（后端汇总）
 * @property {string} [totalValuationAmount] 累计计价金额（后端汇总）
 * @property {boolean} [overInvoice] 累计开票超合同金额（后端标记，只提示不拦截）
 * @property {boolean} [overValuation] 累计计价超合同金额（后端标记）
 */

/**
 * 对上合同签约公司
 * @typedef {Object} ContractUpCompany
 * @property {number} company_id
 * @property {string} company_name
 * @property {boolean} [is_lead_signer] 是否牵头签约公司
 */

/**
 * 对下合同（人工 / 机械 / 材料）
 * @typedef {Object} ContractDown
 * @property {number} id
 * @property {number} project_id 所属项目
 * @property {'labor'|'machine'|'material'} category 类别
 * @property {number} company_id 签约公司（本方，项目参与公司单选）
 * @property {string} [company_name] 签约公司名称
 * @property {string} counterparty_name 签约方名称
 * @property {string} [contract_no] 合同编号
 * @property {string} [contract_name] 合同名称
 * @property {string} [sign_date] 签约日期 YYYY-MM-DD
 * @property {string} amount 合同金额（两位小数字符串）
 * @property {string} [totalInvoiceAmount] 累计收票金额（后端汇总）
 * @property {string} [totalValuationAmount] 累计计价金额（后端汇总）
 * @property {string} [totalPaymentAmount] 累计付款金额（后端汇总）
 * @property {string} [referenceArrears] 系统参考欠款 = 累计计价 - 累计付款（后端汇总）
 * @property {boolean} [overInvoice] 累计收票超合同金额（后端标记）
 * @property {boolean} [overValuation] 累计计价超合同金额（后端标记）
 * @property {boolean} [overPayment] 累计付款超累计计价（后端标记）
 */

/**
 * 发票（对上、对下共用）
 * @typedef {Object} Invoice
 * @property {number} id
 * @property {'up'|'down'} contract_type 所属合同类型
 * @property {number} contract_id 所属合同 id
 * @property {'out'|'in'} direction out 开出（对上）/ in 收到（对下）
 * @property {number} company_id 开票公司（对上）或收票公司（对下）
 * @property {string} invoice_no 发票号码（同一公司内唯一）
 * @property {string} [invoice_date] 开票日期 YYYY-MM-DD
 * @property {string} [invoice_type] 发票类型
 * @property {string} amount 价税合计（两位小数字符串）
 * @property {string} [tax_rate] 税率
 * @property {string} [tax_amount] 税额
 */

/**
 * 计价
 * @typedef {Object} Valuation
 * @property {number} id
 * @property {'up'|'down'} contract_type
 * @property {number} contract_id
 * @property {string} [period_label] 期次或期间，如“2026 年 11 月”
 * @property {string} [valuation_date] 计价日期 YYYY-MM-DD
 * @property {string} amount 本期计价金额（两位小数字符串）
 */

/**
 * 付款（仅对下）
 * @typedef {Object} Payment
 * @property {number} id
 * @property {number} contract_down_id 所属对下合同
 * @property {number} company_id 付款公司（默认等于合同签约公司）
 * @property {string} [pay_date] 付款日期 YYYY-MM-DD
 * @property {string} amount 付款金额（两位小数字符串）
 * @property {string} [pay_method] 付款方式
 * @property {string} [handler] 经办人
 */

/**
 * 欠款书（仅对下）
 * @typedef {Object} Arrears
 * @property {number} id
 * @property {number} contract_down_id 所属对下合同
 * @property {string} arrears_amount 登记的欠款金额（两位小数字符串）
 * @property {string} [confirm_date] 确认日期 YYYY-MM-DD
 * @property {string} [diff_reason] 差异说明（与参考欠款不一致时必填）
 */

/**
 * 附件
 * @typedef {Object} Attachment
 * @property {number} id
 * @property {string} biz_type 挂载业务类型
 * @property {number} biz_id 所属记录 id
 * @property {string} file_name 原始文件名
 * @property {string} [file_ext] 扩展名
 * @property {number} [file_size] 字节数
 * @property {string} [storage_path] 服务器相对路径（不直接暴露给前端下载）
 * @property {string} [created_at] 上传时间
 */

/**
 * 登录用户
 * @typedef {Object} User
 * @property {number} id
 * @property {string} username 用户名（唯一）
 * @property {string} [display_name] 姓名
 * @property {'admin'|'operator'} role 角色
 * @property {string} [status] 启用 / 停用
 */

/**
 * 分页返回
 * @typedef {Object} PageResult
 * @property {Array} list 列表
 * @property {number} total 总数
 * @property {number} page 当前页
 * @property {number} pageSize 每页条数
 */

export {}
