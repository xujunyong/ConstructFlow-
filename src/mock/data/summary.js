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
