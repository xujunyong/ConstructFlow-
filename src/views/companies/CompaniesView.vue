<template>
  <div>
    <PageHeader title="公司字典" subtitle="预先维护和本公司有合作关系的所有公司清单，与项目无关；点公司名称或「查看项目」只看这家公司参与的项目。">
      <template #actions>
        <el-button type="primary" @click="openCreate">
          <el-icon><Plus /></el-icon>新增公司
        </el-button>
      </template>
    </PageHeader>

    <div class="cf-stat-grid">
      <StatCard label="公司总数" :value="total" unit="家" hint="字典里维护的合作公司总数" />
      <StatCard label="合作中" :value="activeCount" unit="家" hint="合作状态为合作中的公司" />
      <StatCard label="参与项目总数" :value="totalProjects" unit="个" hint="各公司参与项目数之和" />
      <StatCard label="合作项目总数" :value="totalCooperativeProjects" unit="个" hint="多家公司合作的项目数之和" />
    </div>

    <el-card class="cf-card" shadow="never">
      <div class="cf-toolbar" style="margin-bottom: 16px">
        <el-input v-model="keyword" placeholder="按编号 / 名称搜索公司" style="width: 260px" clearable @keyup.enter="load">
          <template #prefix><el-icon><Search /></el-icon></template>
        </el-input>
        <el-select v-model="statusFilter" placeholder="按合作状态筛选" clearable style="width: 160px" @change="load">
          <el-option label="全部状态" value="" />
          <el-option v-for="item in COMPANY_STATUS" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <el-button type="primary" @click="load">搜索</el-button>
        <span class="cf-form-hint">共 {{ total }} 家公司，点击任意一行查看它的项目；停用（暂停合作）不影响已有项目</span>
      </div>
      <AppEmpty v-if="!loading && companies.length === 0" description="还没有公司，先新增一家公司，再给它建项目">
        <template #action>
          <el-button type="primary" @click="openCreate"><el-icon><Plus /></el-icon>新增公司</el-button>
        </template>
      </AppEmpty>
      <el-table
        v-else
        v-loading="loading"
        :data="companies"
        class="cf-table cf-table--clickable"
        stripe
        style="width: 100%"
        @row-click="goProjects"
      >
        <el-table-column prop="code" label="公司编号" width="160" />
        <el-table-column prop="name" label="公司名称" min-width="200">
          <template #default="{ row }">
            <span class="cf-cell-link" :title="'点击查看 ' + row.name + ' 的项目'">
              {{ row.name }}<el-icon><ArrowRight /></el-icon>
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="projectCount" label="参与项目数" width="120" align="center" />
        <el-table-column prop="cooperativeProjectCount" label="合作项目数" width="120" align="center" />
        <el-table-column label="合作状态" width="110" align="center">
          <template #default="{ row }">
            <el-tag :type="(row.status || 'active') === 'active' ? 'success' : 'info'">
              {{ COMPANY_STATUS_LABEL[row.status || 'active'] || row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" class="cf-row-action" @click.stop="goProjects(row)">
              查看项目<el-icon><ArrowRight /></el-icon>
            </el-button>
            <el-tooltip content="修改公司资料" placement="top">
              <el-button link type="primary" @click.stop="openEdit(row)"><el-icon><Edit /></el-icon>修改</el-button>
            </el-tooltip>
            <el-popconfirm title="确定删除该公司吗？名下有参与项目时后端会拒绝。" @confirm="handleDelete(row)">
              <template #reference>
                <el-button link type="danger" @click.stop><el-icon><Delete /></el-icon>删除</el-button>
              </template>
            </el-popconfirm>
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

    <el-dialog v-model="dialogVisible" :title="editing ? '修改公司' : '新增公司'" width="520px" class="cf-dialog">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="公司编号" prop="code">
          <el-input v-model="form.code" placeholder="全系统唯一，重复时后端会拦截" />
        </el-form-item>
        <el-form-item label="公司名称" prop="name">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="税号" prop="tax_no">
          <el-input v-model="form.tax_no" />
        </el-form-item>
        <el-form-item label="注册地址" prop="address">
          <el-input v-model="form.address" />
        </el-form-item>
        <el-form-item label="联系人" prop="contact_name">
          <el-input v-model="form.contact_name" />
        </el-form-item>
        <el-form-item label="联系电话" prop="contact_phone">
          <el-input v-model="form.contact_phone" />
        </el-form-item>
        <el-form-item label="开户银行" prop="bank_name">
          <el-input v-model="form.bank_name" />
        </el-form-item>
        <el-form-item label="银行账号" prop="bank_account">
          <el-input v-model="form.bank_account" />
        </el-form-item>
        <el-form-item label="合作状态" prop="status">
          <el-select v-model="form.status">
            <el-option v-for="item in COMPANY_STATUS" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" />
        </el-form-item>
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
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowRight, Delete, Edit, Plus, Search } from '@element-plus/icons-vue'
import { createCompany, deleteCompany, listCompanies, updateCompany } from '@/api/companies.js'
import { COMPANY_STATUS, COMPANY_STATUS_LABEL } from '@/constants/index.js'
import { useAppStore } from '@/stores/app.js'
import PageHeader from '@/components/PageHeader.vue'
import StatCard from '@/components/StatCard.vue'
import AppEmpty from '@/components/AppEmpty.vue'

const router = useRouter()
const appStore = useAppStore()
const companies = ref([])
const total = ref(0)
const loading = ref(false)
const keyword = ref('')
const statusFilter = ref('')
const page = ref(1)
const pageSize = ref(20)
const dialogVisible = ref(false)
const editing = ref(null)
const saving = ref(false)
const formRef = ref(null)
const form = reactive({
  code: '', name: '', tax_no: '', address: '', contact_name: '',
  contact_phone: '', bank_name: '', bank_account: '', status: 'active', remark: ''
})
const rules = {
  code: [{ required: true, message: '请输入公司编号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入公司名称', trigger: 'blur' }]
}

const activeCount = computed(() => companies.value.filter((c) => (c.status || 'active') === 'active').length)
const totalProjects = computed(() => companies.value.reduce((sum, c) => sum + (c.projectCount || 0), 0))
const totalCooperativeProjects = computed(() => companies.value.reduce((sum, c) => sum + (c.cooperativeProjectCount || 0), 0))

async function load() {
  loading.value = true
  try {
    const data = await listCompanies({ keyword: keyword.value, status: statusFilter.value || undefined, page: page.value, pageSize: pageSize.value })
    companies.value = data?.list || []
    total.value = data?.total ?? companies.value.length
  } catch (error) {
    ElMessage.error(error?.message || '加载公司列表失败')
    companies.value = []
  } finally {
    loading.value = false
  }
}

function handlePageChange(next) {
  page.value = next
  load()
}

function resetForm() {
  Object.assign(form, {
    code: '', name: '', tax_no: '', address: '', contact_name: '',
    contact_phone: '', bank_name: '', bank_account: '', status: 'active', remark: ''
  })
}

function openCreate() {
  editing.value = null
  resetForm()
  dialogVisible.value = true
}

function openEdit(row) {
  editing.value = row
  Object.assign(form, row)
  dialogVisible.value = true
}

async function handleSave() {
  await formRef.value?.validate()
  saving.value = true
  try {
    if (editing.value) await updateCompany(editing.value.id, { ...form })
    else await createCompany({ ...form })
    ElMessage.success('保存成功')
    dialogVisible.value = false
    await load()
  } catch (error) {
    ElMessage.error(error?.message || '保存失败')
  } finally {
    saving.value = false
  }
}

async function handleDelete(row) {
  try {
    await deleteCompany(row.id)
    ElMessage.success('已删除')
    await load()
  } catch (error) {
    ElMessage.error(error?.message || '删除失败')
  }
}

function goProjects(row) {
  appStore.setCompany(row.id, row.name)
  router.push(`/companies/${row.id}/projects`)
}

onMounted(load)
</script>
