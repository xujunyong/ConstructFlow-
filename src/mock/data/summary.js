/**
 * Mock 汇总计算：项目汇总、公司汇总。
 * 全部由明细实时汇总，口径与设计文档第 7.5 节、接口 6.4 / 6.3 一致。
 */
import { fromCents, toCents } from '@/utils/money.js'
import {
  activeCompanies, companyById, contractDownTotals, contractUpTotals, db
} from '../db.js'
import { sumAmounts } from '../utils.js'

function zero() {
  return '0.00'
}

function add(a, b) {
  return fromCents((toCents(a) || 0n) + (toCents(b) || 0n))
}

/**
 * 项目汇总：项目总额（对上合同金额之和）+ 按参与公司拆分的五项金额
 * + 未归属金额。拆分规则：对下合同按签约公司归属；对上合同按牵头签约
 * 公司归属（联合签约的金额拆分待确认，先不拆给非牵头签约公司）。
 * 返回里同时给 total / totalAmount、byCompany / companySplits 两套
 * 字段名，与页面已有的容错写法一致。
 */
export function computeProjectSummary(projectId) {
  const project = db.projects.find((p) => p.id === Number(projectId))
  if (!project) return null
  const companies = activeCompanies(project)
  const ups = db.contractsUp.filter((c) => c.project_id === Number(projectId))
  const downs = db.contractsDown.filter((c) => c.project_id === Number(projectId))

  const totalAmount = sumAmounts(ups)
  const byCompany = companies.map((participant) => {
    const companyId = participant.company_id
    const row = {
      company_id: companyId,
      company_name: participant.company_name,
      contractAmount: zero(), invoiceAmount: zero(), valuationAmount: zero(),
      paymentAmount: zero(), arrearsAmount: zero()
    }
    ups.forEach((contract) => {
      const lead = (contract.companies || []).find((c) => c.is_lead_signer)
      if (lead?.company_id === companyId) {
        row.contractAmount = add(row.contractAmount, contract.amount)
      }
      db.invoices
        .filter((i) => i.contract_type === 'up' && i.contract_id === contract.id && i.company_id === companyId)
        .forEach((i) => { row.invoiceAmount = add(row.invoiceAmount, i.amount) })
      db.valuations
        .filter((v) => v.contract_type === 'up' && v.contract_id === contract.id)
        .forEach((v) => {
          // 对上计价不分公司，全部计入牵头签约公司
          if (lead?.company_id === companyId) row.valuationAmount = add(row.valuationAmount, v.amount)
        })
    })
    downs.forEach((contract) => {
      if (contract.company_id !== companyId) return
      row.contractAmount = add(row.contractAmount, contract.amount)
      const totals = contractDownTotals(contract)
      row.invoiceAmount = add(row.invoiceAmount, totals.totalInvoiceAmount)
      row.valuationAmount = add(row.valuationAmount, totals.totalValuationAmount)
      row.paymentAmount = add(row.paymentAmount, totals.totalPaymentAmount)
      row.arrearsAmount = add(row.arrearsAmount, totals.referenceArrears)
    })
    return row
  })

  return {
    project_id: Number(projectId),
    totalAmount,
    total: totalAmount,
    byCompany,
    companySplits: byCompany,
    unallocatedAmount: zero()
  }
}

/**
 * 公司汇总：只统计归属本公司的合同额、已开票、已计价、已付款、欠款。
 * 对上合同按牵头签约公司归属，对下合同按签约公司归属。
 */
export function computeCompanySummary(companyId) {
  const company = companyById(companyId)
  if (!company) return null
  const id = Number(companyId)
  const row = {
    company_id: id,
    company_name: company.name,
    contractAmount: zero(), invoiceAmount: zero(), valuationAmount: zero(),
    paymentAmount: zero(), arrearsAmount: zero()
  }
  db.contractsUp.forEach((contract) => {
    const lead = (contract.companies || []).find((c) => c.is_lead_signer)
    if (lead?.company_id === id) {
      row.contractAmount = add(row.contractAmount, contract.amount)
      row.valuationAmount = add(row.valuationAmount, contractUpTotals(contract).totalValuationAmount)
    }
  })
  db.contractsDown.forEach((contract) => {
    if (contract.company_id !== id) return
    row.contractAmount = add(row.contractAmount, contract.amount)
    const totals = contractDownTotals(contract)
    row.invoiceAmount = add(row.invoiceAmount, totals.totalInvoiceAmount)
    row.valuationAmount = add(row.valuationAmount, totals.totalValuationAmount)
    row.paymentAmount = add(row.paymentAmount, totals.totalPaymentAmount)
    row.arrearsAmount = add(row.arrearsAmount, totals.referenceArrears)
  })
  // 对上发票（开出）按开票公司归属计入；对下收票已在上面对下合同循环里
  // 按合同汇总计过一次，这里不再重复计
  db.invoices
    .filter((i) => i.contract_type === 'up' && i.company_id === id)
    .forEach((i) => { row.invoiceAmount = add(row.invoiceAmount, i.amount) })

  const counts = {
    projectCount: db.projects.filter((p) => activeCompanies(p).some((c) => c.company_id === id)).length,
    cooperativeProjectCount: db.projects.filter((p) => {
      const list = activeCompanies(p)
      return list.length > 1 && list.some((c) => c.company_id === id)
    }).length
  }
  return { ...row, ...counts }
}

/* ---------------- 看板与结算（按明细实时汇总） ---------------- */

function hasContractFile(type, contractId) {
  return db.attachments.some((a) => a.biz_type === (type === 'up' ? 'contract_up' : 'contract_down') && a.biz_id === Number(contractId))
}

function contractFileCount() {
  return db.contractsUp.filter((c) => !hasContractFile('up', c.id)).length
    + db.contractsDown.filter((c) => !hasContractFile('down', c.id)).length
}

/** 结算行：按合同汇总，对上、对下合同各一行 */
export function buildSettlementRows() {
  const rows = []
  db.contractsUp.forEach((contract) => {
    const totals = contractUpTotals(contract)
    const project = db.projects.find((p) => p.id === contract.project_id)
    const lead = (contract.companies || []).find((c) => c.is_lead_signer) || (contract.companies || [])[0]
    const valuationCents = toCents(totals.totalValuationAmount) || 0n
    rows.push({
      id: `up-${contract.id}`,
      contractType: 'up',
      contractId: contract.id,
      projectId: contract.project_id,
      projectName: project?.name || '',
      projectCode: project?.code || '',
      category: '',
      counterpartyName: contract.client_name,
      companyId: lead?.company_id || null,
      companyName: lead?.company_name || '',
      contractNo: contract.contract_no || '',
      contractName: contract.contract_name || '',
      amount: contract.amount,
      totalInvoiceAmount: totals.totalInvoiceAmount,
      totalValuationAmount: totals.totalValuationAmount,
      totalPaymentAmount: '0.00',
      referenceArrears: '0.00',
      arrearsAmount: '0.00',
      hasArrearsRecord: false,
      hasFile: hasContractFile('up', contract.id),
      status: valuationCents > 0n ? 'settled' : 'pending_valuation'
    })
  })
  db.contractsDown.forEach((contract) => {
    const totals = contractDownTotals(contract)
    const project = db.projects.find((p) => p.id === contract.project_id)
    const arrears = db.arrears.filter((a) => a.contract_down_id === contract.id)
    const arrearsAmount = sumAmounts(arrears, 'arrears_amount')
    const valuationCents = toCents(totals.totalValuationAmount) || 0n
    const arrearsCents = toCents(totals.referenceArrears) || 0n
    let status = 'settled'
    if (valuationCents === 0n) status = 'pending_valuation'
    else if (arrearsCents > 0n && !arrears.length) status = 'pending_arrears'
    else if (arrearsCents > 0n) status = 'pending_payment'
    rows.push({
      id: `down-${contract.id}`,
      contractType: 'down',
      contractId: contract.id,
      projectId: contract.project_id,
      projectName: project?.name || '',
      projectCode: project?.code || '',
      category: contract.category,
      counterpartyName: contract.counterparty_name,
      companyId: contract.company_id,
      companyName: contract.company_name || '',
      contractNo: contract.contract_no || '',
      contractName: contract.contract_name || '',
      amount: contract.amount,
      totalInvoiceAmount: totals.totalInvoiceAmount,
      totalValuationAmount: totals.totalValuationAmount,
      totalPaymentAmount: totals.totalPaymentAmount,
      referenceArrears: totals.referenceArrears,
      arrearsAmount,
      hasArrearsRecord: arrears.length > 0,
      hasFile: hasContractFile('down', contract.id),
      status
    })
  })
  return rows
}

function settlementTotals(rows) {
  return {
    totalContractAmount: sumAmounts(rows),
    totalInvoiceAmount: sumAmounts(rows, 'totalInvoiceAmount'),
    totalValuationAmount: sumAmounts(rows, 'totalValuationAmount'),
    totalPaymentAmount: sumAmounts(rows, 'totalPaymentAmount'),
    referenceArrearsTotal: sumAmounts(rows, 'referenceArrears'),
    count: rows.length
  }
}

/** 看板汇总：项目、公司、合同、结算概况 + 待办 + 欠款最多的项目 */
export function computeDashboard() {
  const projects = db.projects
  const rows = buildSettlementRows()
  const totals = settlementTotals(rows)
  const downRows = rows.filter((r) => r.contractType === 'down')
  const pendingValuationCount = rows.filter((r) => r.status === 'pending_valuation').length
  const pendingPaymentCount = downRows.filter((r) => (toCents(r.referenceArrears) || 0n) > 0n).length
  const pendingArrearsCount = downRows.filter((r) => r.status === 'pending_arrears').length
  const arrearsProjectIds = new Set(downRows.filter((r) => (toCents(r.referenceArrears) || 0n) > 0n).map((r) => r.projectId))

  const todos = []
  const pushTodo = (type, title, row, amount) => {
    todos.push({
      id: `${type}:${row.contractType}:${row.contractId}`,
      type,
      title,
      projectId: row.projectId,
      projectName: row.projectName,
      contractId: row.contractId,
      contractType: row.contractType,
      amount: amount || '',
      targetPath: `/contracts/${row.contractType}/${row.contractId}`
    })
  }
  rows.forEach((row) => {
    const name = row.contractName || row.contractNo || row.counterpartyName
    if (!row.hasFile) pushTodo('noFile', `${row.projectName} · ${name} 未上传合同文件`, row, row.amount)
    if ((toCents(row.totalInvoiceAmount) || 0n) === 0n) pushTodo('noInvoice', `${row.projectName} · ${name} 尚未开票`, row, row.amount)
    if (row.status === 'pending_valuation') pushTodo('noValuation', `${row.projectName} · ${name} 待计价`, row, row.amount)
    if (row.contractType === 'down' && (toCents(row.referenceArrears) || 0n) > 0n) {
      pushTodo('pendingPayment', `${row.projectName} · ${name} 待付款 ${row.referenceArrears} 元`, row, row.referenceArrears)
    }
    if (row.status === 'pending_arrears') pushTodo('pendingArrears', `${row.projectName} · ${name} 待登记欠款书`, row, row.referenceArrears)
  })
  const priority = { noFile: 1, pendingArrears: 2, pendingPayment: 3, noInvoice: 4, noValuation: 5 }
  todos.sort((a, b) => priority[a.type] - priority[b.type])

  const arrearsByProject = new Map()
  downRows.forEach((row) => {
    const cents = toCents(row.referenceArrears) || 0n
    if (cents <= 0n) return
    arrearsByProject.set(row.projectId, {
      projectId: row.projectId,
      projectName: row.projectName,
      referenceArrears: add(arrearsByProject.get(row.projectId)?.referenceArrears || '0.00', row.referenceArrears)
    })
  })
  const topArrearsProjects = [...arrearsByProject.values()]
    .sort((a, b) => { const x = toCents(a.referenceArrears) || 0n; const y = toCents(b.referenceArrears) || 0n; return y > x ? 1 : y < x ? -1 : 0 })
    .slice(0, 5)

  return {
    projects: {
      total: projects.length,
      notStarted: projects.filter((p) => p.status === 'not_started').length,
      inProgress: projects.filter((p) => p.status === 'in_progress').length,
      completed: projects.filter((p) => p.status === 'completed').length,
      suspended: projects.filter((p) => p.status === 'suspended').length
    },
    companies: {
      total: db.companies.length,
      active: db.companies.filter((c) => (c.status || 'active') === 'active').length,
      cooperativeProjects: projects.filter((p) => activeCompanies(p).length > 1).length
    },
    contracts: {
      total: db.contractsUp.length + db.contractsDown.length,
      upTotal: db.contractsUp.length,
      downTotal: db.contractsDown.length,
      withoutFile: contractFileCount(),
      withoutInvoiceFile: db.invoices.filter((i) => !db.attachments.some((a) => a.biz_type === 'invoice' && a.biz_id === i.id)).length
    },
    settlement: {
      totalContractAmount: totals.totalContractAmount,
      totalInvoiceAmount: totals.totalInvoiceAmount,
      totalValuationAmount: totals.totalValuationAmount,
      totalPaymentAmount: totals.totalPaymentAmount,
      referenceArrearsTotal: totals.referenceArrearsTotal,
      arrearsProjectCount: arrearsProjectIds.size,
      pendingValuationCount,
      pendingPaymentCount,
      pendingArrearsCount
    },
    todos: todos.slice(0, 20),
    topArrearsProjects
  }
}

/** 结算列表：按项目、公司、状态、类型、类别、关键字筛选，分页返回 + 汇总 */
export function computeSettlements(query = {}) {
  let rows = buildSettlementRows()
  if (query.projectId) rows = rows.filter((r) => r.projectId === Number(query.projectId))
  if (query.companyId) rows = rows.filter((r) => r.companyId === Number(query.companyId))
  if (query.contractType) rows = rows.filter((r) => r.contractType === query.contractType)
  if (query.category) rows = rows.filter((r) => r.category === query.category)
  if (query.status) {
    if (query.status === 'no_file') rows = rows.filter((r) => !r.hasFile)
    else rows = rows.filter((r) => r.status === query.status)
  }
  if (query.keyword) {
    const key = String(query.keyword).trim().toLowerCase()
    rows = rows.filter((r) => [r.projectName, r.contractName, r.contractNo, r.counterpartyName, r.companyName]
      .some((f) => String(f || '').toLowerCase().includes(key)))
  }
  const totals = settlementTotals(rows)
  const page = Math.max(1, Number(query.page) || 1)
  const pageSize = Math.max(1, Number(query.pageSize) || 20)
  return {
    list: rows.slice((page - 1) * pageSize, page * pageSize),
    total: rows.length,
    page,
    pageSize,
    totals
  }
}
