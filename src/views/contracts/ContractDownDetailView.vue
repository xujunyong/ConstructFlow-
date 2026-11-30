<template>
  <div v-loading="loading">
    <PageHeader
      :title="contract.contract_name || contract.contract_no || '对下合同详情'"
      :subtitle="`签约方 ${contract.counterparty_name || '—'}　·　类别 ${CONTRACT_CATEGORY_LABEL[contract.category] || contract.category}　·　签约公司 ${contract.company_name || '—'}　·　合同编号 ${contract.contract_no || '—'}`"
      show-back
    >
      <template #extra>
        <el-tag type="warning">对下合同</el-tag>
      </template>
    </PageHeader>

    <div class="cf-stat-grid">
      <StatCard label="合同金额" :value="formatMoney(contract.amount)" unit="元" />
      <StatCard label="累计收票" :value="formatMoney(contract.totalInvoiceAmount)" unit="元" :danger="Boolean(contract.overInvoice)" :hint="contract.overInvoice ? '已超合同金额' : ''" />
      <StatCard label="累计计价" :value="formatMoney(contract.totalValuationAmount)" unit="元" :danger="Boolean(contract.overValuation)" :hint="contract.overValuation ? '已超合同金额' : ''" />
      <StatCard label="累计付款" :value="formatMoney(contract.totalPaymentAmount)" unit="元" :danger="Boolean(contract.overPayment)" :hint="contract.overPayment ? '已超累计计价' : ''" />
      <StatCard label="参考欠款" :value="formatMoney(contract.referenceArrears)" unit="元" danger hint="累计计价 − 累计付款" />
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
            <el-form-item label="签约方"><el-input v-model="form.counterparty_name" /></el-form-item>
            <el-form-item label="合同编号"><el-input v-model="form.contract_no" /></el-form-item>
            <el-form-item label="合同名称"><el-input v-model="form.contract_name" /></el-form-item>
            <el-form-item label="签约日期"><el-date-picker v-model="form.sign_date" type="date" value-format="YYYY-MM-DD" /></el-form-item>
            <el-form-item label="合同金额"><MoneyInput v-model="form.amount" /></el-form-item>
            <el-form-item><el-button type="primary" @click="saveInfo">保存修改</el-button></el-form-item>
          </el-form>
          <h4>合同附件</h4>
          <AttachmentList biz-type="contract_down" :biz-id="contractId" @changed="loadContractFiles" />
        </el-tab-pane>
        <el-tab-pane label="开票" name="invoices">
          <p>方向：签约方开给我方（收票）</p>
          <el-button type="primary" @click="openInvoiceDialog" style="margin-bottom: 12px"><el-icon><Plus /></el-icon>新增发票</el-button>
          <AppEmpty v-if="invoices.length === 0" description="还没有发票，新增一张签约方开给我方的发票">
            <template #action>
              <el-button type="primary" @click="openInvoiceDialog"><el-icon><Plus /></el-icon>新增发票</el-button>
            </template>
          </AppEmpty>
          <el-table v-else :data="invoices" class="cf-table" stripe>
            <el-table-column prop="invoice_no" label="发票号" />
            <el-table-column prop="invoice_date" label="开票日期" />
            <el-table-column prop="company_name" label="收票公司" />
            <el-table-column label="金额" align="right"><template #default="{ row }">{{ formatMoney(row.amount) }}</template></el-table-column>
            <el-table-column label="操作" width="160">
              <template #default="{ row }">
                <el-tooltip content="修改" placement="top"><el-button link type="primary" @click="openInvoiceDialog(row)"><el-icon><Edit /></el-icon>修改</el-button></el-tooltip>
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
            <el-table-column label="本期金额" align="right"><template #default="{ row }">{{ formatMoney(row.amount) }}</template></el-table-column>
            <el-table-column label="操作" width="160">
              <template #default="{ row }">
                <el-tooltip content="修改" placement="top"><el-button link type="primary" @click="openValuationDialog(row)"><el-icon><Edit /></el-icon>修改</el-button></el-tooltip>
                <el-popconfirm title="确定删除该计价吗？已进入欠款确认的计价后端会拒绝删除。" @confirm="deleteValuationRow(row)"><template #reference><el-button link type="danger"><el-icon><Delete /></el-icon>删除</el-button></template></el-popconfirm>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="付款" name="payments">
          <el-button type="primary" @click="openPaymentDialog" style="margin-bottom: 12px"><el-icon><Plus /></el-icon>新增付款</el-button>
          <AppEmpty v-if="payments.length === 0" description="还没有付款，新增一笔付款">
            <template #action>
              <el-button type="primary" @click="openPaymentDialog"><el-icon><Plus /></el-icon>新增付款</el-button>
            </template>
          </AppEmpty>
          <el-table v-else :data="payments" class="cf-table" stripe>
            <el-table-column prop="pay_date" label="付款日期" />
            <el-table-column prop="company_name" label="付款公司" />
            <el-table-column prop="pay_method" label="付款方式" />
            <el-table-column prop="handler" label="经办人" />
            <el-table-column label="金额" align="right"><template #default="{ row }">{{ formatMoney(row.amount) }}</template></el-table-column>
            <el-table-column label="操作" width="160">
              <template #default="{ row }">
                <el-tooltip content="修改" placement="top"><el-button link type="primary" @click="openPaymentDialog(row)"><el-icon><Edit /></el-icon>修改</el-button></el-tooltip>
                <el-popconfirm title="确定删除该付款吗？" @confirm="deletePaymentRow(row)"><template #reference><el-button link type="danger"><el-icon><Delete /></el-icon>删除</el-button></template></el-popconfirm>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="欠款书" name="arrears">
          <p>系统参考欠款（累计计价 - 累计付款）：{{ formatMoney(contract.referenceArrears) }}</p>
          <el-button type="primary" @click="openArrearsDialog" style="margin-bottom: 12px"><el-icon><Plus /></el-icon>登记欠款书</el-button>
          <AppEmpty v-if="arrearsList.length === 0" description="还没有欠款书，登记一份欠款书">
            <template #action>
              <el-button type="primary" @click="openArrearsDialog"><el-icon><Plus /></el-icon>登记欠款书</el-button>
            </template>
          </AppEmpty>
          <el-table v-else :data="arrearsList" class="cf-table" stripe>
            <el-table-column prop="confirm_date" label="确认日期" />
            <el-table-column label="欠款金额" align="right"><template #default="{ row }">{{ formatMoney(row.arrears_amount) }}</template></el-table-column>
            <el-table-column prop="diff_reason" label="差异说明" />
            <el-table-column label="操作" width="160">
              <template #default="{ row }">
                <el-tooltip content="修改" placement="top"><el-button link type="primary" @click="openArrearsDialog(row)"><el-icon><Edit /></el-icon>修改</el-button></el-tooltip>
                <el-popconfirm title="确定删除该欠款书吗？" @confirm="deleteArrearsRow(row)"><template #reference><el-button link type="danger"><el-icon><Delete /></el-icon>删除</el-button></template></el-popconfirm>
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
        <el-form-item label="收票公司"><el-input v-model="invoiceForm.company_id" placeholder="默认等于合同签约公司" /></el-form-item>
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

    <el-dialog v-model="paymentDialog" :title="editingPayment ? '修改付款' : '新增付款'" width="560px" class="cf-dialog">
      <el-form :model="paymentForm" label-width="110px">
        <el-form-item label="付款日期"><el-date-picker v-model="paymentForm.pay_date" type="date" value-format="YYYY-MM-DD" /></el-form-item>
        <el-form-item label="付款公司"><el-input v-model="paymentForm.company_id" placeholder="默认等于合同签约公司" /></el-form-item>
        <el-form-item label="付款金额"><MoneyInput v-model="paymentForm.amount" /></el-form-item>
        <el-form-item label="付款方式">
          <el-select v-model="paymentForm.pay_method" style="width: 100%">
            <el-option v-for="m in PAY_METHODS" :key="m" :label="m" :value="m" />
          </el-select>
        </el-form-item>
        <el-form-item label="经办人"><el-input v-model="paymentForm.handler" /></el-form-item>
      </el-form>
      <template #footer><el-button @click="paymentDialog = false">取消</el-button><el-button type="primary" @click="savePayment">保存</el-button></template>
    </el-dialog>

    <el-dialog v-model="arrearsDialog" :title="editingArrears ? '修改欠款书' : '登记欠款书'" width="520px" class="cf-dialog">
      <el-form :model="arrearsForm" label-width="110px">
        <el-form-item label="确认日期"><el-date-picker v-model="arrearsForm.confirm_date" type="date" value-format="YYYY-MM-DD" /></el-form-item>
        <el-form-item label="欠款金额"><MoneyInput v-model="arrearsForm.arrears_amount" /></el-form-item>
        <el-form-item label="差异说明"><el-input v-model="arrearsForm.diff_reason" type="textarea" placeholder="登记金额与系统参考欠款不一致时必填" /></el-form-item>
      </el-form>
      <template #footer><el-button @click="arrearsDialog = false">取消</el-button><el-button type="primary" @click="saveArrears">保存</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { createArrears, deleteArrears, listArrears, updateArrears } from '@/api/arrears.js'
import { getContractDown, updateContractDown } from '@/api/contracts.js'
import { listAttachments } from '@/api/attachments.js'
import { createInvoice, deleteInvoice, listInvoices, updateInvoice } from '@/api/invoices.js'
import { createPayment, deletePayment, listPayments, updatePayment } from '@/api/payments.js'
import { createValuation, deleteValuation, listValuations, updateValuation } from '@/api/valuations.js'
import AttachmentList from '@/components/AttachmentList.vue'
import MoneyInput from '@/components/MoneyInput.vue'
import { Delete, Edit, Plus } from '@element-plus/icons-vue'
import { CONTRACT_CATEGORY_LABEL, INVOICE_TYPES, PAY_METHODS } from '@/constants/index.js'
import { downloadAttachmentFile } from '@/utils/attachment.js'
import { formatMoney } from '@/utils/money.js'
import PageHeader from '@/components/PageHeader.vue'
import StatCard from '@/components/StatCard.vue'
import AppEmpty from '@/components/AppEmpty.vue'

const route = useRoute()
const router = useRouter()
const contractId = Number(route.params.contractId)
const contract = ref({})
const form = reactive({ counterparty_name: '', contract_no: '', contract_name: '', sign_date: '', amount: '' })
const loading = ref(false)
const activeTab = ref('info')
const contractFiles = ref([])
const invoices = ref([])
const valuations = ref([])
const payments = ref([])
const arrearsList = ref([])
const invoiceDialog = ref(false)
const editingInvoice = ref(null)
const invoiceForm = reactive({ invoice_no: '', invoice_date: '', company_id: '', invoice_type: '', amount: '', tax_rate: '', tax_amount: '' })
const valuationDialog = ref(false)
const editingValuation = ref(null)
const valuationForm = reactive({ period_label: '', valuation_date: '', amount: '' })
const paymentDialog = ref(false)
const editingPayment = ref(null)
const paymentForm = reactive({ pay_date: '', company_id: '', amount: '', pay_method: '', handler: '' })
const arrearsDialog = ref(false)
const editingArrears = ref(null)
const arrearsForm = reactive({ confirm_date: '', arrears_amount: '', diff_reason: '' })

async function loadContractFiles() {
  const files = await listAttachments({ bizType: 'contract_down', bizId: contractId }).catch(() => null)
  contractFiles.value = Array.isArray(files) ? files : files?.list || []
}

async function load() {
  loading.value = true
  try {
    contract.value = await getContractDown(contractId)
    Object.assign(form, contract.value)
    await loadContractFiles()
    const inv = await listInvoices('down', contractId).catch(() => null)
    invoices.value = inv?.list || inv || []
    const val = await listValuations('down', contractId).catch(() => null)
    valuations.value = val?.list || val || []
    const pay = await listPayments(contractId).catch(() => null)
    payments.value = pay?.list || pay || []
    const arr = await listArrears(contractId).catch(() => null)
    arrearsList.value = arr?.list || arr?.arrears || arr || []
    if (arr?.referenceArrears) contract.value.referenceArrears = arr.referenceArrears
  } catch (error) {
    ElMessage.error(error?.message || '加载合同详情失败')
  } finally {
    loading.value = false
  }
}

async function saveInfo() {
  try {
    await updateContractDown(contractId, { ...form })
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
  Object.assign(invoiceForm, row || { invoice_no: '', invoice_date: '', company_id: contract.value.company_id || '', invoice_type: '', amount: '', tax_rate: '', tax_amount: '' })
  invoiceDialog.value = true
}

async function saveInvoice() {
  try {
    if (editingInvoice.value) await updateInvoice(editingInvoice.value.id, { ...invoiceForm })
    else await createInvoice('down', contractId, { ...invoiceForm, direction: 'in' })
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
    else await createValuation('down', contractId, { ...valuationForm })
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

function openPaymentDialog(row) {
  editingPayment.value = row || null
  Object.assign(paymentForm, row || { pay_date: '', company_id: contract.value.company_id || '', amount: '', pay_method: '', handler: '' })
  paymentDialog.value = true
}

async function savePayment() {
  try {
    if (editingPayment.value) await updatePayment(editingPayment.value.id, { ...paymentForm })
    else await createPayment(contractId, { ...paymentForm })
    ElMessage.success('保存成功')
    paymentDialog.value = false
    await load()
  } catch (error) {
    ElMessage.error(error?.message || '保存失败')
  }
}

async function deletePaymentRow(row) {
  try {
    await deletePayment(row.id)
    ElMessage.success('已删除')
    await load()
  } catch (error) {
    ElMessage.error(error?.message || '删除失败')
  }
}

function openArrearsDialog(row) {
  editingArrears.value = row || null
  Object.assign(arrearsForm, row || { confirm_date: '', arrears_amount: '', diff_reason: '' })
  arrearsDialog.value = true
}

async function saveArrears() {
  try {
    if (editingArrears.value) await updateArrears(editingArrears.value.id, { ...arrearsForm })
    else await createArrears(contractId, { ...arrearsForm })
    ElMessage.success('保存成功')
    arrearsDialog.value = false
    await load()
  } catch (error) {
    ElMessage.error(error?.message || '保存失败')
  }
}

async function deleteArrearsRow(row) {
  try {
    await deleteArrears(row.id)
    ElMessage.success('已删除')
    await load()
  } catch (error) {
    ElMessage.error(error?.message || '删除失败')
  }
}

onMounted(load)
</script>


