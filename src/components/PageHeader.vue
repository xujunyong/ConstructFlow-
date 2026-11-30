<template>
  <!-- 页面标题区（Ant Design Pro PageContainer 模式）：标题 + 副标题 + 返回 + 操作按钮 -->
  <div class="cf-page-header">
    <div class="cf-page-header-main">
      <div class="cf-page-title">
        <el-button v-if="showBack" link class="cf-back-btn" @click="goBack" title="返回上一页">
          <el-icon><ArrowLeft /></el-icon>返回
        </el-button>
        <slot name="icon" />
        <span>{{ title }}</span>
        <slot name="extra" />
      </div>
      <div v-if="subtitle || $slots.subtitle" class="cf-page-subtitle">
        <slot name="subtitle">{{ subtitle }}</slot>
      </div>
    </div>
    <div v-if="$slots.actions" class="cf-page-actions">
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup>
import { ArrowLeft } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'

defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  showBack: { type: Boolean, default: false }
})

const router = useRouter()
function goBack() {
  router.back()
}
</script>
