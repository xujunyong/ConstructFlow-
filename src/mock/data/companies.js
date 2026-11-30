/**
 * Mock 数据：公司。
 * 与 src/types/index.js 的 Company 类型字段一致。
 * @type {import('@/types/index.js').Company[]}
 */
export const companiesSeed = [
  {
    id: 1,
    code: 'MD-001',
    name: '青岛明德建筑工程有限公司',
    tax_no: '913702027064123456',
    address: '青岛市市北区延吉路 123 号',
    contact_name: '王建国',
    contact_phone: '13805321234',
    bank_name: '青岛银行市北支行',
    bank_account: '802010200001234567',
    status: 'active',
    remark: '牵头公司，常年承接房建总承包项目'
  },
  {
    id: 2,
    code: 'HC-002',
    name: '青岛海川建设集团有限公司',
    tax_no: '913702117064234567',
    address: '青岛市崂山区海尔路 88 号',
    contact_name: '李海川',
    contact_phone: '13905329876',
    bank_name: '建设银行崂山支行',
    bank_account: '371010100001234567',
    status: 'active',
    remark: '总承包一级资质，住宅与公建项目为主'
  },
  {
    id: 3,
    code: 'LJ-003',
    name: '青岛鲁建劳务有限公司',
    tax_no: '913702117064345678',
    address: '青岛市城阳区正阳路 56 号',
    contact_name: '张鲁建',
    contact_phone: '13705324567',
    bank_name: '农业银行城阳支行',
    bank_account: '381010100001234567',
    status: 'active',
    remark: '劳务分包，木工、钢筋工、瓦工班组'
  },
  {
    id: 4,
    code: 'HX-004',
    name: '青岛恒信建材有限公司',
    tax_no: '913702117064456789',
    address: '青岛市西海岸新区香江路 200 号',
    contact_name: '刘恒信',
    contact_phone: '13605325678',
    bank_name: '工商银行黄岛支行',
    bank_account: '381010100001234568',
    status: 'active',
    remark: '建材供应，混凝土、钢材、幕墙材料'
  }
]
