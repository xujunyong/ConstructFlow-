/**
 * Mock 数据：对上合同（与甲方）。
 * 与 src/types/index.js 的 ContractUp / ContractUpCompany 类型字段一致。
 * 金额为两位小数字符串；累计开票、累计计价由 db.js 按发票、计价明细实时汇总，
 * 不在这里手填，避免与明细对不上。
 */
export const contractsUpSeed = [
  {
    id: 1, project_id: 1, client_name: '青岛市李沧区住房和城乡建设局',
    contract_no: 'HT-S-2025-001', contract_name: '李沧区市民中心建设工程施工合同',
    sign_date: '2025-02-20', amount: '48600000.00',
    companies: [{ company_id: 1, company_name: '青岛明德建筑工程有限公司', is_lead_signer: true }]
  },
  {
    id: 2, project_id: 2, client_name: '青岛海川置业有限公司',
    contract_no: 'HT-S-2025-002', contract_name: '海川·云麓府住宅项目施工总承包合同',
    sign_date: '2025-04-08', amount: '126000000.00',
    companies: [
      { company_id: 2, company_name: '青岛海川建设集团有限公司', is_lead_signer: true },
      { company_id: 1, company_name: '青岛明德建筑工程有限公司', is_lead_signer: false }
    ]
  },
  {
    id: 3, project_id: 3, client_name: '青岛西海岸新区卫生健康局',
    contract_no: 'HT-S-2025-003', contract_name: '西海岸新区医院门诊楼施工合同',
    sign_date: '2025-05-10', amount: '72000000.00',
    companies: [{ company_id: 1, company_name: '青岛明德建筑工程有限公司', is_lead_signer: true }]
  },
  {
    id: 4, project_id: 4, client_name: '青岛市城阳区教育和体育局',
    contract_no: 'HT-S-2024-011', contract_name: '城阳区实验小学教学楼改扩建施工合同',
    sign_date: '2024-08-20', amount: '18500000.00',
    companies: [{ company_id: 1, company_name: '青岛明德建筑工程有限公司', is_lead_signer: true }]
  },
  {
    id: 5, project_id: 5, client_name: '青岛崂山人才安居有限公司',
    contract_no: 'HT-S-2025-005', contract_name: '崂山区人才公寓施工总承包合同',
    sign_date: '2025-06-01', amount: '95000000.00',
    companies: [{ company_id: 2, company_name: '青岛海川建设集团有限公司', is_lead_signer: true }]
  },
  {
    id: 6, project_id: 6, client_name: '青岛胶州湾物流发展有限公司',
    contract_no: 'HT-S-2025-006', contract_name: '胶州市物流园区仓库工程施工合同',
    sign_date: '2025-07-22', amount: '32000000.00',
    companies: [{ company_id: 1, company_name: '青岛明德建筑工程有限公司', is_lead_signer: true }]
  }
]
