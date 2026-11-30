<template>
  <el-card>
    <template #header>
      <div class="card-header">
        <span>用户管理（仅管理员可见）</span>
        <el-button type="primary" @click="openCreate">新建用户</el-button>
      </div>
    </template>
    <el-empty v-if="!loading && users.length === 0" description="暂无用户" />
    <el-table v-else v-loading="loading" :data="users" style="width: 100%">
      <el-table-column prop="username" label="用户名" />
      <el-table-column prop="display_name" label="姓名" />
      <el-table-column label="角色" width="140">
        <template #default="{ row }">{{ USER_ROLE_LABEL[row.role] || row.role }}</template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="100" />
      <el-table-column label="操作" width="220">
        <template #default="{ row }">
          <el-button link type="primary" @click="openEdit(row)">修改</el-button>
          <el-button link type="primary" @click="toggleStatus(row)">{{ row.status === 'disabled' ? '启用' : '停用' }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-dialog v-model="dialogVisible" :title="editing ? '修改用户' : '新建用户'" width="520px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="用户名" prop="username"><el-input v-model="form.username" :disabled="Boolean(editing)" /></el-form-item>
        <el-form-item label="姓名" prop="display_name"><el-input v-model="form.display_name" /></el-form-item>
        <el-form-item v-if="!editing" label="密码" prop="password"><el-input v-model="form.password" type="password" show-password /></el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="form.role" style="width: 100%">
            <el-option v-for="r in USER_ROLES" :key="r.value" :label="r.label" :value="r.value" />
          </el-select>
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
import { ElMessage } from 'element-plus'
import { createUser, listUsers, updateUser } from '@/api/users.js'
import { USER_ROLE_LABEL, USER_ROLES } from '@/constants/index.js'

const users = ref([])
const loading = ref(false)
const dialogVisible = ref(false)
const editing = ref(null)
const saving = ref(false)
const formRef = ref(null)
const form = reactive({ username: '', display_name: '', password: '', role: 'operator' })
const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

async function load() {
  loading.value = true
  try {
    const data = await listUsers()
    users.value = data?.list || data || []
  } catch (error) {
    ElMessage.error(error?.message || '加载用户列表失败')
    users.value = []
  } finally {
    loading.value = false
  }
}

function openCreate() {
  editing.value = null
  Object.assign(form, { username: '', display_name: '', password: '', role: 'operator' })
  dialogVisible.value = true
}

function openEdit(row) {
  editing.value = row
  Object.assign(form, { username: row.username, display_name: row.display_name, password: '', role: row.role })
  dialogVisible.value = true
}

async function handleSave() {
  await formRef.value?.validate()
  saving.value = true
  try {
    if (editing.value) await updateUser(editing.value.id, { display_name: form.display_name, role: form.role })
    else await createUser({ ...form })
    ElMessage.success('保存成功')
    dialogVisible.value = false
    await load()
  } catch (error) {
    ElMessage.error(error?.message || '保存失败')
  } finally {
    saving.value = false
  }
}

async function toggleStatus(row) {
  try {
    await updateUser(row.id, { status: row.status === 'disabled' ? 'active' : 'disabled' })
    ElMessage.success('已更新')
    await load()
  } catch (error) {
    ElMessage.error(error?.message || '更新失败')
  }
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
