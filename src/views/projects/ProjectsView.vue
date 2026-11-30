<template>
  <div>
    <PageHeader
      title="项目列表"
      subtitle="全部项目都在这里，不挂在某个公司下面；点项目名称或「进入项目」打开项目详情。"
    />
    <ProjectList :key="route.fullPath" :initial-status="route.query.status || ''" />
  </div>
</template>

<script setup>
import { useRoute } from 'vue-router'
import PageHeader from '@/components/PageHeader.vue'
import ProjectList from '@/components/ProjectList.vue'

const route = useRoute()
</script>
