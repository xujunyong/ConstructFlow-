/**
 * Mock 数据：计价。
 * 与 src/types/index.js 的 Valuation 类型字段一致。
 * 每期计价金额合计不超过对应合同金额（累计计价超合同金额时由 db.js 打超额标记）。
 */
export const valuationsSeed = [
  // 对上 U1
  { id: 1, contract_type: 'up', contract_id: 1, period_label: '2025 年 3 月', valuation_date: '2025-03-31', amount: '13000000.00' },
  { id: 2, contract_type: 'up', contract_id: 1, period_label: '2025 年 4 月', valuation_date: '2025-04-30', amount: '11000000.00' },
  // 对上 U2
  { id: 3, contract_type: 'up', contract_id: 2, period_label: '2025 年 5 月', valuation_date: '2025-05-31', amount: '32000000.00' },
  { id: 4, contract_type: 'up', contract_id: 2, period_label: '2025 年 6 月', valuation_date: '2025-06-30', amount: '20000000.00' },
  // 对上 U3
  { id: 5, contract_type: 'up', contract_id: 3, period_label: '2025 年 6 月', valuation_date: '2025-06-30', amount: '22000000.00' },
  { id: 6, contract_type: 'up', contract_id: 3, period_label: '2025 年 7 月', valuation_date: '2025-07-31', amount: '16000000.00' },
  // 对上 U4（已结清，计价合计 = 合同金额）
  { id: 7, contract_type: 'up', contract_id: 4, period_label: '2024 年 10 月', valuation_date: '2024-10-31', amount: '10000000.00' },
  { id: 8, contract_type: 'up', contract_id: 4, period_label: '2024 年 12 月', valuation_date: '2024-12-31', amount: '8500000.00' },
  // 对上 U5
  { id: 9, contract_type: 'up', contract_id: 5, period_label: '2025 年 7 月', valuation_date: '2025-07-31', amount: '28000000.00' },
  { id: 10, contract_type: 'up', contract_id: 5, period_label: '2025 年 8 月', valuation_date: '2025-08-31', amount: '22000000.00' },
  // 对上 U6
  { id: 11, contract_type: 'up', contract_id: 6, period_label: '2025 年 8 月', valuation_date: '2025-08-31', amount: '9000000.00' },
  // 对下 D1 诚信劳务：计价 450 万
  { id: 12, contract_type: 'down', contract_id: 1, period_label: '2025 年 4 月', valuation_date: '2025-04-30', amount: '2400000.00' },
  { id: 13, contract_type: 'down', contract_id: 1, period_label: '2025 年 5 月', valuation_date: '2025-05-31', amount: '2100000.00' },
  // 对下 D2 重机租赁：计价 210 万
  { id: 14, contract_type: 'down', contract_id: 2, period_label: '2025 年 4 月', valuation_date: '2025-04-30', amount: '1200000.00' },
  { id: 15, contract_type: 'down', contract_id: 2, period_label: '2025 年 5 月', valuation_date: '2025-05-31', amount: '900000.00' },
  // 对下 D3 鲁青建材：计价 660 万
  { id: 16, contract_type: 'down', contract_id: 3, period_label: '2025 年 4 月', valuation_date: '2025-04-30', amount: '3600000.00' },
  { id: 17, contract_type: 'down', contract_id: 3, period_label: '2025 年 5 月', valuation_date: '2025-05-31', amount: '3000000.00' },
  // 对下 D4 恒信劳务：计价 900 万
  { id: 18, contract_type: 'down', contract_id: 4, period_label: '2025 年 5 月', valuation_date: '2025-05-31', amount: '5000000.00' },
  { id: 19, contract_type: 'down', contract_id: 4, period_label: '2025 年 6 月', valuation_date: '2025-06-30', amount: '4000000.00' },
  // 对下 D5 宏达塔吊：计价 400 万
  { id: 20, contract_type: 'down', contract_id: 5, period_label: '2025 年 5 月', valuation_date: '2025-05-31', amount: '2200000.00' },
  { id: 21, contract_type: 'down', contract_id: 5, period_label: '2025 年 6 月', valuation_date: '2025-06-30', amount: '1800000.00' },
  // 对下 D6 建华混凝土：计价 1550 万
  { id: 22, contract_type: 'down', contract_id: 6, period_label: '2025 年 5 月', valuation_date: '2025-05-31', amount: '8000000.00' },
  { id: 23, contract_type: 'down', contract_id: 6, period_label: '2025 年 6 月', valuation_date: '2025-06-30', amount: '7500000.00' },
  // 对下 D7 鲁信劳务：计价 180 万
  { id: 24, contract_type: 'down', contract_id: 7, period_label: '2025 年 6 月', valuation_date: '2025-06-30', amount: '1800000.00' },
  // 对下 D8 鑫诚劳务：计价 600 万
  { id: 25, contract_type: 'down', contract_id: 8, period_label: '2025 年 6 月', valuation_date: '2025-06-30', amount: '3200000.00' },
  { id: 26, contract_type: 'down', contract_id: 8, period_label: '2025 年 7 月', valuation_date: '2025-07-31', amount: '2800000.00' },
  // 对下 D9 恒通机械：计价 160 万
  { id: 27, contract_type: 'down', contract_id: 9, period_label: '2025 年 6 月', valuation_date: '2025-06-30', amount: '1600000.00' },
  // 对下 D10 金隅幕墙：计价 1120 万
  { id: 28, contract_type: 'down', contract_id: 10, period_label: '2025 年 6 月', valuation_date: '2025-06-30', amount: '6000000.00' },
  { id: 29, contract_type: 'down', contract_id: 10, period_label: '2025 年 7 月', valuation_date: '2025-07-31', amount: '5200000.00' },
  // 对下 D11 城阳劳务：计价 340 万（已结清）
  { id: 30, contract_type: 'down', contract_id: 11, period_label: '2024 年 10 月', valuation_date: '2024-10-31', amount: '1700000.00' },
  { id: 31, contract_type: 'down', contract_id: 11, period_label: '2024 年 11 月', valuation_date: '2024-11-30', amount: '1700000.00' },
  // 对下 D12 城阳建材：计价 520 万（已结清）
  { id: 32, contract_type: 'down', contract_id: 12, period_label: '2024 年 10 月', valuation_date: '2024-10-31', amount: '2600000.00' },
  { id: 33, contract_type: 'down', contract_id: 12, period_label: '2024 年 11 月', valuation_date: '2024-11-30', amount: '2600000.00' },
  // 对下 D13 海川劳务：计价 750 万
  { id: 34, contract_type: 'down', contract_id: 13, period_label: '2025 年 7 月', valuation_date: '2025-07-31', amount: '4000000.00' },
  { id: 35, contract_type: 'down', contract_id: 13, period_label: '2025 年 8 月', valuation_date: '2025-08-31', amount: '3500000.00' },
  // 对下 D14 华强机械：计价 250 万
  { id: 36, contract_type: 'down', contract_id: 14, period_label: '2025 年 7 月', valuation_date: '2025-07-31', amount: '2500000.00' },
  // 对下 D15 金桥建材：计价 1300 万
  { id: 37, contract_type: 'down', contract_id: 15, period_label: '2025 年 7 月', valuation_date: '2025-07-31', amount: '7000000.00' },
  { id: 38, contract_type: 'down', contract_id: 15, period_label: '2025 年 8 月', valuation_date: '2025-08-31', amount: '6000000.00' },
  // 对下 D16 胶州劳务：计价 200 万
  { id: 39, contract_type: 'down', contract_id: 16, period_label: '2025 年 8 月', valuation_date: '2025-08-31', amount: '2000000.00' },
  // 对下 D17 胶州建材：计价 280 万
  { id: 40, contract_type: 'down', contract_id: 17, period_label: '2025 年 8 月', valuation_date: '2025-08-31', amount: '2800000.00' }
]
