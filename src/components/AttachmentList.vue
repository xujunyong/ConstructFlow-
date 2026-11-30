<template>
  <div>
    <el-upload
      :auto-upload="false"
      :show-file-list="false"
      :on-change="handleFileChange"
    >
      <el-button type="primary" size="small" title="选择文件上传为附件"><el-icon><Upload /></el-icon>上传附件</el-button>
    </el-upload>
    <el-empty v-if="!loading && attachments.length === 0" description="暂无附件，点击上方“上传附件”添加">
      <el-button type="primary" size="small" @click="$el.querySelector('.el-upload__input')?.click()">上传附件</el-button>
    </el-empty>
    <el-table v-else v-loading="loading" :data="attachments" class="cf-table" stripe style="width: 100%">
      <el-table-column prop="file_name" label="文件名" />
      <el-table-column label="大小" width="120">
        <template #default="{ row }">{{ formatFileSize(row.file_size) }}</template>
      </el-table-column>
      <el-table-column prop="created_at" label="上传时间" width="180">
        <template #default="{ row }">{{ formatDateTime(row.created_at) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="180">
        <template #default="{ row }">
          <el-tooltip content="下载原文件" placement="top">
            <el-button link type="primary" @click="handleDownload(row)"><el-icon><Download /></el-icon>下载</el-button>
          </el-tooltip>
          <el-popconfirm title="确定删除该附件吗？只删文件和附件记录，不动业务记录。" @confirm="handleDelete(row)">
            <template #reference>
              <el-button link type="danger"><el-icon><Delete /></el-icon>删除</el-button>
            </template>
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Delete, Download, Upload } from '@element-plus/icons-vue'
import { deleteAttachment, listAttachments, uploadAttachment } from '@/api/attachments.js'
import { downloadAttachmentFile, validateAttachmentFile } from '@/utils/attachment.js'
import { formatDateTime, formatFileSize } from '@/utils/format.js'

/**
 * 共用附件组件：列表、上传、下载、删除、失败原因提示。
 * 合同、发票、计价、付款、欠款书各页签共用，不在各处重复写。
 */
const props = defineProps({
  bizType: { type: String, required: true },
  bizId: { type: [Number, String], required: true }
})
const emit = defineEmits(['changed'])

const attachments = ref([])
const loading = ref(false)

async function load() {
  if (!props.bizId) return
  loading.value = true
  try {
    const data = await listAttachments({ bizType: props.bizType, bizId: props.bizId })
    attachments.value = Array.isArray(data) ? data : data?.list || []
  } catch {
    attachments.value = []
  } finally {
    loading.value = false
  }
}

async function handleFileChange(uploadFile) {
  const file = uploadFile.raw
  if (!file) return
  const check = validateAttachmentFile(file)
  if (!check.ok) {
    ElMessage.error(check.message)
    return
  }
  const formData = new FormData()
  formData.append('bizType', props.bizType)
  formData.append('bizId', String(props.bizId))
  formData.append('file', file)
  try {
    await uploadAttachment(formData)
    ElMessage.success('上传成功')
    await load()
    emit('changed')
  } catch (error) {
    ElMessage.error(error?.message || '上传失败')
  }
}

async function handleDownload(row) {
  try {
    await downloadAttachmentFile(row)
  } catch (error) {
    ElMessage.error(error?.message || '下载失败')
  }
}

async function handleDelete(row) {
  try {
    await deleteAttachment(row.id)
    ElMessage.success('已删除')
    await load()
    emit('changed')
  } catch (error) {
    ElMessage.error(error?.message || '删除失败')
  }
}

watch(() => [props.bizType, props.bizId], load, { immediate: true })
defineExpose({ load })
</script>
