<template>
  <div v-loading="loading">
    <PageHeader
      :title="contract.contract_name || contract.contract_no || '对上合同详情'"
      :subtitle="`甲方 ${contract.client_name || '—'}　·　签约公司 ${(contract.companies || []).map((c) => c.company_name).join('、') || '—'}　·　合同编号 ${contract.contract_no || '—'}`"
      show-back
    >
      <template #extra>
        <el-tag type="info">对上合同</el-tag>
      </template>
    </PageHeader>

    <div class="cf-stat-grid">
      <StatCard label="合同金额" :value="formatMoney(contract.amount)" unit="元" />
      <StatCard label="累计开票" :value="formatMoney(contract.totalInvoiceAmount)" unit="元" :danger="Boolean(contract.overInvoice)" :hint="contract.overInvoice ? '已超合同金额' : ''" />
      <StatCard label="累计计价" :value="formatMoney(contract.totalValuationAmount)" unit="元" :danger="Boolean(contract.overValuation)" :hint="contract.overValuation ? '已超合同金额' : ''" />
    </div>

    <el-card class="cf-card" shadow="never">
      <template #header>
        <div class="cf-card-header">
          <span class="cf-card-title">合同文件</span>
          <span class="cf-card-subtitle">点文件名下载原文件；没有文件时请在下方“合同信息”页签的附件区上传</span>
        </div>
      </template>
      <p class="cf-info-line">
        <template v-if="contractFiles.length">
          <el-button
            v-for="file in contractFiles"
            :key="file.id"
            link type="primary"
            :title="'点击下载 ' + file.file_name"
            @click="downloadFile(file)"
          >{{ file.file_name }}</el-button>
        </template>
        <template v-else>
          未上传合同文件
          <el-tooltip content="未上传合同文件" placement="top">
            <el-button link disabled>下载</el-button>
          </el-tooltip>
        </template>
      </p>
    </el-card>
    <el-card class="cf-card" shadow="never">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="合同信息" name="info">
          <el-form label-width="110px" style="max-width: 640px">
            <el-form-item label="甲方名称"><el-input v-model="form.client_name" /></el-form-item>
            <el-form-item label="合同编号"><el-input v-model="form.contract_no" /></el-form-item>
            <el-form-item label="合同名称"><el-input v-model="form.contract_name" /></el-form-item>
            <el-form-item label="签约日期"><el-date-picker v-model="form.sign_date" type="date" value-format="YYYY-MM-DD" /></el-form-item>
            <el-form-item label="合同金额"><MoneyInput v-model="form.amount" /></el-form-item>
            <el-form-item><el-button type="primary" @click="saveInfo">保存修改</el-button></el-form-item>
          </el-form>
          <h4>合同附件</h4>
          <AttachmentList biz-type="contract_up" :biz-id="contractId" @changed="loadContractFiles" />
        </el-tab-pane>
        <el-tab-pane label="开票" name="invoices">
          <p>方向：我方开给甲方</p>
          <el-button type="primary" @click="openInvoiceDialog" style="margin-bottom: 12px"><el-icon><Plus /></el-icon>新增发票</el-button>
          <AppEmpty v-if="invoices.length === 0" description="还没有发票，新增一张我方开给甲方的发票">
            <template #action>
              <el-button type="primary" @click="openInvoiceDialog"><el-icon><Plus /></el-icon>新增发票</el-button>
            </template>
          </AppEmpty>
          <el-table v-else :data="invoices" class="cf-table" stripe>
            <el-table-column prop="invoice_no" label="发票号" />
            <el-table-column prop="invoice_date" label="开票日期" />
            <el-table-column prop="company_name" label="开票公司" />
            <el-table-column label="金额" align="right"><template #default="{ row }"><span class="cf-money">{{ formatMoney(row.amount) }}</span></template></el-table-column>
            <el-table-column label="操作" width="160" fixed="right">
              <template #default="{ row }">
                <el-tooltip content="修改这张发票" placement="top">
                  <el-button link type="primary" @click="openInvoiceDialog(row)"><el-icon><Edit /></el-icon>修改</el-button>
                </el-tooltip>
                <el-popconfirm title="确定删除该发票吗？" @confirm="deleteInvoiceRow(row)"><template #reference><el-button link type="danger"><el-icon><Delete /></el-icon>删除</el-button></template></el-popconfirm>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="计价" name="valuations">
          <el-button type="primary" @click="openValuationDialog" style="margin-bottom: 12px"><el-icon><Plus /></el-icon>新增计价</el-button>
          <AppEmpty v-if="valuations.length === 0" description="还没有计价，新增一期计价">
            <template #action>
              <el-button type="primary" @click="openValuationDialog"><el-icon><Plus /></el-icon>新增计价</el-button>
            </template>
          </AppEmpty>
          <el-table v-else :data="valuations" class="cf-table" stripe>
            <el-table-column prop="period_label" label="期次" />
            <el-table-column prop="valuation_date" label="计价日期" />
            <el-table-column label="本期金额" align="right"><template #default="{ row }"><span class="cf-money">{{ formatMoney(row.amount) }}</span></template></el-table-column>
            <el-table-column label="操作" width="160" fixed="right">
              <template #default="{ row }">
                <el-tooltip content="修改这期计价" placement="top">
                  <el-button link type="primary" @click="openValuationDialog(row)"><el-icon><Edit /></el-icon>修改</el-button>
                </el-tooltip>
                <el-popconfirm title="确定删除该计价吗？" @confirm="deleteValuationRow(row)"><template #reference><el-button link type="danger"><el-icon><Delete /></el-icon>删除</el-button></template></el-popconfirm>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <el-dialog v-model="invoiceDialog" :title="editingInvoice ? '修改发票' : '新增发票'" width="560px" class="cf-dialog">
      <el-form :model="invoiceForm" label-width="110px">
        <el-form-item label="发票号"><el-input v-model="invoiceForm.invoice_no" /></el-form-item>
        <el-form-item label="开票日期"><el-date-picker v-model="invoiceForm.invoice_date" type="date" value-format="YYYY-MM-DD" /></el-form-item>
        <el-form-item label="开票公司">
          <el-select v-model="invoiceForm.company_id" style="width: 100%">
            <el-option v-for="c in contract.companies || []" :key="c.company_id" :label="c.company_name" :value="c.company_id" />
          </el-select>
        </el-form-item>
        <el-form-item label="发票类型">
          <el-select v-model="invoiceForm.invoice_type" style="width: 100%">
            <el-option v-for="t in INVOICE_TYPES" :key="t" :label="t" :value="t" />
          </el-select>
        </el-form-item>
        <el-form-item label="价税合计"><MoneyInput v-model="invoiceForm.amount" /></el-form-item>
        <el-form-item label="税率"><el-input v-model="invoiceForm.tax_rate" /></el-form-item>
        <el-form-item label="税额"><MoneyInput v-model="invoiceForm.tax_amount" /></el-form-item>
      </el-form>
      <template #footer><el-button @click="invoiceDialog = false">取消</el-button><el-button type="primary" @click="saveInvoice">保存</el-button></template>
    </el-dialog>

    <el-dialog v-model="valuationDialog" :title="editingValuation ? '修改计价' : '新增计价'" width="520px" class="cf-dialog">
      <el-form :model="valuationForm" label-width="110px">
        <el-form-item label="期次"><el-input v-model="valuationForm.period_label" placeholder="如 2026 年 11 月 / 第 3 期" /></el-form-item>
        <el-form-item label="计价日期"><el-date-picker v-model="valuationForm.valuation_date" type="date" value-format="YYYY-MM-DD" /></el-form-item>
        <el-form-item label="本期金额"><MoneyInput v-model="valuationForm.amount" /></el-form-item>
      </el-form>
      <template #footer><el-button @click="valuationDialog = false">取消</el-button><el-button type="primary" @click="saveValuation">保存</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getContractUp, updateContractUp } from '@/api/contracts.js'
import { listAttachments } from '@/api/attachments.js'
import { createInvoice, deleteInvoice, listInvoices, updateInvoice } from '@/api/invoices.js'
import { createValuation, deleteValuation, listValuations, updateValuation } from '@/api/valuations.js'
import AttachmentList from '@/components/AttachmentList.vue'
import MoneyInput from '@/components/MoneyInput.vue'
import { Delete, Edit, Plus } from '@element-plus/icons-vue'
import { INVOICE_TYPES } from '@/constants/index.js'
import { downloadAttachmentFile } from '@/utils/attachment.js'
import { formatMoney } from '@/utils/money.js'
import PageHeader from '@/components/PageHeader.vue'
import StatCard from '@/components/StatCard.vue'
import AppEmpty from '@/components/AppEmpty.vue'

const route = useRoute()
const router = useRouter()
const contractId = Number(route.params.contractId)
const contract = ref({})
const form = reactive({ client_name: '', contract_no: '', contract_name: '', sign_date: '', amount: '' })
const loading = ref(false)
const activeTab = ref('info')
const contractFiles = ref([])
const invoices = ref([])
const valuations = ref([])
const invoiceDialog = ref(false)
const editingInvoice = ref(null)
const invoiceForm = reactive({ invoice_no: '', invoice_date: '', company_id: null, invoice_type: '', amount: '', tax_rate: '', tax_amount: '' })
const valuationDialog = ref(false)
const editingValuation = ref(null)
const valuationForm = reactive({ period_label: '', valuation_date: '', amount: '' })

async function loadContractFiles() {
  const files = await listAttachments({ bizType: 'contract_up', bizId: contractId }).catch(() => null)
  contractFiles.value = Array.isArray(files) ? files : files?.list || []
}

async function load() {
  loading.value = true
  try {
    contract.value = await getContractUp(contractId)
    Object.assign(form, contract.value)
    await loadContractFiles()
    const inv = await listInvoices('up', contractId).catch(() => null)
    invoices.value = inv?.list || inv || []
    const val = await listValuations('up', contractId).catch(() => null)
    valuations.value = val?.list || val || []
  } catch (error) {
    ElMessage.error(error?.message || '加载合同详情失败')
  } finally {
    loading.value = false
  }
}

async function saveInfo() {
  try {
    await updateContractUp(contractId, { ...form })
    ElMessage.success('保存成功')
    await load()
  } catch (error) {
    ElMessage.error(error?.message || '保存失败')
  }
}

/** 下载合同文件：走已有的附件下载接口，用上传时的原文件名 */
async function downloadFile(file) {
  try {
    await downloadAttachmentFile(file)
  } catch (error) {
    ElMessage.error(error?.message || '下载失败')
  }
}

function openInvoiceDialog(row) {
  editingInvoice.value = row || null
  Object.assign(invoiceForm, row || { invoice_no: '', invoice_date: '', company_id: null, invoice_type: '', amount: '', tax_rate: '', tax_amount: '' })
  invoiceDialog.value = true
}

async function saveInvoice() {
  try {
    if (editingInvoice.value) await updateInvoice(editingInvoice.value.id, { ...invoiceForm })
    else await createInvoice('up', contractId, { ...invoiceForm, direction: 'out' })
    ElMessage.success('保存成功')
    invoiceDialog.value = false
    await load()
  } catch (error) {
    ElMessage.error(error?.message || '保存失败')
  }
}

async function deleteInvoiceRow(row) {
  try {
    await deleteInvoice(row.id)
    ElMessage.success('已删除')
    await load()
  } catch (error) {
    ElMessage.error(error?.message || '删除失败')
  }
}

function openValuationDialog(row) {
  editingValuation.value = row || null
  Object.assign(valuationForm, row || { period_label: '', valuation_date: '', amount: '' })
  valuationDialog.value = true
}

async function saveValuation() {
  try {
    if (editingValuation.value) await updateValuation(editingValuation.value.id, { ...valuationForm })
    else await createValuation('up', contractId, { ...valuationForm })
    ElMessage.success('保存成功')
    valuationDialog.value = false
    await load()
  } catch (error) {
    ElMessage.error(error?.message || '保存失败')
  }
}

async function deleteValuationRow(row) {
  try {
    await deleteValuation(row.id)
    ElMessage.success('已删除')
    await load()
  } catch (error) {
    ElMessage.error(error?.message || '删除失败')
  }
}

onMounted(load)
</script>


