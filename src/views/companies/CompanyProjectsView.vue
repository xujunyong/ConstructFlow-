<template>
  <div>
    <PageHeader
      :title="companyName ? `${companyName} 的项目` : '公司项目列表'"
      subtitle="只看这家公司参与的项目；点项目名称或「进入项目」打开项目详情。"
      show-back
    />
    <!-- 只看这家公司的项目：复用独立项目列表的 ProjectList 组件，不复制一份 -->
    <ProjectList :company-id="companyId" />
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { listCompanies } from '@/api/companies.js'
import { useAppStore } from '@/stores/app.js'
import PageHeader from '@/components/PageHeader.vue'
import ProjectList from '@/components/ProjectList.vue'

const route = useRoute()
const appStore = useAppStore()
const companyId = Number(route.params.companyId)
const companyName = ref(appStore.currentCompanyName || '')

onMounted(async () => {
  if (!companyName.value) {
    const companies = await listCompanies({ pageSize: 100 }).catch(() => null)
    companyName.value = (companies?.list || []).find((c) => c.id === companyId)?.name || ''
  }
})
</script>
