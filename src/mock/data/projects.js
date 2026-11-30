/**
 * Mock 数据：项目（含参与公司）。
 * 与 src/types/index.js 的 Project / ProjectCompany 类型字段一致。
 * 项目在系统里永远只有一条记录，合作关系放在 companies 数组里，
 * 牵头公司排在第一位，role 为 lead 的有且仅有一家。
 */
export const projectsSeed = [
  {
    id: 1,
    code: 'XM-2025-001',
    name: '李沧区市民中心建设项目',
    location: '青岛市李沧区',
    start_date: '2025-03-01',
    status: 'in_progress',
    remark: '区级重点民生项目',
    companies: [
      { project_id: 1, company_id: 1, company_name: '青岛明德建筑工程有限公司', role: 'lead', division: '总承包', join_date: '2025-03-01', status: 'active' }
    ]
  },
  {
    id: 2,
    code: 'XM-2025-002',
    name: '海川·云麓府住宅项目',
    location: '青岛市崂山区',
    start_date: '2025-04-15',
    status: 'in_progress',
    remark: '多公司合作项目：海川牵头，明德参与土建施工',
    companies: [
      { project_id: 2, company_id: 2, company_name: '青岛海川建设集团有限公司', role: 'lead', division: '总承包', join_date: '2025-04-15', status: 'active' },
      { project_id: 2, company_id: 1, company_name: '青岛明德建筑工程有限公司', role: 'partner', division: '土建施工', join_date: '2025-04-15', status: 'active' }
    ]
  },
  {
    id: 3,
    code: 'XM-2025-003',
    name: '西海岸新区医院门诊楼项目',
    location: '青岛市西海岸新区',
    start_date: '2025-05-20',
    status: 'in_progress',
    remark: '多公司合作项目：明德牵头，恒信参与材料供应与幕墙安装',
    companies: [
      { project_id: 3, company_id: 1, company_name: '青岛明德建筑工程有限公司', role: 'lead', division: '总承包', join_date: '2025-05-20', status: 'active' },
      { project_id: 3, company_id: 4, company_name: '青岛恒信建材有限公司', role: 'partner', division: '材料供应与幕墙安装', join_date: '2025-05-20', status: 'active' }
    ]
  },
  {
    id: 4,
    code: 'XM-2024-011',
    name: '城阳区实验小学教学楼改扩建项目',
    location: '青岛市城阳区',
    start_date: '2024-09-01',
    status: 'completed',
    remark: '多公司合作项目：明德牵头，鲁建参与劳务分包，已完工',
    companies: [
      { project_id: 4, company_id: 1, company_name: '青岛明德建筑工程有限公司', role: 'lead', division: '总承包', join_date: '2024-09-01', status: 'active' },
      { project_id: 4, company_id: 3, company_name: '青岛鲁建劳务有限公司', role: 'partner', division: '劳务分包', join_date: '2024-09-01', status: 'active' }
    ]
  },
  {
    id: 5,
    code: 'XM-2025-005',
    name: '崂山区人才公寓项目',
    location: '青岛市崂山区',
    start_date: '2025-06-10',
    status: 'in_progress',
    remark: '',
    companies: [
      { project_id: 5, company_id: 2, company_name: '青岛海川建设集团有限公司', role: 'lead', division: '总承包', join_date: '2025-06-10', status: 'active' }
    ]
  },
  {
    id: 6,
    code: 'XM-2025-006',
    name: '胶州市物流园区仓库项目',
    location: '青岛市胶州市',
    start_date: '2025-08-01',
    status: 'suspended',
    remark: '因业主资金安排暂缓，已停工',
    companies: [
      { project_id: 6, company_id: 1, company_name: '青岛明德建筑工程有限公司', role: 'lead', division: '总承包', join_date: '2025-08-01', status: 'active' }
    ]
  }
]
