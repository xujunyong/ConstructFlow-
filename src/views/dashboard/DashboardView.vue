<template>
  <div v-loading="loading">
    <PageHeader title="看板" subtitle="今天先看什么：多少项目在跑、多少合同没传文件、还有多少钱没结清，点卡片或待办直接跳过去处理。">
      <template #actions>
        <el-button type="primary" @click="go('/projects')">
          <el-icon><FolderOpened /></el-icon>全部项目
        </el-button>
        <el-button @click="go('/settlements')">
          <el-icon><Tickets /></el-icon>全部结算
        </el-button>
      </template>
    </PageHeader>

    <template v-if="dashboard">
      <h3 class="cf-section-title">项目概况</h3>
      <div class="cf-stat-grid">
        <StatCard label="项目总数" :value="dashboard.projects.total" unit="个" clickable hint="点击查看全部项目" @click="go('/projects')" />
        <StatCard label="进行中" :value="dashboard.projects.inProgress" unit="个" clickable hint="点击查看进行中的项目" @click="goFilteredProjects('in_progress')" />
        <StatCard label="已完工" :value="dashboard.projects.completed" unit="个" clickable hint="点击查看已完工的项目" @click="goFilteredProjects('completed')" />
        <StatCard label="未开始" :value="dashboard.projects.notStarted" unit="个" clickable hint="点击查看未开始的项目" @click="goFilteredProjects('not_started')" />
        <StatCard label="公司总数" :value="dashboard.companies.total" unit="家" clickable hint="点击打开公司字典" @click="go('/companies')" />
        <StatCard label="合作项目" :value="dashboard.companies.cooperativeProjects" unit="个" hint="多家公司合作的项目" />
      </div>

      <h3 class="cf-section-title">合同概况</h3>
      <div class="cf-stat-grid">
        <StatCard label="合同总数" :value="dashboard.contracts.total" unit="份" hint="对上 + 对下" />
        <StatCard label="对上合同" :value="dashboard.contracts.upTotal" unit="份" hint="与甲方签的合同" />
        <StatCard label="对下合同" :value="dashboard.contracts.downTotal" unit="份" hint="人工 / 机械 / 材料" />
        <StatCard label="未上传合同文件" :value="dashboard.contracts.withoutFile" unit="份" clickable danger hint="点击查看待办清单" @click="scrollToTodos" />
        <StatCard label="发票未附影像" :value="dashboard.contracts.withoutInvoiceFile" unit="张" hint="已登记发票中没有上传影像文件的张数" />
      </div>

      <h3 class="cf-section-title">结算概况</h3>
      <div class="cf-stat-grid">
        <StatCard label="累计合同金额" :value="formatMoney(dashboard.settlement.totalContractAmount)" unit="元" />
        <StatCard label="累计计价" :value="formatMoney(dashboard.settlement.totalValuationAmount)" unit="元" />
        <StatCard label="累计付款" :value="formatMoney(dashboard.settlement.totalPaymentAmount)" unit="元" />
        <StatCard label="参考欠款总额" :value="formatMoney(dashboard.settlement.referenceArrearsTotal)" unit="元" danger hint="累计计价 − 累计付款" />
        <StatCard label="欠款项目" :value="dashboard.settlement.arrearsProjectCount" unit="个" clickable hint="点击查看结算列表" @click="go('/settlements')" />
        <StatCard label="待计价 / 待付款 / 待登记欠款书" :value="`${dashboard.settlement.pendingValuationCount} / ${dashboard.settlement.pendingPaymentCount} / ${dashboard.settlement.pendingArrearsCount}`" hint="按合同数计" />
      </div>

      <el-row :gutter="16">
        <el-col :span="14">
          <el-card class="cf-card" shadow="never" id="cf-todos">
            <template #header>
              <div class="cf-card-header">
                <span class="cf-card-title"><el-icon><Bell /></el-icon>待办清单</span>
                <span class="cf-card-subtitle">按紧急程度排，点一行直接进合同详情处理</span>
              </div>
            </template>
            <AppEmpty v-if="dashboard.todos.length === 0" description="没有待办，合同文件、开票、计价、付款、欠款书都齐了" />
            <el-table v-else :data="dashboard.todos" class="cf-table cf-table--clickable" stripe @row-click="goTodo">
              <el-table-column label="待办" min-width="260">
                <template #default="{ row }">
                  <el-tag :type="todoTagType(row.type)" style="margin-right: 8px">{{ TODO_TYPE_LABEL[row.type] || row.type }}</el-tag>
                  <span class="cf-cell-link">{{ row.title }}<el-icon><ArrowRight /></el-icon></span>
                </template>
              </el-table-column>
              <el-table-column label="金额" width="150" align="right">
                <template #default="{ row }">{{ row.amount ? formatMoney(row.amount) : '—' }}</template>
              </el-table-column>
              <el-table-column label="操作" width="110" fixed="right">
                <template #default="{ row }">
                  <el-button link type="primary" class="cf-row-action" @click.stop="goTodo(row)">
                    去处理<el-icon><ArrowRight /></el-icon>
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-col>
        <el-col :span="10">
          <el-card class="cf-card" shadow="never">
            <template #header>
              <div class="cf-card-header">
                <span class="cf-card-title"><el-icon><Warning /></el-icon>欠款最多的项目</span>
                <span class="cf-card-subtitle">按参考欠款排，点击进项目详情</span>
              </div>
            </template>
            <AppEmpty v-if="dashboard.topArrearsProjects.length === 0" description="目前没有欠款项目" />
            <el-table v-else :data="dashboard.topArrearsProjects" class="cf-table cf-table--clickable" stripe @row-click="(row) => go(`/projects/${row.projectId}`)">
              <el-table-column prop="projectName" label="项目" min-width="160">
                <template #default="{ row }">
                  <span class="cf-cell-link">{{ row.projectName }}<el-icon><ArrowRight /></el-icon></span>
                </template>
              </el-table-column>
              <el-table-column label="参考欠款" width="150" align="right">
                <template #default="{ row }">{{ formatMoney(row.referenceArrears) }}</template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-col>
      </el-row>
    </template>
    <AppEmpty v-else-if="!loading" description="看板数据加载失败，点右上角刷新重试">
      <template #action>
        <el-button type="primary" @click="load">重新加载</el-button>
      </template>
    </AppEmpty>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowRight, Bell, FolderOpened, Tickets, Warning } from '@element-plus/icons-vue'
import { getDashboard } from '@/api/dashboard.js'
import { TODO_TYPE_LABEL } from '@/constants/index.js'
import { formatMoney } from '@/utils/money.js'
import PageHeader from '@/components/PageHeader.vue'
import StatCard from '@/components/StatCard.vue'
import AppEmpty from '@/components/AppEmpty.vue'

const router = useRouter()
const dashboard = ref(null)
const loading = ref(false)

function go(path) {
  router.push(path)
}

function goFilteredProjects(status) {
  router.push({ path: '/projects', query: { status } })
}

function goTodo(row) {
  if (row.targetPath) router.push(row.targetPath)
}

function scrollToTodos() {
  document.getElementById('cf-todos')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function todoTagType(type) {
  return { noFile: 'danger', pendingArrears: 'warning', pendingPayment: 'warning', noInvoice: '', noValuation: '' }[type] || ''
}

async function load() {
  loading.value = true
  try {
    dashboard.value = await getDashboard()
  } catch (error) {
    ElMessage.error(error?.message || '加载看板失败')
    dashboard.value = null
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.cf-section-title {
  margin: 20px 0 12px;
  font-size: 15px;
  font-weight: 600;
}
</style>
