/**
 * Mock 数据：发票（对上、对下共用）。
 * 与 src/types/index.js 的 Invoice 类型字段一致。
 * invoice_no 在同一 company_id 下唯一（后端防重规则的 mock 对照）；
 * direction 由合同类型自动决定：对上 out（开出）、对下 in（收到）。
 * 金额为两位小数字符串；税额按 9% 价税分离估算，仅作展示。
 */
export const invoicesSeed = [
  // 对上 U1 李沧区市民中心（明德开出）
  { id: 1, contract_type: 'up', contract_id: 1, direction: 'out', company_id: 1, company_name: '青岛明德建筑工程有限公司', invoice_no: 'MD-FP-2025-001', invoice_date: '2025-03-15', invoice_type: '增值税专用发票', amount: '12000000.00', tax_rate: '9%', tax_amount: '990825.69' },
  { id: 2, contract_type: 'up', contract_id: 1, direction: 'out', company_id: 1, company_name: '青岛明德建筑工程有限公司', invoice_no: 'MD-FP-2025-002', invoice_date: '2025-04-20', invoice_type: '增值税专用发票', amount: '10000000.00', tax_rate: '9%', tax_amount: '825688.07' },
  // 对上 U2 云麓府（海川、明德联合开出）
  { id: 3, contract_type: 'up', contract_id: 2, direction: 'out', company_id: 2, company_name: '青岛海川建设集团有限公司', invoice_no: 'HC-FP-2025-001', invoice_date: '2025-05-10', invoice_type: '增值税专用发票', amount: '30000000.00', tax_rate: '9%', tax_amount: '2477064.22' },
  { id: 4, contract_type: 'up', contract_id: 2, direction: 'out', company_id: 1, company_name: '青岛明德建筑工程有限公司', invoice_no: 'MD-FP-2025-003', invoice_date: '2025-05-12', invoice_type: '增值税专用发票', amount: '18000000.00', tax_rate: '9%', tax_amount: '1486238.53' },
  // 对上 U3 医院门诊楼（明德开出）
  { id: 5, contract_type: 'up', contract_id: 3, direction: 'out', company_id: 1, company_name: '青岛明德建筑工程有限公司', invoice_no: 'MD-FP-2025-004', invoice_date: '2025-06-15', invoice_type: '增值税专用发票', amount: '20000000.00', tax_rate: '9%', tax_amount: '1651376.15' },
  { id: 6, contract_type: 'up', contract_id: 3, direction: 'out', company_id: 1, company_name: '青岛明德建筑工程有限公司', invoice_no: 'MD-FP-2025-005', invoice_date: '2025-07-10', invoice_type: '增值税专用发票', amount: '15000000.00', tax_rate: '9%', tax_amount: '1238532.11' },
  // 对上 U4 实验小学（明德开出，已结清）
  { id: 7, contract_type: 'up', contract_id: 4, direction: 'out', company_id: 1, company_name: '青岛明德建筑工程有限公司', invoice_no: 'MD-FP-2025-006', invoice_date: '2024-11-05', invoice_type: '增值税专用发票', amount: '9000000.00', tax_rate: '9%', tax_amount: '743119.27' },
  { id: 8, contract_type: 'up', contract_id: 4, direction: 'out', company_id: 1, company_name: '青岛明德建筑工程有限公司', invoice_no: 'MD-FP-2025-007', invoice_date: '2025-01-20', invoice_type: '增值税专用发票', amount: '9500000.00', tax_rate: '9%', tax_amount: '784403.67' },
  // 对上 U5 人才公寓（海川开出）
  { id: 9, contract_type: 'up', contract_id: 5, direction: 'out', company_id: 2, company_name: '青岛海川建设集团有限公司', invoice_no: 'HC-FP-2025-002', invoice_date: '2025-07-15', invoice_type: '增值税专用发票', amount: '25000000.00', tax_rate: '9%', tax_amount: '2064220.18' },
  { id: 10, contract_type: 'up', contract_id: 5, direction: 'out', company_id: 2, company_name: '青岛海川建设集团有限公司', invoice_no: 'HC-FP-2025-003', invoice_date: '2025-08-20', invoice_type: '增值税专用发票', amount: '20000000.00', tax_rate: '9%', tax_amount: '1651376.15' },
  // 对上 U6 物流园区仓库（明德开出）
  { id: 11, contract_type: 'up', contract_id: 6, direction: 'out', company_id: 1, company_name: '青岛明德建筑工程有限公司', invoice_no: 'MD-FP-2025-008', invoice_date: '2025-08-25', invoice_type: '增值税专用发票', amount: '8000000.00', tax_rate: '9%', tax_amount: '660550.46' },
  // 对下 D1 诚信劳务（明德收票）
  { id: 12, contract_type: 'down', contract_id: 1, direction: 'in', company_id: 1, company_name: '青岛明德建筑工程有限公司', invoice_no: 'MD-FP-2025-009', invoice_date: '2025-04-10', invoice_type: '增值税普通发票', amount: '2400000.00', tax_rate: '9%', tax_amount: '198165.14' },
  { id: 13, contract_type: 'down', contract_id: 1, direction: 'in', company_id: 1, company_name: '青岛明德建筑工程有限公司', invoice_no: 'MD-FP-2025-010', invoice_date: '2025-05-12', invoice_type: '增值税普通发票', amount: '2100000.00', tax_rate: '9%', tax_amount: '173394.50' },
  // 对下 D2 重机租赁（明德收票）
  { id: 14, contract_type: 'down', contract_id: 2, direction: 'in', company_id: 1, company_name: '青岛明德建筑工程有限公司', invoice_no: 'MD-FP-2025-011', invoice_date: '2025-04-15', invoice_type: '增值税专用发票', amount: '1200000.00', tax_rate: '9%', tax_amount: '99082.57' },
  { id: 15, contract_type: 'down', contract_id: 2, direction: 'in', company_id: 1, company_name: '青岛明德建筑工程有限公司', invoice_no: 'MD-FP-2025-012', invoice_date: '2025-05-18', invoice_type: '增值税专用发票', amount: '900000.00', tax_rate: '9%', tax_amount: '74311.93' },
  // 对下 D3 鲁青建材（明德收票）
  { id: 16, contract_type: 'down', contract_id: 3, direction: 'in', company_id: 1, company_name: '青岛明德建筑工程有限公司', invoice_no: 'MD-FP-2025-013', invoice_date: '2025-04-08', invoice_type: '增值税专用发票', amount: '3600000.00', tax_rate: '9%', tax_amount: '297247.71' },
  { id: 17, contract_type: 'down', contract_id: 3, direction: 'in', company_id: 1, company_name: '青岛明德建筑工程有限公司', invoice_no: 'MD-FP-2025-014', invoice_date: '2025-05-20', invoice_type: '增值税专用发票', amount: '3000000.00', tax_rate: '9%', tax_amount: '247706.42' },
  // 对下 D4 恒信劳务（海川收票）
  { id: 18, contract_type: 'down', contract_id: 4, direction: 'in', company_id: 2, company_name: '青岛海川建设集团有限公司', invoice_no: 'HC-FP-2025-004', invoice_date: '2025-05-15', invoice_type: '增值税普通发票', amount: '5000000.00', tax_rate: '9%', tax_amount: '412844.04' },
  { id: 19, contract_type: 'down', contract_id: 4, direction: 'in', company_id: 2, company_name: '青岛海川建设集团有限公司', invoice_no: 'HC-FP-2025-005', invoice_date: '2025-06-12', invoice_type: '增值税普通发票', amount: '4000000.00', tax_rate: '9%', tax_amount: '330275.23' },
  // 对下 D5 宏达塔吊（明德收票）
  { id: 20, contract_type: 'down', contract_id: 5, direction: 'in', company_id: 1, company_name: '青岛明德建筑工程有限公司', invoice_no: 'MD-FP-2025-015', invoice_date: '2025-05-20', invoice_type: '增值税专用发票', amount: '2200000.00', tax_rate: '9%', tax_amount: '181651.38' },
  { id: 21, contract_type: 'down', contract_id: 5, direction: 'in', company_id: 1, company_name: '青岛明德建筑工程有限公司', invoice_no: 'MD-FP-2025-016', invoice_date: '2025-06-18', invoice_type: '增值税专用发票', amount: '1800000.00', tax_rate: '9%', tax_amount: '148623.85' },
  // 对下 D6 建华混凝土（海川收票）
  { id: 22, contract_type: 'down', contract_id: 6, direction: 'in', company_id: 2, company_name: '青岛海川建设集团有限公司', invoice_no: 'HC-FP-2025-006', invoice_date: '2025-05-22', invoice_type: '增值税专用发票', amount: '8000000.00', tax_rate: '9%', tax_amount: '660550.46' },
  { id: 23, contract_type: 'down', contract_id: 6, direction: 'in', company_id: 2, company_name: '青岛海川建设集团有限公司', invoice_no: 'HC-FP-2025-007', invoice_date: '2025-06-25', invoice_type: '增值税专用发票', amount: '7500000.00', tax_rate: '9%', tax_amount: '619266.06' },
  // 对下 D7 鲁信劳务（明德收票）
  { id: 24, contract_type: 'down', contract_id: 7, direction: 'in', company_id: 1, company_name: '青岛明德建筑工程有限公司', invoice_no: 'MD-FP-2025-017', invoice_date: '2025-06-10', invoice_type: '增值税普通发票', amount: '1800000.00', tax_rate: '9%', tax_amount: '148623.85' },
  // 对下 D8 鑫诚劳务（明德收票）
  { id: 25, contract_type: 'down', contract_id: 8, direction: 'in', company_id: 1, company_name: '青岛明德建筑工程有限公司', invoice_no: 'MD-FP-2025-018', invoice_date: '2025-06-15', invoice_type: '增值税普通发票', amount: '3200000.00', tax_rate: '9%', tax_amount: '264220.18' },
  { id: 26, contract_type: 'down', contract_id: 8, direction: 'in', company_id: 1, company_name: '青岛明德建筑工程有限公司', invoice_no: 'MD-FP-2025-019', invoice_date: '2025-07-12', invoice_type: '增值税普通发票', amount: '2800000.00', tax_rate: '9%', tax_amount: '231192.66' },
  // 对下 D9 恒通机械（恒信收票）
  { id: 27, contract_type: 'down', contract_id: 9, direction: 'in', company_id: 4, company_name: '青岛恒信建材有限公司', invoice_no: 'HX-FP-2025-001', invoice_date: '2025-06-20', invoice_type: '增值税专用发票', amount: '1600000.00', tax_rate: '9%', tax_amount: '132110.09' },
  // 对下 D10 金隅幕墙（恒信收票）
  { id: 28, contract_type: 'down', contract_id: 10, direction: 'in', company_id: 4, company_name: '青岛恒信建材有限公司', invoice_no: 'HX-FP-2025-002', invoice_date: '2025-06-28', invoice_type: '增值税专用发票', amount: '6000000.00', tax_rate: '9%', tax_amount: '495412.84' },
  { id: 29, contract_type: 'down', contract_id: 10, direction: 'in', company_id: 4, company_name: '青岛恒信建材有限公司', invoice_no: 'HX-FP-2025-003', invoice_date: '2025-07-25', invoice_type: '增值税专用发票', amount: '5200000.00', tax_rate: '9%', tax_amount: '429357.80' },
  // 对下 D11 城阳劳务（鲁建收票）
  { id: 30, contract_type: 'down', contract_id: 11, direction: 'in', company_id: 3, company_name: '青岛鲁建劳务有限公司', invoice_no: 'LJ-FP-2024-001', invoice_date: '2024-10-15', invoice_type: '增值税普通发票', amount: '3400000.00', tax_rate: '9%', tax_amount: '280733.94' },
  // 对下 D12 城阳建材（明德收票）
  { id: 31, contract_type: 'down', contract_id: 12, direction: 'in', company_id: 1, company_name: '青岛明德建筑工程有限公司', invoice_no: 'MD-FP-2025-020', invoice_date: '2024-11-10', invoice_type: '增值税专用发票', amount: '5200000.00', tax_rate: '9%', tax_amount: '429357.80' },
  // 对下 D13 海川劳务（海川收票）
  { id: 32, contract_type: 'down', contract_id: 13, direction: 'in', company_id: 2, company_name: '青岛海川建设集团有限公司', invoice_no: 'HC-FP-2025-008', invoice_date: '2025-07-10', invoice_type: '增值税普通发票', amount: '4000000.00', tax_rate: '9%', tax_amount: '330275.23' },
  { id: 33, contract_type: 'down', contract_id: 13, direction: 'in', company_id: 2, company_name: '青岛海川建设集团有限公司', invoice_no: 'HC-FP-2025-009', invoice_date: '2025-08-12', invoice_type: '增值税普通发票', amount: '3500000.00', tax_rate: '9%', tax_amount: '288990.83' },
  // 对下 D14 华强机械（海川收票）
  { id: 34, contract_type: 'down', contract_id: 14, direction: 'in', company_id: 2, company_name: '青岛海川建设集团有限公司', invoice_no: 'HC-FP-2025-010', invoice_date: '2025-07-18', invoice_type: '增值税专用发票', amount: '2500000.00', tax_rate: '9%', tax_amount: '206422.02' },
  // 对下 D15 金桥建材（海川收票）
  { id: 35, contract_type: 'down', contract_id: 15, direction: 'in', company_id: 2, company_name: '青岛海川建设集团有限公司', invoice_no: 'HC-FP-2025-011', invoice_date: '2025-07-22', invoice_type: '增值税专用发票', amount: '7000000.00', tax_rate: '9%', tax_amount: '577981.65' },
  { id: 36, contract_type: 'down', contract_id: 15, direction: 'in', company_id: 2, company_name: '青岛海川建设集团有限公司', invoice_no: 'HC-FP-2025-012', invoice_date: '2025-08-15', invoice_type: '增值税专用发票', amount: '6000000.00', tax_rate: '9%', tax_amount: '495412.84' },
  // 对下 D16 胶州劳务（明德收票）
  { id: 37, contract_type: 'down', contract_id: 16, direction: 'in', company_id: 1, company_name: '青岛明德建筑工程有限公司', invoice_no: 'MD-FP-2025-021', invoice_date: '2025-08-20', invoice_type: '增值税普通发票', amount: '2000000.00', tax_rate: '9%', tax_amount: '165137.61' },
  // 对下 D17 胶州建材（明德收票）
  { id: 38, contract_type: 'down', contract_id: 17, direction: 'in', company_id: 1, company_name: '青岛明德建筑工程有限公司', invoice_no: 'MD-FP-2025-022', invoice_date: '2025-08-28', invoice_type: '增值税专用发票', amount: '2800000.00', tax_rate: '9%', tax_amount: '231192.66' }
]
