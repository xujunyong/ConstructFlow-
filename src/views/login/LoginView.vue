<template>
  <div class="cf-login">
    <div class="cf-login-brand">
      <h1>ConstructFlow<br />建筑企业合同与开票管理系统</h1>
      <p>面向建筑企业的合同全生命周期管理与发票自动化处理：从公司、项目到对上甲方合同、对下人工 / 机械 / 材料合同，开票、计价、付款、欠款一本台账记清楚。</p>
      <div class="cf-login-feature">
        <el-icon><Document /></el-icon>
        <span>合同台账：对上看甲方、对下按人工、机械、材料分组，点一行就能进详情</span>
      </div>
      <div class="cf-login-feature">
        <el-icon><Tickets /></el-icon>
        <span>开票计价：发票、计价、付款、欠款书按合同归集，欠款 = 累计计价 − 累计付款</span>
      </div>
      <div class="cf-login-feature">
        <el-icon><FolderOpened /></el-icon>
        <span>附件归档：合同与发票文件随合同上传、随合同下载，原文件名保留</span>
      </div>
    </div>
    <div class="cf-login-form-wrap">
      <el-card class="cf-login-card cf-card" shadow="never">
        <template #header>
          <div class="cf-card-header">
            <span class="cf-card-title">登录系统</span>
            <el-tag v-if="isMock" type="warning">Mock 模式</el-tag>
          </div>
        </template>
        <el-form :model="form" :rules="rules" ref="formRef" label-width="64px" @submit.prevent="handleLogin">
          <el-form-item label="用户名" prop="username">
            <el-input v-model="form.username" placeholder="请输入用户名" />
          </el-form-item>
          <el-form-item label="密码" prop="password">
            <el-input v-model="form.password" type="password" placeholder="请输入密码" show-password />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" :loading="loading" style="width: 100%" @click="handleLogin">登 录</el-button>
          </el-form-item>
          <p v-if="isMock" class="cf-form-hint">Mock 模式账号：admin / admin123（管理员），zhangsan / 123456（普通经办人）</p>
        </el-form>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Document, FolderOpened, Tickets } from '@element-plus/icons-vue'
import { useAuthStore } from '@/stores/auth.js'
import { isMockEnabled } from '@/mock/index.js'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const isMock = isMockEnabled()
const formRef = ref(null)
const loading = ref(false)
const form = reactive({ username: '', password: '' })
const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

async function handleLogin() {
  await formRef.value?.validate()
  loading.value = true
  try {
    await authStore.login(form.username, form.password)
    ElMessage.success('登录成功')
    router.push(route.query.redirect || '/dashboard')
  } catch (error) {
    ElMessage.error(error?.message || '登录失败')
  } finally {
    loading.value = false
  }
}
</script>
