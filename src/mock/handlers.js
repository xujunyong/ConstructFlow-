/**
 * Mock 处理器：按设计文档第 6 章接口清单模拟后端。
 * 只被 src/utils/request.js 的 mock 适配器调用，业务页面和 api 模块
 * 不直接引用本文件、不判断 mock 开关。
 */
import { ALLOWED_FILE_EXTENSIONS, MAX_FILE_SIZE } from '@/constants/index.js'
import {
  activeCompanies, companyById, companyWithCounts, contractDownTotals, db,
  enrichContractDown, enrichContractUp, nextId, projectById, projectWithCompanies,
  projectWithStats
} from './db.js'
import { computeCompanySummary, computeDashboard, computeProjectSummary, computeSettlements } from './data/summary.js'
import { badRequest, conflict, forbidden, notFound, unauthorized } from './errors.js'
import { toPublicUser } from './data/users.js'
import {
  clone, filterKeyword, paginate, parseBody, toNumber, usernameFromAuthHeader
} from './utils.js'

/* ---------------- 查找与校验 ---------------- */

function requireCompany(id) {
  const company = companyById(id)
  if (!company) throw notFound('公司不存在')
  return company
}

function requireProject(id) {
  const project = projectById(id)
  if (!project) throw notFound('项目不存在')
  return project
}

function requireContractUp(id) {
  const contract = db.contractsUp.find((c) => c.id === Number(id))
  if (!contract) throw notFound('对上合同不存在')
  return contract
}

function requireContractDown(id) {
  const contract = db.contractsDown.find((c) => c.id === Number(id))
  if (!contract) throw notFound('对下合同不存在')
  return contract
}

function requireParticipant(project, companyId) {
  const found = activeCompanies(project).find((c) => c.company_id === Number(companyId))
  if (!found) throw badRequest('签约公司必须是本项目在场参与公司')
  return found
}

/** 发票号在同一公司内唯一；重复时返回已登记的合同信息供前端提示跳转 */
function checkInvoiceDuplicate(companyId, invoiceNo, excludeId = null) {
  if (!invoiceNo) return
  const dup = db.invoices.find(
    (i) => i.company_id === Number(companyId) && i.invoice_no === invoiceNo && i.id !== excludeId
  )
  if (!dup) return
  const contract = dup.contract_type === 'up'
    ? db.contractsUp.find((c) => c.id === dup.contract_id)
    : db.contractsDown.find((c) => c.id === dup.contract_id)
  throw conflict(`该公司下已存在发票号 ${invoiceNo}`, {
    contractId: dup.contract_id,
    contractType: dup.contract_type,
    contractName: contract?.contract_name || contract?.contract_no || ''
  })
}

/** 移出参与公司时的拦截清单：该公司在本项目下的合同、发票、付款 */
function removeBlockedList(projectId, companyId) {
  const id = Number(companyId)
  const list = []
  const ups = db.contractsUp.filter(
    (c) => c.project_id === Number(projectId) && (c.companies || []).some((s) => s.company_id === id)
  )
  if (ups.length) {
    list.push({ type: '对上合同', name: ups.map((c) => c.contract_name || c.contract_no).join('、'), count: ups.length })
  }
  const downs = db.contractsDown.filter((c) => c.project_id === Number(projectId) && c.company_id === id)
  if (downs.length) {
    list.push({ type: '对下合同', name: downs.map((c) => c.contract_name || c.contract_no).join('、'), count: downs.length })
  }
  const downIds = downs.map((c) => c.id)
  const upIds = ups.map((c) => c.id)
  const invoices = db.invoices.filter(
    (i) => i.company_id === id && (
      (i.contract_type === 'up' && upIds.includes(i.contract_id)) ||
      (i.contract_type === 'down' && downIds.includes(i.contract_id))
    )
  )
  if (invoices.length) list.push({ type: '发票', name: invoices.map((i) => i.invoice_no).join('、'), count: invoices.length })
  const payments = db.payments.filter((p) => p.company_id === id && downIds.includes(p.contract_down_id))
  if (payments.length) list.push({ type: '付款', name: `共 ${payments.length} 笔`, count: payments.length })
  return list
}

/** 删除合同前：名下明细数量，供前端先提示 */
function contractDetailCounts(type, id) {
  const list = []
  const invoices = db.invoices.filter((i) => i.contract_type === type && i.contract_id === Number(id))
  if (invoices.length) list.push({ type: '发票', name: `共 ${invoices.length} 张`, count: invoices.length })
  const valuations = db.valuations.filter((v) => v.contract_type === type && v.contract_id === Number(id))
  if (valuations.length) list.push({ type: '计价', name: `共 ${valuations.length} 期`, count: valuations.length })
  if (type === 'down') {
    const payments = db.payments.filter((p) => p.contract_down_id === Number(id))
    if (payments.length) list.push({ type: '付款', name: `共 ${payments.length} 笔`, count: payments.length })
    const arrears = db.arrears.filter((a) => a.contract_down_id === Number(id))
    if (arrears.length) list.push({ type: '欠款书', name: `共 ${arrears.length} 份`, count: arrears.length })
  }
  return list
}

/* ---------------- 登录与用户 ---------------- */

function login({ body }) {
  const user = db.users.find((u) => u.username === body.username)
  if (!user || user.password !== body.password) throw unauthorized()
  if (user.status === 'disabled') throw forbidden('账号已停用')
  return { token: `mock-token-${user.username}`, user: toPublicUser(user) }
}

function fetchMe({ config }) {
  const username = usernameFromAuthHeader(config.headers)
  const user = db.users.find((u) => u.username === username)
  if (!user) throw unauthorized('登录已失效，请重新登录')
  return { user: toPublicUser(user) }
}

function listUsers({ query }) {
  const list = filterKeyword(db.users.map(toPublicUser), query.keyword, ['username', 'display_name'])
  return paginate(list, query)
}

function createUser({ body }) {
  if (!body.username) throw badRequest('用户名必填')
  if (db.users.some((u) => u.username === body.username)) throw conflict(`用户名 ${body.username} 已存在`)
  const user = {
    id: nextId('users'),
    username: body.username,
    display_name: body.display_name || body.username,
    role: body.role || 'operator',
    status: body.status || 'active',
    password: body.password || '123456'
  }
  db.users.push(user)
  return toPublicUser(user)
}

function updateUser({ params, body }) {
  const user = db.users.find((u) => u.id === Number(params.id))
  if (!user) throw notFound('用户不存在')
  Object.assign(user, {
    display_name: body.display_name ?? user.display_name,
    role: body.role ?? user.role,
    status: body.status ?? user.status
  })
  return toPublicUser(user)
}

/* ---------------- 公司 ---------------- */

function listCompanies({ query }) {
  let list = db.companies.map(companyWithCounts)
  if (query.status) list = list.filter((c) => (c.status || 'active') === query.status)
  list = filterKeyword(list, query.keyword, ['code', 'name'])
  return paginate(list, query)
}

function createCompany({ body }) {
  if (!body.code) throw badRequest('公司编号必填')
  if (!body.name) throw badRequest('公司名称必填')
  if (db.companies.some((c) => c.code === body.code)) throw conflict(`公司编号 ${body.code} 已存在`)
  const company = { id: nextId('companies'), status: 'active', ...body }
  db.companies.push(company)
  return companyWithCounts(company)
}

function getCompany({ params }) {
  return companyWithCounts(requireCompany(params.id))
}

function updateCompany({ params, body }) {
  const company = requireCompany(params.id)
  if (body.code && body.code !== company.code && db.companies.some((c) => c.code === body.code)) {
    throw conflict(`公司编号 ${body.code} 已存在`)
  }
  Object.assign(company, body)
  return companyWithCounts(company)
}

function deleteCompany({ params }) {
  const company = requireCompany(params.id)
  const projects = db.projects.filter((p) =>
    activeCompanies(p).some((c) => c.company_id === company.id)
  )
  if (projects.length) {
    throw conflict(`该公司参与了 ${projects.length} 个项目，不能删除`, {
      projectCount: projects.length,
      projects: projects.map((p) => ({ id: p.id, name: p.name }))
    })
  }
  db.companies = db.companies.filter((c) => c.id !== company.id)
  return { success: true }
}

function listCompanyProjects({ params, query }) {
  const company = requireCompany(params.id)
  let list = db.projects
    .filter((p) => activeCompanies(p).some((c) => c.company_id === company.id))
    .map(projectWithStats)
  if (query.status) list = list.filter((p) => p.status === query.status)
  return paginate(list, query)
}

function getCompanySummary({ params }) {
  const summary = computeCompanySummary(params.id)
  if (!summary) throw notFound('公司不存在')
  return summary
}

/* ---------------- 项目与参与公司 ---------------- */

function normalizeParticipants(project, body) {
  let input = body.companies || []
  if (!input.length && body.leadCompanyId) {
    input = [{ company_id: body.leadCompanyId, role: 'lead' }]
  }
  if (!input.length) throw badRequest('至少选择一家参与公司')
  const leadCount = input.filter((c) => c.role === 'lead').length
  if (leadCount > 1) throw badRequest('牵头公司只能指定一家')
  return input.map((item, index) => {
    const company = companyById(item.company_id)
    if (!company) throw badRequest(`公司 ${item.company_id} 不存在`)
    return {
      project_id: project.id,
      company_id: company.id,
      company_name: company.name,
      role: item.role || (leadCount === 0 && index === 0 ? 'lead' : 'partner'),
      division: item.division || '',
      share_type: item.share_type || '',
      share_value: item.share_value || '',
      join_date: project.start_date || new Date().toISOString().slice(0, 10),
      status: 'active'
    }
  })
}

function createProject({ body }) {
  if (!body.name) throw badRequest('项目名称必填')
  const project = {
    id: nextId('projects'),
    code: body.code || `XM-${new Date().getFullYear()}-${String(db.projects.length + 1).padStart(3, '0')}`,
    name: body.name,
    location: body.location || '',
    start_date: body.start_date || '',
    status: body.status || 'in_progress',
    remark: body.remark || '',
    companies: []
  }
  project.companies = normalizeParticipants(project, body)
  db.projects.push(project)
  return projectWithCompanies(project)
}

function getProject({ params }) {
  return projectWithCompanies(requireProject(params.id))
}

function updateProject({ params, body }) {
  const project = requireProject(params.id)
  Object.assign(project, {
    code: body.code ?? project.code,
    name: body.name ?? project.name,
    location: body.location ?? project.location,
    start_date: body.start_date ?? project.start_date,
    status: body.status ?? project.status,
    remark: body.remark ?? project.remark
  })
  return projectWithCompanies(project)
}

function addProjectCompany({ params, body }) {
  const project = requireProject(params.id)
  const company = requireCompany(body.company_id)
  const existing = (project.companies || []).find((c) => c.company_id === company.id)
  if (existing?.status === 'active') throw conflict('该公司已是本项目参与公司')
  if (body.role === 'lead') {
    project.companies.forEach((c) => { if (c.status === 'active') c.role = 'partner' })
  }
  if (existing) {
    Object.assign(existing, {
      role: body.role || 'partner', division: body.division || existing.division || '', status: 'active'
    })
  } else {
    project.companies.push({
      project_id: project.id, company_id: company.id, company_name: company.name,
      role: body.role || 'partner', division: body.division || '',
      share_type: body.share_type || '', share_value: body.share_value || '',
      join_date: new Date().toISOString().slice(0, 10), status: 'active'
    })
  }
  return projectWithCompanies(project)
}

function updateProjectCompany({ params, body }) {
  const project = requireProject(params.id)
  const participant = activeCompanies(project).find((c) => c.company_id === Number(params.companyId))
  if (!participant) throw notFound('该公司不是本项目在场参与公司')
  Object.assign(participant, {
    division: body.division ?? participant.division,
    share_type: body.share_type ?? participant.share_type,
    share_value: body.share_value ?? participant.share_value
  })
  return projectWithCompanies(project)
}

function changeProjectLead({ params, body }) {
  const project = requireProject(params.id)
  const newLeadId = Number(body.company_id ?? body.leadCompanyId ?? body.newLeadId)
  const participant = activeCompanies(project).find((c) => c.company_id === newLeadId)
  if (!participant) throw badRequest('新牵头公司必须是本项目在场参与公司')
  project.companies.forEach((c) => {
    if (c.status === 'active') c.role = c.company_id === newLeadId ? 'lead' : 'partner'
  })
  return projectWithCompanies(project)
}

function removeProjectCompany({ params }) {
  const project = requireProject(params.id)
  const participant = activeCompanies(project).find((c) => c.company_id === Number(params.companyId))
  if (!participant) throw notFound('该公司不是本项目在场参与公司')
  const blocked = removeBlockedList(project.id, participant.company_id)
  if (blocked.length) {
    throw conflict('该公司在本项目下已有业务记录，不能直接移出', { list: blocked })
  }
  participant.status = 'removed'
  return projectWithCompanies(project)
}

function getProjectSummary({ params }) {
  const summary = computeProjectSummary(params.id)
  if (!summary) throw notFound('项目不存在')
  return summary
}

/* ---------------- 独立项目列表 / 看板 / 结算 ---------------- */

function listProjects({ query }) {
  let list = db.projects.map(projectWithStats)
  if (query.status) list = list.filter((p) => p.status === query.status)
  if (query.companyId) {
    list = list.filter((p) => activeCompanies(p).some((c) => c.company_id === Number(query.companyId)))
  }
  list = filterKeyword(list, query.keyword, ['code', 'name', 'location'])
  return paginate(list, query)
}

function getDashboard() {
  return computeDashboard()
}

function listSettlements({ query }) {
  return computeSettlements(query)
}

/* ---------------- 合同 ---------------- */

function listProjectContracts({ params, query }) {
  const project = requireProject(params.id)
  let ups = db.contractsUp
    .filter((c) => c.project_id === project.id)
    .map(enrichContractUp)
  let downs = db.contractsDown
    .filter((c) => c.project_id === project.id)
    .map(enrichContractDown)
  if (query.companyId) {
    const companyId = Number(query.companyId)
    ups = ups.filter((c) => (c.companies || []).some((s) => s.company_id === companyId))
    downs = downs.filter((c) => c.company_id === companyId)
  }
  if (query.category) downs = downs.filter((c) => c.category === query.category)
  return { up: ups, down: downs }
}

function createContractUp({ body }) {
  const project = requireProject(body.project_id)
  if (!body.client_name) throw badRequest('甲方名称必填')
  if (!body.amount) throw badRequest('合同金额必填')
  const signerIds = body.companies?.map((c) => c.company_id)
    ?? body.companyIds ?? []
  if (!signerIds.length) throw badRequest('至少选择一家签约公司')
  signerIds.forEach((id) => requireParticipant(project, id))
  const leadId = body.leadSignerId ?? body.companies?.find((c) => c.is_lead_signer)?.company_id ?? signerIds[0]
  if (!signerIds.includes(Number(leadId))) throw badRequest('牵头签约公司必须在签约公司里')
  const contract = {
    id: nextId('contractsUp'),
    project_id: project.id,
    client_name: body.client_name,
    contract_no: body.contract_no || '',
    contract_name: body.contract_name || '',
    sign_date: body.sign_date || '',
    amount: body.amount,
    companies: signerIds.map((id) => ({
      company_id: Number(id),
      company_name: companyById(id)?.name || String(id),
      is_lead_signer: Number(id) === Number(leadId)
    }))
  }
  db.contractsUp.push(contract)
  return enrichContractUp(contract)
}

function createContractDown({ body }) {
  const project = requireProject(body.project_id)
  if (!['labor', 'machine', 'material'].includes(body.category)) throw badRequest('对下合同类别只能是人工、机械、材料之一')
  requireParticipant(project, body.company_id)
  if (!body.counterparty_name) throw badRequest('签约方必填')
  if (!body.amount) throw badRequest('合同金额必填')
  const contract = {
    id: nextId('contractsDown'),
    project_id: project.id,
    category: body.category,
    company_id: Number(body.company_id),
    company_name: companyById(body.company_id)?.name || '',
    counterparty_name: body.counterparty_name,
    contract_no: body.contract_no || '',
    contract_name: body.contract_name || '',
    sign_date: body.sign_date || '',
    amount: body.amount
  }
  db.contractsDown.push(contract)
  return enrichContractDown(contract)
}

function updateContractUp({ params, body }) {
  const contract = requireContractUp(params.id)
  if (body.companies?.length) {
    const project = requireProject(contract.project_id)
    body.companies.forEach((c) => requireParticipant(project, c.company_id))
    contract.companies = body.companies.map((c) => ({
      company_id: Number(c.company_id),
      company_name: companyById(c.company_id)?.name || String(c.company_id),
      is_lead_signer: Boolean(c.is_lead_signer)
    }))
  }
  Object.assign(contract, {
    client_name: body.client_name ?? contract.client_name,
    contract_no: body.contract_no ?? contract.contract_no,
    contract_name: body.contract_name ?? contract.contract_name,
    sign_date: body.sign_date ?? contract.sign_date,
    amount: body.amount ?? contract.amount
  })
  return enrichContractUp(contract)
}

function updateContractDown({ params, body }) {
  const contract = requireContractDown(params.id)
  if (body.company_id) {
    requireParticipant(requireProject(contract.project_id), body.company_id)
    contract.company_id = Number(body.company_id)
    contract.company_name = companyById(body.company_id)?.name || ''
  }
  Object.assign(contract, {
    category: body.category ?? contract.category,
    counterparty_name: body.counterparty_name ?? contract.counterparty_name,
    contract_no: body.contract_no ?? contract.contract_no,
    contract_name: body.contract_name ?? contract.contract_name,
    sign_date: body.sign_date ?? contract.sign_date,
    amount: body.amount ?? contract.amount
  })
  return enrichContractDown(contract)
}

function deleteContract(type, id) {
  const counts = contractDetailCounts(type, id)
  if (counts.length) {
    throw conflict('该合同名下已有明细记录，不能直接删除', { list: counts })
  }
  if (type === 'up') db.contractsUp = db.contractsUp.filter((c) => c.id !== Number(id))
  else db.contractsDown = db.contractsDown.filter((c) => c.id !== Number(id))
  return { success: true }
}

/* ---------------- 发票、计价、付款、欠款书 ---------------- */

function contractByType(type, id) {
  return type === 'up' ? requireContractUp(id) : requireContractDown(id)
}

function listInvoices({ params, query }) {
  const contract = contractByType(params.type, params.id)
  const list = db.invoices
    .filter((i) => i.contract_type === params.type && i.contract_id === contract.id)
    .map((i) => ({ ...i, company_name: i.company_name || companyById(i.company_id)?.name || '' }))
  return paginate(list, query)
}

function createInvoice({ params, body }) {
  const contract = contractByType(params.type, params.id)
  if (!body.invoice_no) throw badRequest('发票号必填')
  if (!body.amount) throw badRequest('发票金额必填')
  const companyId = Number(body.company_id) || (
    params.type === 'up'
      ? (contract.companies || []).find((c) => c.is_lead_signer)?.company_id
      : contract.company_id
  )
  if (!companyId) throw badRequest('开票公司必填')
  checkInvoiceDuplicate(companyId, body.invoice_no)
  const invoice = {
    id: nextId('invoices'),
    contract_type: params.type,
    contract_id: contract.id,
    direction: params.type === 'up' ? 'out' : 'in',
    company_id: companyId,
    company_name: companyById(companyId)?.name || '',
    invoice_no: body.invoice_no,
    invoice_date: body.invoice_date || '',
    invoice_type: body.invoice_type || '',
    amount: body.amount,
    tax_rate: body.tax_rate || '',
    tax_amount: body.tax_amount || ''
  }
  db.invoices.push(invoice)
  return invoice
}

function updateInvoice({ params, body }) {
  const invoice = db.invoices.find((i) => i.id === Number(params.id))
  if (!invoice) throw notFound('发票不存在')
  const companyId = Number(body.company_id) || invoice.company_id
  checkInvoiceDuplicate(companyId, body.invoice_no ?? invoice.invoice_no, invoice.id)
  Object.assign(invoice, {
    invoice_no: body.invoice_no ?? invoice.invoice_no,
    invoice_date: body.invoice_date ?? invoice.invoice_date,
    company_id: companyId,
    company_name: companyById(companyId)?.name || invoice.company_name,
    invoice_type: body.invoice_type ?? invoice.invoice_type,
    amount: body.amount ?? invoice.amount,
    tax_rate: body.tax_rate ?? invoice.tax_rate,
    tax_amount: body.tax_amount ?? invoice.tax_amount
  })
  return invoice
}

function deleteInvoice({ params }) {
  if (!db.invoices.some((i) => i.id === Number(params.id))) throw notFound('发票不存在')
  db.invoices = db.invoices.filter((i) => i.id !== Number(params.id))
  return { success: true }
}

function listValuations({ params, query }) {
  contractByType(params.type, params.id)
  const list = db.valuations.filter((v) => v.contract_type === params.type && v.contract_id === Number(params.id))
  return paginate(list, query)
}

function createValuation({ params, body }) {
  contractByType(params.type, params.id)
  if (!body.amount) throw badRequest('计价金额必填')
  const valuation = {
    id: nextId('valuations'),
    contract_type: params.type,
    contract_id: Number(params.id),
    period_label: body.period_label || '',
    valuation_date: body.valuation_date || '',
    amount: body.amount
  }
  db.valuations.push(valuation)
  return valuation
}

function updateValuation({ params, body }) {
  const valuation = db.valuations.find((v) => v.id === Number(params.id))
  if (!valuation) throw notFound('计价记录不存在')
  Object.assign(valuation, {
    period_label: body.period_label ?? valuation.period_label,
    valuation_date: body.valuation_date ?? valuation.valuation_date,
    amount: body.amount ?? valuation.amount
  })
  return valuation
}

function deleteValuation({ params }) {
  const valuation = db.valuations.find((v) => v.id === Number(params.id))
  if (!valuation) throw notFound('计价记录不存在')
  if (valuation.contract_type === 'down') {
    const hasArrears = db.arrears.some((a) => a.contract_down_id === valuation.contract_id)
    if (hasArrears) throw conflict('该合同已登记欠款书，计价不能删除')
  }
  db.valuations = db.valuations.filter((v) => v.id !== valuation.id)
  return { success: true }
}

function listPayments({ params, query }) {
  requireContractDown(params.id)
  const list = db.payments
    .filter((p) => p.contract_down_id === Number(params.id))
    .map((p) => ({ ...p, company_name: p.company_name || companyById(p.company_id)?.name || '' }))
  return paginate(list, query)
}

function createPayment({ params, body }) {
  const contract = requireContractDown(params.id)
  if (!body.amount) throw badRequest('付款金额必填')
  const companyId = Number(body.company_id) || contract.company_id
  const payment = {
    id: nextId('payments'),
    contract_down_id: contract.id,
    company_id: companyId,
    company_name: companyById(companyId)?.name || '',
    pay_date: body.pay_date || '',
    amount: body.amount,
    pay_method: body.pay_method || '',
    handler: body.handler || ''
  }
  db.payments.push(payment)
  return payment
}

function updatePayment({ params, body }) {
  const payment = db.payments.find((p) => p.id === Number(params.id))
  if (!payment) throw notFound('付款记录不存在')
  const companyId = Number(body.company_id) || payment.company_id
  Object.assign(payment, {
    company_id: companyId,
    company_name: companyById(companyId)?.name || payment.company_name,
    pay_date: body.pay_date ?? payment.pay_date,
    amount: body.amount ?? payment.amount,
    pay_method: body.pay_method ?? payment.pay_method,
    handler: body.handler ?? payment.handler
  })
  return payment
}

function deletePayment({ params }) {
  if (!db.payments.some((p) => p.id === Number(params.id))) throw notFound('付款记录不存在')
  db.payments = db.payments.filter((p) => p.id !== Number(params.id))
  return { success: true }
}

function listArrears({ params, query }) {
  const contract = requireContractDown(params.id)
  const list = db.arrears.filter((a) => a.contract_down_id === contract.id)
  return { ...paginate(list, query), referenceArrears: contractDownTotals(contract).referenceArrears }
}

function checkArrearsDiff(contractId, amount, diffReason) {
  const contract = requireContractDown(contractId)
  const reference = contractDownTotals(contract).referenceArrears
  if (amount !== reference && !(diffReason || '').trim()) {
    throw badRequest(`登记金额 ${amount} 与系统参考欠款 ${reference} 不一致时，差异说明必填`)
  }
}

function createArrears({ params, body }) {
  if (!body.arrears_amount) throw badRequest('欠款金额必填')
  checkArrearsDiff(params.id, body.arrears_amount, body.diff_reason)
  const record = {
    id: nextId('arrears'),
    contract_down_id: Number(params.id),
    arrears_amount: body.arrears_amount,
    confirm_date: body.confirm_date || '',
    diff_reason: body.diff_reason || ''
  }
  db.arrears.push(record)
  return record
}

function updateArrears({ params, body }) {
  const record = db.arrears.find((a) => a.id === Number(params.id))
  if (!record) throw notFound('欠款书不存在')
  const amount = body.arrears_amount ?? record.arrears_amount
  checkArrearsDiff(record.contract_down_id, amount, body.diff_reason ?? record.diff_reason)
  Object.assign(record, {
    arrears_amount: amount,
    confirm_date: body.confirm_date ?? record.confirm_date,
    diff_reason: body.diff_reason ?? record.diff_reason
  })
  return record
}

function deleteArrears({ params }) {
  if (!db.arrears.some((a) => a.id === Number(params.id))) throw notFound('欠款书不存在')
  db.arrears = db.arrears.filter((a) => a.id !== Number(params.id))
  return { success: true }
}

/* ---------------- 附件与搜索 ---------------- */

function listAttachments({ query }) {
  const bizType = query.bizType || query.biz_type
  const bizId = toNumber(query.bizId ?? query.biz_id)
  let list = db.attachments
  if (bizType) list = list.filter((a) => a.biz_type === bizType)
  if (bizId !== null) list = list.filter((a) => a.biz_id === bizId)
  return paginate(list, query)
}

function uploadAttachment({ body }) {
  const form = body instanceof FormData ? body : null
  if (!form) throw badRequest('请上传文件')
  const file = form.get('file')
  if (!file || !file.name) throw badRequest('请上传文件')
  const ext = file.name.split('.').pop()?.toLowerCase() || ''
  if (!ALLOWED_FILE_EXTENSIONS.includes(ext)) throw badRequest(`不支持的文件格式：${ext}`)
  if (file.size > MAX_FILE_SIZE) throw badRequest('文件超过 20 MB 上限')
  const record = {
    id: nextId('attachments'),
    biz_type: form.get('bizType') || '',
    biz_id: toNumber(form.get('bizId'), 0),
    file_name: file.name,
    file_ext: ext,
    file_size: file.size,
    created_at: new Date().toISOString().slice(0, 19).replace('T', ' ')
  }
  db.attachments.push(record)
  return record
}

function downloadAttachment({ params }) {
  const record = db.attachments.find((a) => a.id === Number(params.id))
  if (!record) throw notFound('附件不存在')
  // Mock 不存真实文件：返回一段占位文本，供前端触发浏览器下载
  return new Blob(
    [`Mock 附件占位文件\n文件名：${record.file_name}\n业务：${record.biz_type} / ${record.biz_id}\n（Mock 模式下不保存真实文件内容）\n`],
    { type: 'text/plain;charset=utf-8' }
  )
}

function deleteAttachment({ params }) {
  if (!db.attachments.some((a) => a.id === Number(params.id))) throw notFound('附件不存在')
  db.attachments = db.attachments.filter((a) => a.id !== Number(params.id))
  return { success: true }
}

function search({ query }) {
  const keyword = String(query.keyword || '').trim().toLowerCase()
  if (!keyword) return { companies: [], projects: [], contractsUp: [], contractsDown: [] }
  return {
    companies: db.companies.filter((c) => c.name.toLowerCase().includes(keyword) || c.code.toLowerCase().includes(keyword)),
    projects: db.projects.filter((p) => p.name.toLowerCase().includes(keyword) || p.code.toLowerCase().includes(keyword)),
    contractsUp: db.contractsUp.filter((c) => c.client_name.toLowerCase().includes(keyword) || (c.contract_no || '').toLowerCase().includes(keyword)).map(enrichContractUp),
    contractsDown: db.contractsDown.filter((c) => c.counterparty_name.toLowerCase().includes(keyword) || (c.contract_no || '').toLowerCase().includes(keyword)).map(enrichContractDown)
  }
}

/* ---------------- 路由表 ---------------- */

const routes = [
  { method: 'POST', pattern: '/auth/login', handler: login },
  { method: 'GET', pattern: '/auth/me', handler: fetchMe },
  { method: 'GET', pattern: '/search', handler: search },
  { method: 'GET', pattern: '/dashboard', handler: getDashboard },
  { method: 'GET', pattern: '/settlements', handler: listSettlements },
  { method: 'GET', pattern: '/projects', handler: listProjects },
  { method: 'GET', pattern: '/users', handler: listUsers },
  { method: 'POST', pattern: '/users', handler: createUser },
  { method: 'PUT', pattern: '/users/:id', handler: updateUser },
  { method: 'GET', pattern: '/companies/:id/projects', handler: listCompanyProjects },
  { method: 'GET', pattern: '/companies/:id/summary', handler: getCompanySummary },
  { method: 'GET', pattern: '/companies/:id', handler: getCompany },
  { method: 'PUT', pattern: '/companies/:id', handler: updateCompany },
  { method: 'DELETE', pattern: '/companies/:id', handler: deleteCompany },
  { method: 'GET', pattern: '/companies', handler: listCompanies },
  { method: 'POST', pattern: '/companies', handler: createCompany },
  { method: 'POST', pattern: '/projects/:id/companies', handler: addProjectCompany },
  { method: 'PUT', pattern: '/projects/:id/companies/:companyId', handler: updateProjectCompany },
  { method: 'POST', pattern: '/projects/:id/lead', handler: changeProjectLead },
  { method: 'DELETE', pattern: '/projects/:id/companies/:companyId', handler: removeProjectCompany },
  { method: 'GET', pattern: '/projects/:id/summary', handler: getProjectSummary },
  { method: 'GET', pattern: '/projects/:id/contracts', handler: listProjectContracts },
  { method: 'GET', pattern: '/projects/:id', handler: getProject },
  { method: 'PUT', pattern: '/projects/:id', handler: updateProject },
  { method: 'POST', pattern: '/projects', handler: createProject },
  { method: 'POST', pattern: '/contracts/up', handler: createContractUp },
  { method: 'POST', pattern: '/contracts/down', handler: createContractDown },
  { method: 'GET', pattern: '/contracts/up/:id', handler: ({ params }) => enrichContractUp(requireContractUp(params.id)) },
  { method: 'GET', pattern: '/contracts/down/:id', handler: ({ params }) => enrichContractDown(requireContractDown(params.id)) },
  { method: 'PUT', pattern: '/contracts/up/:id', handler: updateContractUp },
  { method: 'PUT', pattern: '/contracts/down/:id', handler: updateContractDown },
  { method: 'DELETE', pattern: '/contracts/up/:id', handler: ({ params }) => deleteContract('up', params.id) },
  { method: 'DELETE', pattern: '/contracts/down/:id', handler: ({ params }) => deleteContract('down', params.id) },
  { method: 'GET', pattern: '/contracts/:type/:id/invoices', handler: listInvoices },
  { method: 'POST', pattern: '/contracts/:type/:id/invoices', handler: createInvoice },
  { method: 'PUT', pattern: '/invoices/:id', handler: updateInvoice },
  { method: 'DELETE', pattern: '/invoices/:id', handler: deleteInvoice },
  { method: 'GET', pattern: '/contracts/:type/:id/valuations', handler: listValuations },
  { method: 'POST', pattern: '/contracts/:type/:id/valuations', handler: createValuation },
  { method: 'PUT', pattern: '/valuations/:id', handler: updateValuation },
  { method: 'DELETE', pattern: '/valuations/:id', handler: deleteValuation },
  { method: 'GET', pattern: '/contracts/down/:id/payments', handler: listPayments },
  { method: 'POST', pattern: '/contracts/down/:id/payments', handler: createPayment },
  { method: 'PUT', pattern: '/payments/:id', handler: updatePayment },
  { method: 'DELETE', pattern: '/payments/:id', handler: deletePayment },
  { method: 'GET', pattern: '/contracts/down/:id/arrears', handler: listArrears },
  { method: 'POST', pattern: '/contracts/down/:id/arrears', handler: createArrears },
  { method: 'PUT', pattern: '/arrears/:id', handler: updateArrears },
  { method: 'DELETE', pattern: '/arrears/:id', handler: deleteArrears },
  { method: 'POST', pattern: '/attachments', handler: uploadAttachment },
  { method: 'GET', pattern: '/attachments/:id/download', handler: downloadAttachment },
  { method: 'GET', pattern: '/attachments', handler: listAttachments },
  { method: 'DELETE', pattern: '/attachments/:id', handler: deleteAttachment }
]

function matchRoute(method, path) {
  const segments = path.split('/').filter(Boolean)
  for (const route of routes) {
    if (route.method !== method) continue
    const parts = route.pattern.split('/').filter(Boolean)
    if (parts.length !== segments.length) continue
    const params = {}
    let matched = true
    parts.forEach((part, index) => {
      if (part.startsWith(':')) params[part.slice(1)] = decodeURIComponent(segments[index])
      else if (part !== segments[index]) matched = false
    })
    if (matched) return { handler: route.handler, params }
  }
  return null
}

/**
 * Mock 请求总入口（只被 request.js 的适配器调用）。
 * 返回 handler 的数据；下载接口返回 Blob；未匹配到的接口抛 404。
 */
export function handleMockRequest(method, url, params, data, config) {
  const path = String(url || '').split('?')[0].replace(/^\/api/, '').replace(/\/$/, '') || '/'
  const matched = matchRoute(method.toUpperCase(), path)
  if (!matched) throw notFound(`Mock 未实现接口：${method.toUpperCase()} ${path}`)
  return matched.handler({
    params: matched.params,
    query: params || {},
    body: parseBody(data),
    config
  })
}
