<template>
  <div>
    <PageHeader
      :title="companyName ? `${companyName} 的项目` : '公司项目列表'"
      subtitle="点击项目名称或「进入项目」打开项目详情，看对上甲方合同和对下人工 / 机械 / 材料合同。"
      show-back
    >
      <template #actions>
        <el-button type="primary" @click="openCreateProject">
          <el-icon><Plus /></el-icon>新增项目
        </el-button>
      </template>
    </PageHeader>

    <div class="cf-stat-grid">
      <StatCard label="项目总数" :value="projects.length" unit="个" />
      <StatCard label="在建项目" :value="inProgressCount" unit="个" />
      <StatCard label="合作项目" :value="cooperativeCount" unit="个" hint="多家公司合作的项目" />
    </div>

    <el-card class="cf-card" shadow="never">
      <div class="cf-toolbar" style="margin-bottom: 16px">
        <el-select v-model="status" placeholder="按项目状态筛选" clearable style="width: 180px" @change="load">
          <el-option v-for="item in PROJECT_STATUS" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <span class="cf-form-hint">点击任意一行进入项目详情</span>
      </div>
      <AppEmpty v-if="!loading && projects.length === 0" description="这家公司还没有项目，先新增一个项目">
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
        <el-table-column prop="code" label="项目编号" width="160" />
        <el-table-column prop="name" label="项目名称" min-width="200">
          <template #default="{ row }">
            <span class="cf-cell-link" :title="'点击进入项目：' + row.name">
              {{ row.name }}<el-icon><ArrowRight /></el-icon>
            </span>
          </template>
        </el-table-column>
        <el-table-column label="参与公司" min-width="220">
          <template #default="{ row }">
            <el-tag v-if="row.isCooperative" type="warning" class="cf-tag-lead">合作</el-tag>
            <span>{{ (row.companies || []).map((c) => c.company_name).join('、') }}</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'in_progress' ? 'success' : 'info'">
              {{ PROJECT_STATUS_LABEL[row.status] || row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" class="cf-row-action" @click.stop="goProject(row)">
              进入项目<el-icon><ArrowRight /></el-icon>
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" title="新增项目" width="560px" class="cf-dialog">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="项目编号" prop="code"><el-input v-model="form.code" /></el-form-item>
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
          <el-select v-model="selectedCompanies" multiple placeholder="至少选择一家，并指定牵头公司" style="width: 100%">
            <el-option v-for="c in allCompanies" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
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
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowRight, Plus } from '@element-plus/icons-vue'
import { listCompanies, listCompanyProjects } from '@/api/companies.js'
import { createProject } from '@/api/projects.js'
import { PROJECT_STATUS, PROJECT_STATUS_LABEL } from '@/constants/index.js'
import { useAppStore } from '@/stores/app.js'
import PageHeader from '@/components/PageHeader.vue'
import StatCard from '@/components/StatCard.vue'
import AppEmpty from '@/components/AppEmpty.vue'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const companyId = Number(route.params.companyId)
const companyName = ref(appStore.currentCompanyName || '')
const projects = ref([])
const loading = ref(false)
const status = ref('in_progress')
const allCompanies = ref([])
const dialogVisible = ref(false)
const saving = ref(false)
const formRef = ref(null)
const selectedCompanies = ref([companyId])
const form = reactive({
  code: '', name: '', location: '', start_date: '', status: 'in_progress',
  leadCompanyId: companyId, remark: ''
})
const rules = {
  name: [{ required: true, message: '请输入项目名称', trigger: 'blur' }],
  leadCompanyId: [{ required: true, message: '请指定一家牵头公司', trigger: 'change' }]
}

const inProgressCount = computed(() => projects.value.filter((p) => p.status === 'in_progress').length)
const cooperativeCount = computed(() => projects.value.filter((p) => p.isCooperative).length)

function companyNameById(id) {
  return allCompanies.value.find((c) => c.id === id)?.name || String(id)
}

async function load() {
  loading.value = true
  try {
    const data = await listCompanyProjects(companyId, { status: status.value })
    projects.value = data?.list || data || []
    if (!companyName.value && projects.value.length === 0) {
      const companies = await listCompanies({ pageSize: 100 })
      const found = (companies?.list || []).find((c) => c.id === companyId)
      if (found) companyName.value = found.name
    }
  } catch (error) {
    ElMessage.error(error?.message || '加载项目列表失败')
    projects.value = []
  } finally {
    loading.value = false
  }
}

function openCreateProject() {
  selectedCompanies.value = [companyId]
  form.leadCompanyId = companyId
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

function goProject(row) {
  appStore.setProject(row.id, row.name)
  router.push(`/projects/${row.id}`)
}

onMounted(async () => {
  const companies = await listCompanies({ pageSize: 100 }).catch(() => null)
  allCompanies.value = companies?.list || []
  if (!companyName.value) {
    companyName.value = allCompanies.value.find((c) => c.id === companyId)?.name || ''
  }
  await load()
})
</script>
