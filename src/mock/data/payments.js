/**
 * Mock 数据：付款（仅对下合同）。
 * 与 src/types/index.js 的 Payment 类型字段一致。
 * 付款公司默认等于合同签约公司；累计付款不超过对应合同的累计计价
 * （累计付款超累计计价时由 db.js 打超额标记）。
 */
export const paymentsSeed = [
  // D1 诚信劳务：付款 380 万（计价 450 万）
  { id: 1, contract_down_id: 1, company_id: 1, company_name: '青岛明德建筑工程有限公司', pay_date: '2025-04-28', amount: '2000000.00', pay_method: '银行转账', handler: '王建国' },
  { id: 2, contract_down_id: 1, company_id: 1, company_name: '青岛明德建筑工程有限公司', pay_date: '2025-05-30', amount: '1800000.00', pay_method: '银行转账', handler: '王建国' },
  // D2 重机租赁：付款 150 万（计价 210 万）
  { id: 3, contract_down_id: 2, company_id: 1, company_name: '青岛明德建筑工程有限公司', pay_date: '2025-05-20', amount: '1500000.00', pay_method: '银行转账', handler: '王建国' },
  // D3 鲁青建材：付款 500 万（计价 660 万）
  { id: 4, contract_down_id: 3, company_id: 1, company_name: '青岛明德建筑工程有限公司', pay_date: '2025-05-25', amount: '5000000.00', pay_method: '银行转账', handler: '王建国' },
  // D4 恒信劳务：付款 700 万（计价 900 万）
  { id: 5, contract_down_id: 4, company_id: 2, company_name: '青岛海川建设集团有限公司', pay_date: '2025-06-20', amount: '7000000.00', pay_method: '银行转账', handler: '李海川' },
  // D5 宏达塔吊：付款 320 万（计价 400 万）
  { id: 6, contract_down_id: 5, company_id: 1, company_name: '青岛明德建筑工程有限公司', pay_date: '2025-06-22', amount: '3200000.00', pay_method: '银行转账', handler: '王建国' },
  // D6 建华混凝土：付款 1200 万（计价 1550 万）
  { id: 7, contract_down_id: 6, company_id: 2, company_name: '青岛海川建设集团有限公司', pay_date: '2025-06-28', amount: '12000000.00', pay_method: '银行转账', handler: '李海川' },
  // D7 鲁信劳务：付款 120 万（计价 180 万）
  { id: 8, contract_down_id: 7, company_id: 1, company_name: '青岛明德建筑工程有限公司', pay_date: '2025-06-30', amount: '1200000.00', pay_method: '银行转账', handler: '王建国' },
  // D8 鑫诚劳务：付款 450 万（计价 600 万）
  { id: 9, contract_down_id: 8, company_id: 1, company_name: '青岛明德建筑工程有限公司', pay_date: '2025-07-15', amount: '4500000.00', pay_method: '银行转账', handler: '王建国' },
  // D9 恒通机械：付款 100 万（计价 160 万）
  { id: 10, contract_down_id: 9, company_id: 4, company_name: '青岛恒信建材有限公司', pay_date: '2025-07-10', amount: '1000000.00', pay_method: '银行转账', handler: '刘恒信' },
  // D10 金隅幕墙：付款 900 万（计价 1120 万）
  { id: 11, contract_down_id: 10, company_id: 4, company_name: '青岛恒信建材有限公司', pay_date: '2025-07-28', amount: '9000000.00', pay_method: '银行转账', handler: '刘恒信' },
  // D11 城阳劳务：付款 340 万（计价 340 万，已结清）
  { id: 12, contract_down_id: 11, company_id: 3, company_name: '青岛鲁建劳务有限公司', pay_date: '2024-12-10', amount: '3400000.00', pay_method: '银行转账', handler: '张鲁建' },
  // D12 城阳建材：付款 520 万（计价 520 万，已结清）
  { id: 13, contract_down_id: 12, company_id: 1, company_name: '青岛明德建筑工程有限公司', pay_date: '2024-12-15', amount: '5200000.00', pay_method: '银行转账', handler: '王建国' },
  // D13 海川劳务：付款 600 万（计价 750 万）
  { id: 14, contract_down_id: 13, company_id: 2, company_name: '青岛海川建设集团有限公司', pay_date: '2025-08-10', amount: '6000000.00', pay_method: '银行转账', handler: '李海川' },
  // D14 华强机械：付款 200 万（计价 250 万）
  { id: 15, contract_down_id: 14, company_id: 2, company_name: '青岛海川建设集团有限公司', pay_date: '2025-08-12', amount: '2000000.00', pay_method: '银行转账', handler: '李海川' },
  // D15 金桥建材：付款 1000 万（计价 1300 万）
  { id: 16, contract_down_id: 15, company_id: 2, company_name: '青岛海川建设集团有限公司', pay_date: '2025-08-20', amount: '10000000.00', pay_method: '银行转账', handler: '李海川' },
  // D16 胶州劳务：付款 150 万（计价 200 万）
  { id: 17, contract_down_id: 16, company_id: 1, company_name: '青岛明德建筑工程有限公司', pay_date: '2025-08-25', amount: '1500000.00', pay_method: '银行转账', handler: '王建国' },
  // D17 胶州建材：付款 200 万（计价 280 万）
  { id: 18, contract_down_id: 17, company_id: 1, company_name: '青岛明德建筑工程有限公司', pay_date: '2025-08-30', amount: '2000000.00', pay_method: '银行转账', handler: '王建国' }
]
