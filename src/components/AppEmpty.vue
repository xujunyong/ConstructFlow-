<template>
  <!-- 带引导操作的空状态：不要只显示一张空表，要告诉用户下一步能做什么 -->
  <div style="padding: 16px 0">
    <el-empty :description="description">
      <template v-if="$slots.action" #default>
        <slot name="action" />
      </template>
    </el-empty>
  </div>
</template>

<script setup>
defineProps({
  description: { type: String, default: '暂无数据' }
})
</script>
