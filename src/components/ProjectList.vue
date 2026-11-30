<template>
  <!--
    项目列表（共用组件）：独立项目列表页 /projects 与公司项目列表页
    /companies/:companyId/projects 共用这一份，不复制两份。
    companyId 为空时展示全部项目并可按参与公司筛选；传入 companyId 时
    只展示该公司的项目，新增项目默认带上这家公司。
  -->
  <div>
    <div class="cf-stat-grid">
      <StatCard label="项目总数" :value="total" unit="个" />
      <StatCard label="在建项目" :value="inProgressCount" unit="个" />
      <StatCard label="已完工" :value="completedCount" unit="个" />
      <StatCard label="合作项目" :value="cooperativeCount" unit="个" hint="多家公司合作的项目" />
    </div>

    <el-card class="cf-card" shadow="never">
      <div class="cf-toolbar" style="margin-bottom: 16px">
        <el-input v-model="keyword" placeholder="按编号 / 名称 / 所在地搜索" style="width: 240px" clearable @keyup.enter="load" />
        <el-select v-model="status" placeholder="按项目状态筛选" clearable style="width: 160px" @change="load">
          <el-option label="全部状态" value="" />
          <el-option v-for="item in PROJECT_STATUS" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <el-select v-if="!companyId" v-model="companyFilter" placeholder="按参与公司筛选" clearable style="width: 220px" @change="load">
          <el-option v-for="c in allCompanies" :key="c.id" :label="c.name" :value="c.id" />
        </el-select>
        <el-button type="primary" @click="load">搜索</el-button>
        <el-button type="primary" @click="openCreateProject">
          <el-icon><Plus /></el-icon>新增项目
        </el-button>
        <span class="cf-form-hint">点击任意一行进入项目详情</span>
      </div>
      <AppEmpty v-if="!loading && projects.length === 0" :description="companyId ? '这家公司还没有项目，先新增一个项目' : '还没有项目，先新增一个项目'">
        <template #action>
          <el-button type="primary" @click="openCreateProject"><el-icon><Plus /></el-icon>新增项目</el-button>
        </template>
      </AppEmpty>
      <el-table
        v-else
        v-loading="loading"
        :data="projects"
        class="cf-table cf-table--clickable"
        stripe
        style="width: 100%"
        @row-click="goProject"
      >
        <el-table-column prop="code" label="项目编号" width="150" />
        <el-table-column prop="name" label="项目名称" min-width="200">
          <template #default="{ row }">
            <span class="cf-cell-link" :title="'点击进入项目：' + row.name">
              {{ row.name }}<el-icon><ArrowRight /></el-icon>
            </span>
          </template>
        </el-table-column>
        <el-table-column label="牵头公司" min-width="160">
          <template #default="{ row }">{{ leadCompanyName(row) }}</template>
        </el-table-column>
        <el-table-column label="参与公司" min-width="220">
          <template #default="{ row }">
            <el-tag v-if="row.isCooperative" type="warning" class="cf-tag-lead">合作</el-tag>
            <span>{{ (row.companies || []).map((c) => c.company_name).join('、') }}</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.status === 'in_progress' ? 'success' : row.status === 'completed' ? '' : 'info'">
              {{ PROJECT_STATUS_LABEL[row.status] || row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="合同数" width="80" align="center">
          <template #default="{ row }">{{ row.contractCount ?? '—' }}</template>
        </el-table-column>
        <el-table-column label="合同金额" width="140" align="right">
          <template #default="{ row }">{{ formatMoney(row.totalContractAmount) }}</template>
        </el-table-column>
        <el-table-column label="参考欠款" width="140" align="right">
          <template #default="{ row }">{{ formatMoney(row.referenceArrears) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" class="cf-row-action" @click.stop="goProject(row)">
              进入项目<el-icon><ArrowRight /></el-icon>
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
        v-if="total > 0"
        :current-page="page"
        :page-size="pageSize"
        :total="total"
        layout="total, prev, pager, next"
        @current-change="handlePageChange"
        style="margin-top: 16px; justify-content: flex-end"
      />
    </el-card>

    <el-dialog v-model="dialogVisible" title="新增项目" width="560px" class="cf-dialog">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="项目编号" prop="code"><el-input v-model="form.code" placeholder="不填则自动生成" /></el-form-item>
        <el-form-item label="项目名称" prop="name"><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="所在地" prop="location"><el-input v-model="form.location" /></el-form-item>
        <el-form-item label="开工日期" prop="start_date">
          <el-date-picker v-model="form.start_date" type="date" value-format="YYYY-MM-DD" />
        </el-form-item>
        <el-form-item label="项目状态" prop="status">
          <el-select v-model="form.status">
            <el-option v-for="item in PROJECT_STATUS" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="参与公司" prop="companies">
          <el-select v-model="selectedCompanies" multiple placeholder="从公司字典里多选，至少一家" style="width: 100%">
            <el-option v-for="c in allCompanies" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
          <div style="margin-top: 8px">
            <el-button link type="primary" @click="companyDialogVisible = true">
              <el-icon><Plus /></el-icon>字典里没有？新增一家公司
            </el-button>
          </div>
        </el-form-item>
        <el-form-item label="牵头公司" prop="leadCompanyId">
          <el-select v-model="form.leadCompanyId" placeholder="只能指定一家牵头公司" style="width: 100%">
            <el-option v-for="id in selectedCompanies" :key="id" :label="companyNameById(id)" :value="id" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注" prop="remark"><el-input v-model="form.remark" type="textarea" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="companyDialogVisible" title="新增公司（字典）" width="520px" append-to-body class="cf-dialog">
      <el-form :model="companyForm" :rules="companyRules" ref="companyFormRef" label-width="100px">
        <el-form-item label="公司编号" prop="code"><el-input v-model="companyForm.code" placeholder="全系统唯一" /></el-form-item>
        <el-form-item label="公司名称" prop="name"><el-input v-model="companyForm.name" /></el-form-item>
        <el-form-item label="联系人" prop="contact_name"><el-input v-model="companyForm.contact_name" /></el-form-item>
        <el-form-item label="联系电话" prop="contact_phone"><el-input v-model="companyForm.contact_phone" /></el-form-item>
        <el-form-item label="合作状态" prop="status">
          <el-select v-model="companyForm.status">
            <el-option v-for="item in COMPANY_STATUS" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="companyDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="savingCompany" @click="handleSaveCompany">保存并选用</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowRight, Plus } from '@element-plus/icons-vue'
import { createCompany, listCompanies, listCompanyProjects } from '@/api/companies.js'
import { createProject, listProjects } from '@/api/projects.js'
import { COMPANY_STATUS, PROJECT_STATUS, PROJECT_STATUS_LABEL } from '@/constants/index.js'
import { useAppStore } from '@/stores/app.js'
import { formatMoney } from '@/utils/money.js'
import StatCard from '@/components/StatCard.vue'
import AppEmpty from '@/components/AppEmpty.vue'

const props = defineProps({
  /** 固定公司时只展示该公司的项目；为空时展示全部项目 */
  companyId: { type: [Number, String], default: null },
  /** 初始状态筛选（看板跳过来时带，例如 status=in_progress） */
  initialStatus: { type: String, default: '' }
})

const router = useRouter()
const appStore = useAppStore()
const projects = ref([])
const total = ref(0)
const loading = ref(false)
const keyword = ref('')
const status = ref(props.initialStatus || '')
const companyFilter = ref('')
const page = ref(1)
const pageSize = ref(20)
const allCompanies = ref([])
const dialogVisible = ref(false)
const saving = ref(false)
const formRef = ref(null)
const selectedCompanies = ref([])
const form = reactive({
  code: '', name: '', location: '', start_date: '', status: 'in_progress',
  leadCompanyId: null, remark: ''
})
const rules = {
  name: [{ required: true, message: '请输入项目名称', trigger: 'blur' }],
  leadCompanyId: [{ required: true, message: '请指定一家牵头公司', trigger: 'change' }]
}
const companyDialogVisible = ref(false)
const savingCompany = ref(false)
const companyFormRef = ref(null)
const companyForm = reactive({ code: '', name: '', contact_name: '', contact_phone: '', status: 'active' })
const companyRules = {
  code: [{ required: true, message: '请输入公司编号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入公司名称', trigger: 'blur' }]
}

const inProgressCount = computed(() => projects.value.filter((p) => p.status === 'in_progress').length)
const completedCount = computed(() => projects.value.filter((p) => p.status === 'completed').length)
const cooperativeCount = computed(() => projects.value.filter((p) => p.isCooperative).length)

function leadCompanyName(row) {
  const lead = (row.companies || []).find((c) => c.role === 'lead')
  return lead?.company_name || (row.companies || [])[0]?.company_name || '—'
}

function companyNameById(id) {
  return allCompanies.value.find((c) => c.id === id)?.name || String(id)
}

async function loadCompanies() {
  const data = await listCompanies({ pageSize: 100 }).catch(() => null)
  allCompanies.value = data?.list || []
}

async function load() {
  loading.value = true
  try {
    const params = { keyword: keyword.value, status: status.value || undefined, page: page.value, pageSize: pageSize.value }
    let data
    if (props.companyId) {
      data = await listCompanyProjects(props.companyId, params)
    } else {
      data = await listProjects({ ...params, companyId: companyFilter.value || undefined })
    }
    projects.value = data?.list || data || []
    total.value = data?.total ?? projects.value.length
  } catch (error) {
    ElMessage.error(error?.message || '加载项目列表失败')
    projects.value = []
  } finally {
    loading.value = false
  }
}

function handlePageChange(next) {
  page.value = next
  load()
}

function openCreateProject() {
  const fixed = props.companyId ? [Number(props.companyId)] : []
  selectedCompanies.value = fixed
  Object.assign(form, { code: '', name: '', location: '', start_date: '', status: 'in_progress', leadCompanyId: fixed[0] || null, remark: '' })
  dialogVisible.value = true
}

async function handleSave() {
  await formRef.value?.validate()
  if (selectedCompanies.value.length === 0) {
    ElMessage.error('至少选择一家参与公司')
    return
  }
  saving.value = true
  try {
    const payload = {
      ...form,
      companies: selectedCompanies.value.map((id) => ({
        company_id: id,
        role: id === form.leadCompanyId ? 'lead' : 'partner'
      }))
    }
    const data = await createProject(payload)
    ElMessage.success('新建项目成功')
    dialogVisible.value = false
    await load()
    if (data?.id) router.push(`/projects/${data.id}`)
  } catch (error) {
    ElMessage.error(error?.message || '新建项目失败')
  } finally {
    saving.value = false
  }
}

async function handleSaveCompany() {
  await companyFormRef.value?.validate()
  savingCompany.value = true
  try {
    const created = await createCompany({ ...companyForm })
    ElMessage.success('公司已加入字典并选用')
    companyDialogVisible.value = false
    await loadCompanies()
    if (created?.id && !selectedCompanies.value.includes(created.id)) {
      selectedCompanies.value.push(created.id)
    }
    if (!form.leadCompanyId) form.leadCompanyId = created?.id || null
    Object.assign(companyForm, { code: '', name: '', contact_name: '', contact_phone: '', status: 'active' })
  } catch (error) {
    ElMessage.error(error?.message || '新增公司失败')
  } finally {
    savingCompany.value = false
  }
}

function goProject(row) {
  appStore.setProject(row.id, row.name)
  router.push(`/projects/${row.id}`)
}

onMounted(async () => {
  await loadCompanies()
  await load()
})
</script>
