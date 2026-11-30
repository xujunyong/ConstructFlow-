<template>
  <el-card>
    <template #header>
      <div class="card-header">
        <span>公司列表（共 {{ total }} 家）</span>
        <span>
          <el-input v-model="keyword" placeholder="按编号 / 名称搜索" style="width: 220px" clearable @keyup.enter="load" />
          <el-button type="primary" @click="load" style="margin-left: 8px">搜索</el-button>
          <el-button type="primary" @click="openCreate">新增公司</el-button>
        </span>
      </div>
    </template>
    <el-empty v-if="!loading && companies.length === 0" description="暂无公司，点击“新增公司”添加" />
    <el-table v-else v-loading="loading" :data="companies" style="width: 100%" @row-click="goProjects">
      <el-table-column prop="code" label="公司编号" width="160" />
      <el-table-column prop="name" label="公司名称" />
      <el-table-column prop="projectCount" label="参与项目数" width="120" />
      <el-table-column prop="cooperativeProjectCount" label="合作项目数" width="120" />
      <el-table-column label="操作" width="220">
        <template #default="{ row }">
          <el-button link type="primary" @click.stop="goProjects(row)">查看项目</el-button>
          <el-button link type="primary" @click.stop="openEdit(row)">修改</el-button>
          <el-popconfirm title="确定删除该公司吗？名下有参与项目时后端会拒绝。" @confirm="handleDelete(row)">
            <template #reference>
              <el-button link type="danger" @click.stop>删除</el-button>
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
    <el-dialog v-model="dialogVisible" :title="editing ? '修改公司' : '新增公司'" width="520px">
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
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" />
        </el-form-item>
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
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { createCompany, deleteCompany, listCompanies, updateCompany } from '@/api/companies.js'
import { useAppStore } from '@/stores/app.js'

const router = useRouter()
const appStore = useAppStore()
const companies = ref([])
const total = ref(0)
const loading = ref(false)
const keyword = ref('')
const page = ref(1)
const pageSize = ref(20)
const dialogVisible = ref(false)
const editing = ref(null)
const saving = ref(false)
const formRef = ref(null)
const form = reactive({
  code: '', name: '', tax_no: '', address: '', contact_name: '',
  contact_phone: '', bank_name: '', bank_account: '', remark: ''
})
const rules = {
  code: [{ required: true, message: '请输入公司编号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入公司名称', trigger: 'blur' }]
}

async function load() {
  loading.value = true
  try {
    const data = await listCompanies({ keyword: keyword.value, page: page.value, pageSize: pageSize.value })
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
    contact_phone: '', bank_name: '', bank_account: '', remark: ''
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

<style scoped>
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>
