/**
 * Mock 内存数据库：种子数据的深拷贝，页面刷新即重置。
 * 所有汇总（累计开票、累计计价、累计付款、参考欠款、超额标记）都在这里
 * 按明细实时算出，不存、不手填，与设计文档“汇总不落库”一致。
 */
import { fromCents, toCents } from '@/utils/money.js'
import { companiesSeed } from './data/companies.js'
import { projectsSeed } from './data/projects.js'
import { contractsUpSeed } from './data/contractsUp.js'
import { contractsDownSeed } from './data/contractsDown.js'
import { invoicesSeed } from './data/invoices.js'
import { valuationsSeed } from './data/valuations.js'
import { paymentsSeed } from './data/payments.js'
import { arrearsSeed } from './data/arrears.js'
import { usersSeed } from './data/users.js'
import { attachmentsSeed } from './data/attachments.js'
import { clone, sumAmounts } from './utils.js'

function freshState() {
  return {
    companies: clone(companiesSeed),
    projects: clone(projectsSeed),
    contractsUp: clone(contractsUpSeed),
    contractsDown: clone(contractsDownSeed),
    invoices: clone(invoicesSeed),
    valuations: clone(valuationsSeed),
    payments: clone(paymentsSeed),
    arrears: clone(arrearsSeed),
    users: clone(usersSeed),
    attachments: clone(attachmentsSeed),
    nextId: {
      companies: 100, projects: 100, contractsUp: 100, contractsDown: 100,
      invoices: 100, valuations: 100, payments: 100, arrears: 100,
      users: 100, attachments: 100
    }
  }
}

/** 单例内存状态；刷新页面后模块重新加载，状态回到种子数据 */
export const db = freshState()

export function nextId(table) {
  const id = db.nextId[table]
  db.nextId[table] += 1
  return id
}

export function companyById(id) {
  return db.companies.find((c) => c.id === Number(id)) || null
}

export function companyName(id) {
  return companyById(id)?.name || String(id)
}

export function projectById(id) {
  return db.projects.find((p) => p.id === Number(id)) || null
}

/** 在场参与公司（status 为 active 的），牵头在前 */
export function activeCompanies(project) {
  return (project?.companies || [])
    .filter((c) => c.status !== 'removed')
    .sort((a, b) => (a.role === 'lead' ? -1 : 0) - (b.role === 'lead' ? -1 : 0))
}

export function projectWithCompanies(project) {
  if (!project) return null
  const companies = activeCompanies(project)
  return { ...project, companies, isCooperative: companies.length > 1 }
}

/**
 * 项目行汇总：合同数、合同总额、累计计价、累计付款、参考欠款。
 * 全部按明细实时算，供独立项目列表与公司项目列表共用。
 */
export function projectWithStats(project) {
  const base = projectWithCompanies(project)
  if (!base) return null
  const ups = db.contractsUp.filter((c) => c.project_id === project.id)
  const downs = db.contractsDown.filter((c) => c.project_id === project.id)
  const totalValuationAmount = sumAmounts([
    ...ups.map((c) => ({ amount: contractUpTotals(c).totalValuationAmount })),
    ...downs.map((c) => ({ amount: contractDownTotals(c).totalValuationAmount }))
  ])
  const totalPaymentAmount = sumAmounts(downs.map((c) => ({ amount: contractDownTotals(c).totalPaymentAmount })))
  const referenceArrears = sumAmounts(downs.map((c) => ({ amount: contractDownTotals(c).referenceArrears })))
  return {
    ...base,
    contractCount: ups.length + downs.length,
    upContractCount: ups.length,
    downContractCount: downs.length,
    totalContractAmount: sumAmounts([...ups, ...downs]),
    totalValuationAmount,
    totalPaymentAmount,
    referenceArrears
  }
}

export function companyProjectCounts(companyId) {
  const joined = db.projects.filter((p) =>
    activeCompanies(p).some((c) => c.company_id === Number(companyId))
  )
  return {
    projectCount: joined.length,
    cooperativeProjectCount: joined.filter((p) => activeCompanies(p).length > 1).length
  }
}

export function companyWithCounts(company) {
  return { ...company, ...companyProjectCounts(company.id) }
}

function sumBy(items, field = 'amount') {
  return sumAmounts(items, field)
}

function over(total, limit) {
  const t = toCents(total)
  const l = toCents(limit)
  return t !== null && l !== null && t > l
}

/** 对上合同汇总：累计开票、累计计价、超额标记 */
export function contractUpTotals(contract) {
  const invoices = db.invoices.filter((i) => i.contract_type === 'up' && i.contract_id === contract.id)
  const valuations = db.valuations.filter((v) => v.contract_type === 'up' && v.contract_id === contract.id)
  const totalInvoiceAmount = sumBy(invoices)
  const totalValuationAmount = sumBy(valuations)
  return {
    totalInvoiceAmount,
    totalValuationAmount,
    overInvoice: over(totalInvoiceAmount, contract.amount),
    overValuation: over(totalValuationAmount, contract.amount)
  }
}

/** 对下合同汇总：累计收票、累计计价、累计付款、参考欠款、超额标记 */
export function contractDownTotals(contract) {
  const invoices = db.invoices.filter((i) => i.contract_type === 'down' && i.contract_id === contract.id)
  const valuations = db.valuations.filter((v) => v.contract_type === 'down' && v.contract_id === contract.id)
  const payments = db.payments.filter((p) => p.contract_down_id === contract.id)
  const totalInvoiceAmount = sumBy(invoices)
  const totalValuationAmount = sumBy(valuations)
  const totalPaymentAmount = sumBy(payments)
  const referenceArrears = fromCents((toCents(totalValuationAmount) || 0n) - (toCents(totalPaymentAmount) || 0n))
  return {
    totalInvoiceAmount,
    totalValuationAmount,
    totalPaymentAmount,
    referenceArrears,
    overInvoice: over(totalInvoiceAmount, contract.amount),
    overValuation: over(totalValuationAmount, contract.amount),
    overPayment: over(totalPaymentAmount, totalValuationAmount)
  }
}

export function enrichContractUp(contract) {
  if (!contract) return null
  return {
    ...contract,
    companies: (contract.companies || []).map((c) => ({
      ...c,
      company_name: c.company_name || companyName(c.company_id)
    })),
    ...contractUpTotals(contract)
  }
}

export function enrichContractDown(contract) {
  if (!contract) return null
  return {
    ...contract,
    company_name: contract.company_name || companyName(contract.company_id),
    ...contractDownTotals(contract)
  }
}
