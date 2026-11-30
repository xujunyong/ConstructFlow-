<template>
  <div>
    <PageHeader
      title="结算列表"
      subtitle="跨项目查全部合同的计价、付款、欠款，一行一个合同；点一行进合同详情处理，欠款标红。"
    />

    <div class="cf-stat-grid">
      <StatCard label="合同金额合计" :value="formatMoney(totals.totalContractAmount)" unit="元" />
      <StatCard label="累计计价" :value="formatMoney(totals.totalValuationAmount)" unit="元" />
      <StatCard label="累计付款" :value="formatMoney(totals.totalPaymentAmount)" unit="元" />
      <StatCard label="参考欠款合计" :value="formatMoney(totals.referenceArrearsTotal)" unit="元" danger hint="累计计价 − 累计付款" />
    </div>

    <el-card class="cf-card" shadow="never">
      <div class="cf-toolbar" style="margin-bottom: 16px">
        <el-select v-model="filters.projectId" placeholder="按项目筛选" clearable style="width: 220px" @change="load">
          <el-option v-for="p in allProjects" :key="p.id" :label="p.name" :value="p.id" />
        </el-select>
        <el-select v-model="filters.companyId" placeholder="按签约公司筛选" clearable style="width: 220px" @change="load">
          <el-option v-for="c in allCompanies" :key="c.id" :label="c.name" :value="c.id" />
        </el-select>
        <el-select v-model="filters.status" placeholder="按结算状态筛选" clearable style="width: 180px" @change="load">
          <el-option label="全部状态" value="" />
          <el-option v-for="item in SETTLEMENT_STATUS" :key="item.value" :label="item.label" :value="item.value" />
          <el-option label="未上传合同文件" value="no_file" />
        </el-select>
        <el-select v-model="filters.contractType" placeholder="合同类型" clearable style="width: 140px" @change="load">
          <el-option label="对上合同" value="up" />
          <el-option label="对下合同" value="down" />
        </el-select>
        <el-input v-model="filters.keyword" placeholder="按项目 / 合同 / 签约方搜索" style="width: 240px" clearable @keyup.enter="load" />
        <el-button type="primary" @click="load">搜索</el-button>
        <span class="cf-form-hint">共 {{ total }} 行，点击任意一行进合同详情</span>
      </div>
      <AppEmpty v-if="!loading && rows.length === 0" description="没有符合条件的结算记录，换个筛选条件试试">
        <template #action>
          <el-button @click="resetFilters">清空筛选</el-button>
        </template>
      </AppEmpty>
      <el-table
        v-else
        v-loading="loading"
        :data="rows"
        class="cf-table cf-table--clickable"
        stripe
        style="width: 100%"
        @row-click="goContract"
      >
        <el-table-column label="项目" min-width="170">
          <template #default="{ row }">{{ row.projectName }}</template>
        </el-table-column>
        <el-table-column label="合同" min-width="220">
          <template #default="{ row }">
            <span class="cf-cell-link" :title="'点击进入合同详情'">
              {{ row.contractName || row.contractNo || row.counterpartyName }}<el-icon><ArrowRight /></el-icon>
            </span>
            <el-tag size="small" style="margin-left: 6px">{{ row.contractType === 'up' ? '对上' : `对下·${CONTRACT_CATEGORY_LABEL[row.category] || row.category}` }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="签约方 / 甲方" min-width="150">
          <template #default="{ row }">{{ row.counterpartyName }}</template>
        </el-table-column>
        <el-table-column label="签约公司" min-width="160">
          <template #default="{ row }">{{ row.companyName }}</template>
        </el-table-column>
        <el-table-column label="合同金额" width="130" align="right">
          <template #default="{ row }">{{ formatMoney(row.amount) }}</template>
        </el-table-column>
        <el-table-column label="累计计价" width="130" align="right">
          <template #default="{ row }">{{ formatMoney(row.totalValuationAmount) }}</template>
        </el-table-column>
        <el-table-column label="累计付款" width="130" align="right">
          <template #default="{ row }">{{ row.contractType === 'down' ? formatMoney(row.totalPaymentAmount) : '—' }}</template>
        </el-table-column>
        <el-table-column label="参考欠款" width="140" align="right">
          <template #default="{ row }">
            <span :style="row.contractType === 'down' && Number(row.referenceArrears) > 0 ? 'color: var(--el-color-danger); font-weight: 600' : ''">
              {{ row.contractType === 'down' ? formatMoney(row.referenceArrears) : '—' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="合同文件" width="90" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.hasFile" type="success" size="small">已上传</el-tag>
            <el-tag v-else type="danger" size="small">未上传</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="结算状态" width="120">
          <template #default="{ row }">
            <el-tag :type="row.status === 'settled' ? 'success' : row.status === 'pending_arrears' ? 'warning' : 'info'">
              {{ SETTLEMENT_STATUS_LABEL[row.status] || row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="130" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" class="cf-row-action" @click.stop="goContract(row)">
              查看详情<el-icon><ArrowRight /></el-icon>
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
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowRight } from '@element-plus/icons-vue'
import { listCompanies } from '@/api/companies.js'
import { listProjects } from '@/api/projects.js'
import { listSettlements } from '@/api/settlements.js'
import { CONTRACT_CATEGORY_LABEL, SETTLEMENT_STATUS, SETTLEMENT_STATUS_LABEL } from '@/constants/index.js'
import { formatMoney } from '@/utils/money.js'
import PageHeader from '@/components/PageHeader.vue'
import StatCard from '@/components/StatCard.vue'
import AppEmpty from '@/components/AppEmpty.vue'

const route = useRoute()
const router = useRouter()
const rows = ref([])
const total = ref(0)
const loading = ref(false)
const page = ref(1)
const pageSize = ref(20)
const totals = ref({ totalContractAmount: '0.00', totalValuationAmount: '0.00', totalPaymentAmount: '0.00', referenceArrearsTotal: '0.00' })
const allProjects = ref([])
const allCompanies = ref([])
const filters = reactive({
  projectId: route.query.projectId ? Number(route.query.projectId) : '',
  companyId: route.query.companyId ? Number(route.query.companyId) : '',
  status: route.query.status || '',
  contractType: route.query.contractType || '',
  keyword: route.query.keyword || ''
})

async function load() {
  loading.value = true
  try {
    const data = await listSettlements({
      projectId: filters.projectId || undefined,
      companyId: filters.companyId || undefined,
      status: filters.status || undefined,
      contractType: filters.contractType || undefined,
      keyword: filters.keyword || undefined,
      page: page.value,
      pageSize: pageSize.value
    })
    rows.value = data?.list || []
    total.value = data?.total ?? rows.value.length
    totals.value = data?.totals || totals.value
  } catch (error) {
    ElMessage.error(error?.message || '加载结算列表失败')
    rows.value = []
  } finally {
    loading.value = false
  }
}

function handlePageChange(next) {
  page.value = next
  load()
}

function resetFilters() {
  Object.assign(filters, { projectId: '', companyId: '', status: '', contractType: '', keyword: '' })
  page.value = 1
  load()
}

function goContract(row) {
  router.push(`/contracts/${row.contractType}/${row.contractId}`)
}

onMounted(async () => {
  const [projects, companies] = await Promise.all([
    listProjects({ pageSize: 100 }).catch(() => null),
    listCompanies({ pageSize: 100 }).catch(() => null)
  ])
  allProjects.value = projects?.list || []
  allCompanies.value = companies?.list || []
  await load()
})
</script>
