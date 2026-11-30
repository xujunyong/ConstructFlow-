<template>
  <!-- 统计卡片（Ant Design Pro / Arco Design Pro 的 KPI 卡片模式）：数值 + 单位 + 提示；可点击时悬停上浮并显示箭头 -->
  <div
    :class="['cf-stat-card', { 'cf-stat-card--clickable': clickable, 'cf-stat-card--danger': danger }]"
    :title="clickable ? hint || '点击查看' : undefined"
    @click="handleClick"
  >
    <div class="cf-stat-card-label">
      <slot name="icon" />
      <span>{{ label }}</span>
      <el-icon v-if="clickable" class="cf-stat-arrow"><ArrowRight /></el-icon>
    </div>
    <div class="cf-stat-card-value">{{ value }}<span v-if="unit" class="cf-stat-unit">{{ unit }}</span></div>
    <div v-if="hint" class="cf-stat-card-hint">{{ hint }}</div>
  </div>
</template>

<script setup>
import { ArrowRight } from '@element-plus/icons-vue'

const props = defineProps({
  label: { type: String, required: true },
  value: { type: [String, Number], required: true },
  unit: { type: String, default: '' },
  hint: { type: String, default: '' },
  clickable: { type: Boolean, default: false },
  danger: { type: Boolean, default: false }
})
const emit = defineEmits(['click'])

function handleClick() {
  if (props.clickable) emit('click')
}
</script>
