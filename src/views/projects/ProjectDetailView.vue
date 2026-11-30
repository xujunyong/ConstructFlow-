<template>
  <div v-loading="loading">
    <el-card style="margin-bottom: 16px">
      <template #header>
        <div class="card-header">
          <span>{{ project.name }}（{{ project.code }}）· {{ PROJECT_STATUS_LABEL[project.status] || project.status }}</span>
          <el-button @click="goBack">返回</el-button>
        </div>
      </template>
      <p>所在地：{{ project.location || '—' }}　开工日期：{{ project.start_date || '—' }}</p>
      <div class="participants">
        <span>参与公司：</span>
        <el-tag
          v-for="c in project.companies || []"
          :key="c.company_id"
          :type="c.role === 'lead' ? 'success' : 'info'"
          style="margin-right: 8px"
        >
          {{ c.role === 'lead' ? '[牵头]' : '' }}{{ c.company_name }}{{ c.division ? `（${c.division}）` : '' }}
        </el-tag>
        <el-button type="primary" size="small" @click="participantDialog = true">管理参与公司</el-button>
      </div>
    </el-card>

    <el-card style="margin-bottom: 16px">
      <template #header>
        <div class="card-header">
          <span>对上合同（甲方）</span>
          <span>
            <el-select v-model="companyFilter" placeholder="按签约公司筛选" clearable style="width: 200px" @change="loadContracts">
              <el-option v-for="c in project.companies || []" :key="c.company_id" :label="c.company_name" :value="c.company_id" />
            </el-select>
            <el-button type="primary" @click="openUpDialog" style="margin-left: 8px">新增对上合同</el-button>
          </span>
        </div>
      </template>
      <el-empty v-if="upContracts.length === 0" description="暂无合同" />
      <el-table v-else :data="upContracts" @row-click="(row) => router.push(`/contracts/up/${row.id}`)">
        <el-table-column prop="client_name" label="甲方" />
        <el-table-column label="签约公司">
          <template #default="{ row }">{{ (row.companies || []).map((c) => c.company_name).join('、') || row.company_name || '—' }}</template>
        </el-table-column>
        <el-table-column label="合同金额" width="140" align="right">
          <template #default="{ row }">{{ formatMoney(row.amount) }}</template>
        </el-table-column>
        <el-table-column label="已开票" width="140" align="right">
          <template #default="{ row }">{{ formatMoney(row.totalInvoiceAmount) }}</template>
        </el-table-column>
        <el-table-column label="已计价" width="140" align="right">
          <template #default="{ row }">{{ formatMoney(row.totalValuationAmount) }}</template>
        </el-table-column>
        <el-table-column label="合同文件" width="240">
          <template #default="{ row }">
            <template v-if="filesFor('contract_up', row.id).length">
              <el-button
                v-for="file in filesFor('contract_up', row.id)"
                :key="file.id"
                link type="primary"
                :title="file.file_name"
                @click.stop="downloadFile(file)"
              >{{ file.file_name }}</el-button>
            </template>
            <el-tooltip v-else content="未上传合同文件" placement="top">
              <el-button link disabled @click.stop>下载</el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-card style="margin-bottom: 16px">
      <template #header>
        <div class="card-header"><span>对下合同（人工 / 机械 / 材料）</span>
          <el-button type="primary" @click="openDownDialog">新增对下合同</el-button>
        </div>
      </template>
      <div v-for="category in CONTRACT_CATEGORIES" :key="category.value" style="margin-bottom: 16px">
        <h4>{{ category.label }}组</h4>
        <el-empty v-if="(downByCategory[category.value] || []).length === 0" description="暂无合同" />
        <el-table v-else :data="downByCategory[category.value]" @row-click="(row) => router.push(`/contracts/down/${row.id}`)">
          <el-table-column prop="counterparty_name" label="签约方" />
          <el-table-column prop="company_name" label="签约公司" />
          <el-table-column label="合同金额" width="140" align="right">
            <template #default="{ row }">{{ formatMoney(row.amount) }}</template>
          </el-table-column>
          <el-table-column label="已计价" width="140" align="right">
            <template #default="{ row }">{{ formatMoney(row.totalValuationAmount) }}</template>
          </el-table-column>
          <el-table-column label="已付款" width="140" align="right">
            <template #default="{ row }">{{ formatMoney(row.totalPaymentAmount) }}</template>
          </el-table-column>
          <el-table-column label="欠款" width="140" align="right">
            <template #default="{ row }">{{ formatMoney(row.referenceArrears) }}</template>
          </el-table-column>
          <el-table-column label="合同文件" width="240">
            <template #default="{ row }">
              <template v-if="filesFor('contract_down', row.id).length">
                <el-button
                  v-for="file in filesFor('contract_down', row.id)"
                  :key="file.id"
                  link type="primary"
                  :title="file.file_name"
                  @click.stop="downloadFile(file)"
                >{{ file.file_name }}</el-button>
              </template>
              <el-tooltip v-else content="未上传合同文件" placement="top">
                <el-button link disabled @click.stop>下载</el-button>
              </el-tooltip>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-card>

    <el-card>
      <template #header><span>汇总（后端汇总接口返回，前端不自行加总）</span></template>
      <el-empty v-if="!summary" description="暂无汇总数据" />
      <div v-else>
        <p>项目总额：{{ formatMoney(summary.totalAmount ?? summary.total) }}</p>
        <el-table :data="summary.byCompany || summary.companySplits || []" style="width: 100%">
          <el-table-column prop="company_name" label="公司" />
          <el-table-column label="合同额" align="right"><template #default="{ row }">{{ formatMoney(row.contractAmount) }}</template></el-table-column>
          <el-table-column label="已开票" align="right"><template #default="{ row }">{{ formatMoney(row.invoiceAmount) }}</template></el-table-column>
          <el-table-column label="已计价" align="right"><template #default="{ row }">{{ formatMoney(row.valuationAmount) }}</template></el-table-column>
          <el-table-column label="已付款" align="right"><template #default="{ row }">{{ formatMoney(row.paymentAmount) }}</template></el-table-column>
          <el-table-column label="欠款" align="right"><template #default="{ row }">{{ formatMoney(row.arrearsAmount) }}</template></el-table-column>
        </el-table>
        <p v-if="summary.unallocatedAmount">未归属金额：{{ formatMoney(summary.unallocatedAmount) }}，请补录归属</p>
      </div>
    </el-card>

    <el-dialog v-model="participantDialog" title="管理参与公司" width="720px">
      <el-table :data="project.companies || []" style="width: 100%">
        <el-table-column prop="company_name" label="公司" />
        <el-table-column label="角色" width="100">
          <template #default="{ row }">{{ row.role === 'lead' ? '牵头' : '参与' }}</template>
        </el-table-column>
        <el-table-column prop="division" label="分工" />
        <el-table-column label="操作" width="280">
          <template #default="{ row }">
            <el-button v-if="row.role !== 'lead'" link type="primary" @click="handleSetLead(row)">设为牵头</el-button>
            <el-button link type="primary" @click="openEditDivision(row)">改分工</el-button>
            <el-button link type="danger" @click="handleRemove(row)">移出</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div v-if="removeBlocked.length" style="margin-top: 12px">
        <el-alert type="error" title="该公司在本项目下已有业务记录，不能直接移出，请先处理以下记录：" :closable="false" />
        <el-table :data="removeBlocked" style="margin-top: 8px">
          <el-table-column prop="type" label="类型" />
          <el-table-column prop="name" label="记录" />
          <el-table-column prop="count" label="数量" />
        </el-table>
      </div>
      <div style="margin-top: 16px; display: flex; gap: 8px">
        <el-select v-model="newParticipantId" placeholder="选择要添加的公司" style="flex: 1">
          <el-option v-for="c in allCompanies" :key="c.id" :label="c.name" :value="c.id" />
        </el-select>
        <el-input v-model="newDivision" placeholder="分工" style="flex: 1" />
        <el-button type="primary" @click="handleAddParticipant">添加</el-button>
      </div>
      <el-dialog v-model="divisionDialog" title="修改分工" width="420px" append-to-body>
        <el-input v-model="divisionForm.division" placeholder="分工内容" />
        <template #footer>
          <el-button @click="divisionDialog = false">取消</el-button>
          <el-button type="primary" @click="saveDivision">保存</el-button>
        </template>
      </el-dialog>
    </el-dialog>

    <el-dialog v-model="upDialog" title="新增对上合同" width="560px">
      <el-form :model="upForm" :rules="contractRules" ref="upFormRef" label-width="110px">
        <el-form-item label="甲方名称" prop="client_name"><el-input v-model="upForm.client_name" /></el-form-item>
        <el-form-item label="签约公司" prop="companyIds">
          <el-select v-model="upForm.companyIds" multiple style="width: 100%">
            <el-option v-for="c in project.companies || []" :key="c.company_id" :label="c.company_name" :value="c.company_id" />
          </el-select>
        </el-form-item>
        <el-form-item label="牵头签约公司" prop="leadSignerId">
          <el-select v-model="upForm.leadSignerId" style="width: 100%">
            <el-option v-for="id in upForm.companyIds" :key="id" :label="companyNameById(id)" :value="id" />
          </el-select>
        </el-form-item>
        <el-form-item label="合同编号" prop="contract_no"><el-input v-model="upForm.contract_no" /></el-form-item>
        <el-form-item label="合同名称" prop="contract_name"><el-input v-model="upForm.contract_name" /></el-form-item>
        <el-form-item label="签约日期" prop="sign_date"><el-date-picker v-model="upForm.sign_date" type="date" value-format="YYYY-MM-DD" /></el-form-item>
        <el-form-item label="合同金额" prop="amount"><MoneyInput v-model="upForm.amount" /></el-form-item>
        <el-form-item label="合同文件">
          <PendingFilePicker v-model="pendingUpFiles" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="upDialog = false">取消</el-button>
        <el-button type="primary" @click="saveUpContract">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="downDialog" title="新增对下合同" width="560px">
      <el-form :model="downForm" :rules="contractRules" ref="downFormRef" label-width="110px">
        <el-form-item label="类别" prop="category">
          <el-select v-model="downForm.category" style="width: 100%">
            <el-option v-for="c in CONTRACT_CATEGORIES" :key="c.value" :label="c.label" :value="c.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="签约公司" prop="company_id">
          <el-select v-model="downForm.company_id" style="width: 100%">
            <el-option v-for="c in project.companies || []" :key="c.company_id" :label="c.company_name" :value="c.company_id" />
          </el-select>
        </el-form-item>
        <el-form-item label="签约方" prop="counterparty_name"><el-input v-model="downForm.counterparty_name" /></el-form-item>
        <el-form-item label="合同编号" prop="contract_no"><el-input v-model="downForm.contract_no" /></el-form-item>
        <el-form-item label="合同名称" prop="contract_name"><el-input v-model="downForm.contract_name" /></el-form-item>
        <el-form-item label="签约日期" prop="sign_date"><el-date-picker v-model="downForm.sign_date" type="date" value-format="YYYY-MM-DD" /></el-form-item>
        <el-form-item label="合同金额" prop="amount"><MoneyInput v-model="downForm.amount" /></el-form-item>
        <el-form-item label="合同文件">
          <PendingFilePicker v-model="pendingDownFiles" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="downDialog = false">取消</el-button>
        <el-button type="primary" @click="saveDownContract">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { listCompanies } from '@/api/companies.js'
import { createContractDown, createContractUp, listProjectContracts } from '@/api/contracts.js'
import { listAttachments } from '@/api/attachments.js'
import {
  addProjectCompany, changeProjectLead, getProject, getProjectSummary,
  removeProjectCompany, updateProjectCompany
} from '@/api/projects.js'
import MoneyInput from '@/components/MoneyInput.vue'
import PendingFilePicker from '@/components/PendingFilePicker.vue'
import { downloadAttachmentFile, uploadContractFiles } from '@/utils/attachment.js'
import { CONTRACT_CATEGORIES, PROJECT_STATUS_LABEL } from '@/constants/index.js'
import { formatMoney } from '@/utils/money.js'

const route = useRoute()
const router = useRouter()
const projectId = Number(route.params.projectId)
const project = ref({})
const loading = ref(false)
const upContracts = ref([])
const downContracts = ref([])
const contractFiles = ref({})
const pendingUpFiles = ref([])
const pendingDownFiles = ref([])
const summary = ref(null)
const companyFilter = ref('')
const allCompanies = ref([])
const participantDialog = ref(false)
const removeBlocked = ref([])
const newParticipantId = ref(null)
const newDivision = ref('')
const divisionDialog = ref(false)
const divisionForm = reactive({ companyId: null, division: '' })
const upDialog = ref(false)
const downDialog = ref(false)
const upFormRef = ref(null)
const downFormRef = ref(null)
const upForm = reactive({ client_name: '', companyIds: [], leadSignerId: null, contract_no: '', contract_name: '', sign_date: '', amount: '' })
const downForm = reactive({ category: 'labor', company_id: null, counterparty_name: '', contract_no: '', contract_name: '', sign_date: '', amount: '' })
const contractRules = {
  client_name: [{ required: true, message: '请输入甲方名称', trigger: 'blur' }],
  counterparty_name: [{ required: true, message: '请输入签约方', trigger: 'blur' }],
  amount: [{ required: true, message: '请输入合同金额', trigger: 'blur' }]
}

const downByCategory = computed(() => {
  const grouped = { labor: [], machine: [], material: [] }
  downContracts.value.forEach((item) => {
    if (grouped[item.category]) grouped[item.category].push(item)
  })
  return grouped
})

function companyNameById(id) {
  return (project.value.companies || []).find((c) => c.company_id === id)?.company_name || String(id)
}

async function load() {
  loading.value = true
  try {
    project.value = await getProject(projectId)
    await loadContracts()
    summary.value = await getProjectSummary(projectId).catch(() => null)
  } catch (error) {
    ElMessage.error(error?.message || '加载项目详情失败')
  } finally {
    loading.value = false
  }
}

async function loadContracts() {
  try {
    const data = await listProjectContracts(projectId, { companyId: companyFilter.value || undefined })
    upContracts.value = data?.up || data?.upContracts || []
    downContracts.value = data?.down || data?.downContracts || []
    await loadContractFiles()
  } catch (error) {
    ElMessage.error(error?.message || '加载合同列表失败')
  }
}

/**
 * 每个合同已上传的合同文件：走已有的附件列表接口按合同取，
 * 供列表里的下载按钮用；取不到时该合同按“未上传合同文件”展示。
 */
async function loadContractFiles() {
  const map = {}
  const jobs = []
  upContracts.value.forEach((row) => {
    jobs.push(loadOneContractFiles('contract_up', row.id, map))
  })
  downContracts.value.forEach((row) => {
    jobs.push(loadOneContractFiles('contract_down', row.id, map))
  })
  await Promise.all(jobs)
  contractFiles.value = map
}

async function loadOneContractFiles(bizType, contractId, map) {
  try {
    const data = await listAttachments({ bizType, bizId: contractId })
    map[`${bizType}:${contractId}`] = Array.isArray(data) ? data : data?.list || []
  } catch {
    map[`${bizType}:${contractId}`] = []
  }
}

function filesFor(bizType, contractId) {
  return contractFiles.value[`${bizType}:${contractId}`] || []
}

async function downloadFile(file) {
  try {
    await downloadAttachmentFile(file)
  } catch (error) {
    ElMessage.error(error?.message || '下载失败')
  }
}

function goBack() {
  router.back()
}

async function handleAddParticipant() {
  if (!newParticipantId.value) return ElMessage.error('请选择要添加的公司')
  try {
    await addProjectCompany(projectId, { company_id: newParticipantId.value, role: 'partner', division: newDivision.value })
    ElMessage.success('添加成功')
    newParticipantId.value = null
    newDivision.value = ''
    await load()
  } catch (error) {
    ElMessage.error(error?.message || '添加失败')
  }
}

async function handleSetLead(row) {
  try {
    await changeProjectLead(projectId, { company_id: row.company_id })
    ElMessage.success('牵头公司已更换')
    await load()
  } catch (error) {
    ElMessage.error(error?.message || '更换牵头失败')
  }
}

function openEditDivision(row) {
  divisionForm.companyId = row.company_id
  divisionForm.division = row.division || ''
  divisionDialog.value = true
}

async function saveDivision() {
  try {
    await updateProjectCompany(projectId, divisionForm.companyId, { division: divisionForm.division })
    ElMessage.success('保存成功')
    divisionDialog.value = false
    await load()
  } catch (error) {
    ElMessage.error(error?.message || '保存失败')
  }
}

async function handleRemove(row) {
  removeBlocked.value = []
  try {
    await removeProjectCompany(projectId, row.company_id)
    ElMessage.success('已移出')
    await load()
  } catch (error) {
    const list = error?.payload?.data?.list || error?.payload?.data?.items || error?.response?.data?.data?.list
    if (error?.code === 409 || error?.response?.status === 409) {
      removeBlocked.value = Array.isArray(list) ? list : [{ type: '业务记录', name: error?.message || '该公司在本项目下有业务记录', count: '' }]
      ElMessage.error('不能直接移出，清单已列在弹窗里')
    } else {
      ElMessage.error(error?.message || '移出失败')
    }
  }
}

function openUpDialog() {
  Object.assign(upForm, { client_name: '', companyIds: [], leadSignerId: null, contract_no: '', contract_name: '', sign_date: '', amount: '' })
  pendingUpFiles.value = []
  upDialog.value = true
}

async function saveUpContract() {
  await upFormRef.value?.validate()
  try {
    // 先建合同，拿到合同 id 后再上传已选文件；合同没建成就不会上传文件
    const created = await createContractUp({
      project_id: projectId,
      client_name: upForm.client_name,
      contract_no: upForm.contract_no,
      contract_name: upForm.contract_name,
      sign_date: upForm.sign_date,
      amount: upForm.amount,
      companies: upForm.companyIds.map((id) => ({ company_id: id, is_lead_signer: id === upForm.leadSignerId }))
    })
    const result = await uploadContractFiles('contract_up', created?.id, pendingUpFiles.value)
    if (result.failed.length) {
      ElMessage.warning(`合同已创建，但 ${result.failed.length} 个文件上传失败：${result.failed.map((f) => f.file_name).join('、')}，请到合同详情页补传`)
    } else if (result.uploaded.length) {
      ElMessage.success(`新建对上合同成功，已上传 ${result.uploaded.length} 个合同文件`)
    } else {
      ElMessage.success('新建对上合同成功')
    }
    pendingUpFiles.value = []
    upDialog.value = false
    await loadContracts()
  } catch (error) {
    ElMessage.error(error?.message || '保存失败')
  }
}

function openDownDialog() {
  Object.assign(downForm, { category: 'labor', company_id: null, counterparty_name: '', contract_no: '', contract_name: '', sign_date: '', amount: '' })
  pendingDownFiles.value = []
  downDialog.value = true
}

async function saveDownContract() {
  await downFormRef.value?.validate()
  try {
    // 先建合同，拿到合同 id 后再上传已选文件；合同没建成就不会上传文件
    const created = await createContractDown({ project_id: projectId, ...downForm })
    const result = await uploadContractFiles('contract_down', created?.id, pendingDownFiles.value)
    if (result.failed.length) {
      ElMessage.warning(`合同已创建，但 ${result.failed.length} 个文件上传失败：${result.failed.map((f) => f.file_name).join('、')}，请到合同详情页补传`)
    } else if (result.uploaded.length) {
      ElMessage.success(`新建对下合同成功，已上传 ${result.uploaded.length} 个合同文件`)
    } else {
      ElMessage.success('新建对下合同成功')
    }
    pendingDownFiles.value = []
    downDialog.value = false
    await loadContracts()
  } catch (error) {
    ElMessage.error(error?.message || '保存失败')
  }
}

onMounted(async () => {
  const companies = await listCompanies({ pageSize: 100 }).catch(() => null)
  allCompanies.value = companies?.list || []
  await load()
})
</script>

<style scoped>
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.participants {
  margin-top: 8px;
}
</style>
