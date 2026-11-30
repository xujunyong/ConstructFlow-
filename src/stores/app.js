import { ref } from 'vue'
import { defineStore } from 'pinia'

/**
 * 应用上下文 store：只存当前公司 / 项目上下文，
 * 业务列表数据不放 Pinia，由各页面自行请求。
 */
export const useAppStore = defineStore('app', () => {
  const currentCompanyId = ref(null)
  const currentCompanyName = ref('')
  const currentProjectId = ref(null)
  const currentProjectName = ref('')

  function setCompany(id, name = '') {
    currentCompanyId.value = id
    currentCompanyName.value = name
  }

  function setProject(id, name = '') {
    currentProjectId.value = id
    currentProjectName.value = name
  }

  function clearProject() {
    currentProjectId.value = null
    currentProjectName.value = ''
  }

  return {
    currentCompanyId,
    currentCompanyName,
    currentProjectId,
    currentProjectName,
    setCompany,
    setProject,
    clearProject
  }
})
