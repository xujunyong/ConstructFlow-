<template>
  <el-card>
    <template #header>
      <div class="card-header">
        <span>{{ companyName }} 的项目列表</span>
        <span>
          <el-select v-model="status" placeholder="项目状态" clearable style="width: 140px" @change="load">
            <el-option v-for="item in PROJECT_STATUS" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
          <el-button type="primary" @click="openCreateProject" style="margin-left: 8px">新增项目</el-button>
          <el-button @click="router.push('/companies')">返回公司列表</el-button>
        </span>
      </div>
    </template>
    <el-empty v-if="!loading && projects.length === 0" description="暂无项目" />
    <el-table v-else v-loading="loading" :data="projects" style="width: 100%" @row-click="goProject">
      <el-table-column prop="code" label="项目编号" width="160" />
      <el-table-column prop="name" label="项目名称" />
      <el-table-column label="参与公司" min-width="220">
        <template #default="{ row }">
          <el-tag v-if="row.isCooperative" type="warning" style="margin-right: 6px">合作</el-tag>
          <span>{{ (row.companies || []).map((c) => c.company_name).join('、') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="状态" width="100">
        <template #default="{ row }">{{ PROJECT_STATUS_LABEL[row.status] || row.status }}</template>
      </el-table-column>
      <el-table-column label="操作" width="120">
        <template #default="{ row }">
          <el-button link type="primary" @click.stop="goProject(row)">进入项目</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-dialog v-model="dialogVisible" title="新增项目" width="560px">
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
  </el-card>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { listCompanies, listCompanyProjects } from '@/api/companies.js'
import { createProject } from '@/api/projects.js'
import { PROJECT_STATUS, PROJECT_STATUS_LABEL } from '@/constants/index.js'
import { useAppStore } from '@/stores/app.js'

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

<style scoped>
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>
