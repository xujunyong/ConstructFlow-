/**
 * Mock 数据：对下合同（人工 labor / 机械 machine / 材料 material）。
 * 与 src/types/index.js 的 ContractDown 类型字段一致。
 * company_id 必须是该项目参与公司之一；累计收票、累计计价、累计付款、
 * 参考欠款由 db.js 按明细实时汇总，不在这里手填。
 */
export const contractsDownSeed = [
  // 项目 1 李沧区市民中心（签约公司：明德）
  { id: 1, project_id: 1, category: 'labor', company_id: 1, company_name: '青岛明德建筑工程有限公司', counterparty_name: '青岛诚信劳务服务有限公司', contract_no: 'HT-X-2025-001', contract_name: '劳务分包合同', sign_date: '2025-03-05', amount: '6800000.00' },
  { id: 2, project_id: 1, category: 'machine', company_id: 1, company_name: '青岛明德建筑工程有限公司', counterparty_name: '青岛重机设备租赁有限公司', contract_no: 'HT-X-2025-002', contract_name: '塔吊及施工电梯租赁合同', sign_date: '2025-03-10', amount: '3200000.00' },
  { id: 3, project_id: 1, category: 'material', company_id: 1, company_name: '青岛明德建筑工程有限公司', counterparty_name: '青岛鲁青建材有限公司', contract_no: 'HT-X-2025-003', contract_name: '钢材及混凝土采购合同', sign_date: '2025-03-12', amount: '9600000.00' },
  // 项目 2 云麓府住宅（签约公司：海川、明德）
  { id: 4, project_id: 2, category: 'labor', company_id: 2, company_name: '青岛海川建设集团有限公司', counterparty_name: '青岛恒信劳务有限公司', contract_no: 'HT-X-2025-004', contract_name: '劳务分包合同', sign_date: '2025-04-20', amount: '12500000.00' },
  { id: 5, project_id: 2, category: 'machine', company_id: 1, company_name: '青岛明德建筑工程有限公司', counterparty_name: '青岛宏达塔吊租赁有限公司', contract_no: 'HT-X-2025-005', contract_name: '塔吊租赁合同', sign_date: '2025-04-25', amount: '5800000.00' },
  { id: 6, project_id: 2, category: 'material', company_id: 2, company_name: '青岛海川建设集团有限公司', counterparty_name: '青岛建华混凝土有限公司', contract_no: 'HT-X-2025-006', contract_name: '商品混凝土采购合同', sign_date: '2025-04-28', amount: '21000000.00' },
  { id: 7, project_id: 2, category: 'labor', company_id: 1, company_name: '青岛明德建筑工程有限公司', counterparty_name: '青岛鲁信建筑劳务有限公司', contract_no: 'HT-X-2025-007', contract_name: '砌筑及抹灰劳务合同', sign_date: '2025-05-06', amount: '4600000.00' },
  // 项目 3 医院门诊楼（签约公司：明德、恒信）
  { id: 8, project_id: 3, category: 'labor', company_id: 1, company_name: '青岛明德建筑工程有限公司', counterparty_name: '青岛鑫诚劳务有限公司', contract_no: 'HT-X-2025-008', contract_name: '劳务分包合同', sign_date: '2025-05-25', amount: '8900000.00' },
  { id: 9, project_id: 3, category: 'machine', company_id: 4, company_name: '青岛恒信建材有限公司', counterparty_name: '青岛恒通机械租赁有限公司', contract_no: 'HT-X-2025-009', contract_name: '施工升降机租赁合同', sign_date: '2025-06-02', amount: '4100000.00' },
  { id: 10, project_id: 3, category: 'material', company_id: 4, company_name: '青岛恒信建材有限公司', counterparty_name: '青岛金隅幕墙工程有限公司', contract_no: 'HT-X-2025-010', contract_name: '幕墙及装饰材料采购合同', sign_date: '2025-06-05', amount: '15800000.00' },
  // 项目 4 实验小学（已完工，签约公司：明德、鲁建）
  { id: 11, project_id: 4, category: 'labor', company_id: 3, company_name: '青岛鲁建劳务有限公司', counterparty_name: '青岛城阳劳务服务队', contract_no: 'HT-X-2024-011', contract_name: '劳务分包合同', sign_date: '2024-09-05', amount: '3400000.00' },
  { id: 12, project_id: 4, category: 'material', company_id: 1, company_name: '青岛明德建筑工程有限公司', counterparty_name: '青岛城阳建材商贸有限公司', contract_no: 'HT-X-2024-012', contract_name: '建材采购合同', sign_date: '2024-09-10', amount: '5200000.00' },
  // 项目 5 人才公寓（签约公司：海川）
  { id: 13, project_id: 5, category: 'labor', company_id: 2, company_name: '青岛海川建设集团有限公司', counterparty_name: '青岛海川劳务有限公司', contract_no: 'HT-X-2025-013', contract_name: '劳务分包合同', sign_date: '2025-06-15', amount: '9800000.00' },
  { id: 14, project_id: 5, category: 'machine', company_id: 2, company_name: '青岛海川建设集团有限公司', counterparty_name: '青岛华强机械租赁有限公司', contract_no: 'HT-X-2025-014', contract_name: '塔吊租赁合同', sign_date: '2025-06-20', amount: '6700000.00' },
  { id: 15, project_id: 5, category: 'material', company_id: 2, company_name: '青岛海川建设集团有限公司', counterparty_name: '青岛金桥建材有限公司', contract_no: 'HT-X-2025-015', contract_name: '钢材采购合同', sign_date: '2025-06-25', amount: '18000000.00' },
  // 项目 6 物流园区仓库（已停工，签约公司：明德）
  { id: 16, project_id: 6, category: 'labor', company_id: 1, company_name: '青岛明德建筑工程有限公司', counterparty_name: '青岛胶州劳务有限公司', contract_no: 'HT-X-2025-016', contract_name: '劳务分包合同', sign_date: '2025-08-05', amount: '5500000.00' },
  { id: 17, project_id: 6, category: 'material', company_id: 1, company_name: '青岛明德建筑工程有限公司', counterparty_name: '青岛胶州建材有限公司', contract_no: 'HT-X-2025-017', contract_name: '钢结构材料采购合同', sign_date: '2025-08-10', amount: '7400000.00' }
]
