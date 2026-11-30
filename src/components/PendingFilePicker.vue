<template>
  <div>
    <el-upload
      :file-list="fileList"
      :auto-upload="false"
      :multiple="true"
      :on-change="handleChange"
      :on-remove="handleRemove"
    >
      <el-button type="primary" size="small">选择合同文件</el-button>
      <template #tip>
        <div class="el-upload__tip">
          支持 pdf、jpg、jpeg、png、doc、docx、xls、xlsx，单个文件不超过 20MB，可多选；
          文件只先选好不上传，提交新增合同时随合同一起上传。
        </div>
      </template>
    </el-upload>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { validateAttachmentFile } from '@/utils/attachment.js'

/**
 * 待提交文件选择器：只选文件、不上传。
 * 校验用公共的 validateAttachmentFile（格式与大小上限见设计文档第 9.1 节），
 * 已选文件可直接在列表里删除（未提交的文件，不产生任何接口调用）。
 * 父组件在新增合同成功后，把 v-model 里的 File 数组交给
 * uploadContractFiles(bizType, 新合同 id, files) 逐个上传。
 */
const props = defineProps({
  modelValue: { type: Array, default: () => [] }
})
const emit = defineEmits(['update:modelValue'])

const fileList = ref([])

function syncModel() {
  emit('update:modelValue', fileList.value.map((f) => f.raw).filter(Boolean))
}

function handleChange(file, files) {
  const check = validateAttachmentFile(file.raw)
  if (!check.ok) {
    ElMessage.error(check.message)
    fileList.value = files.filter((f) => f.uid !== file.uid)
    syncModel()
    return
  }
  fileList.value = files
  syncModel()
}

function handleRemove(_file, files) {
  fileList.value = files
  syncModel()
}

// 父组件清空 v-model（如提交成功后重置表单）时，同步清空上传列表
watch(
  () => props.modelValue,
  (value) => {
    if (!value || value.length === 0) fileList.value = []
  },
  { deep: true }
)
</script>
