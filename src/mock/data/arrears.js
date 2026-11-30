/**
 * Mock 数据：欠款书（仅对下合同）。
 * 与 src/types/index.js 的 Arrears 类型字段一致。
 * 登记的欠款金额 = 系统参考欠款（累计计价 - 累计付款），按 valuations.js
 * 与 payments.js 的明细逐合同核对过：
 * D1 700000.00、D2 600000.00、D3 1600000.00、D4 2000000.00、D5 800000.00、
 * D6 参考 3500000.00（登记 3400000.00，差 100000.00 元为质量扣款，见 diff_reason）、
 * D7 600000.00、D8 1500000.00、D9 600000.00、D10 2200000.00、
 * D13 1500000.00、D14 500000.00、D15 3000000.00、D16 500000.00、D17 800000.00。
 * D11、D12 已结清（参考欠款 0），不登记欠款书。
 */
export const arrearsSeed = [
  { id: 1, contract_down_id: 1, arrears_amount: '700000.00', confirm_date: '2025-06-05', diff_reason: '' },
  { id: 2, contract_down_id: 2, arrears_amount: '600000.00', confirm_date: '2025-06-05', diff_reason: '' },
  { id: 3, contract_down_id: 3, arrears_amount: '1600000.00', confirm_date: '2025-06-05', diff_reason: '' },
  { id: 4, contract_down_id: 4, arrears_amount: '2000000.00', confirm_date: '2025-07-05', diff_reason: '' },
  { id: 5, contract_down_id: 5, arrears_amount: '800000.00', confirm_date: '2025-07-05', diff_reason: '' },
  { id: 6, contract_down_id: 6, arrears_amount: '3400000.00', confirm_date: '2025-07-05', diff_reason: '其中 100000.00 元为质量扣款，待双方确认' },
  { id: 7, contract_down_id: 7, arrears_amount: '600000.00', confirm_date: '2025-07-05', diff_reason: '' },
  { id: 8, contract_down_id: 8, arrears_amount: '1500000.00', confirm_date: '2025-08-05', diff_reason: '' },
  { id: 9, contract_down_id: 9, arrears_amount: '600000.00', confirm_date: '2025-08-05', diff_reason: '' },
  { id: 10, contract_down_id: 10, arrears_amount: '2200000.00', confirm_date: '2025-08-05', diff_reason: '' },
  { id: 11, contract_down_id: 13, arrears_amount: '1500000.00', confirm_date: '2025-09-05', diff_reason: '' },
  { id: 12, contract_down_id: 14, arrears_amount: '500000.00', confirm_date: '2025-09-05', diff_reason: '' },
  { id: 13, contract_down_id: 15, arrears_amount: '3000000.00', confirm_date: '2025-09-05', diff_reason: '' },
  { id: 14, contract_down_id: 16, arrears_amount: '500000.00', confirm_date: '2025-09-05', diff_reason: '' },
  { id: 15, contract_down_id: 17, arrears_amount: '800000.00', confirm_date: '2025-09-05', diff_reason: '' }
]
