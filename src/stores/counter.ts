import { ref } from 'vue'
import { defineStore } from 'pinia'
import type { Assignment, ProgressInfo } from '@/types'

export const useUploadStore = defineStore('upload', () => {
  // 状态
  const assignments = ref<Assignment[]>([])
  const currentUpload = ref<Assignment | null>(null)
  const uploadProgress = ref<ProgressInfo>({
    current: 0,
    total: 0,
    percentage: 0,
    status: 'pending',
  })
  const isUploading = ref(false)

  // 操作
  function addAssignment(assignment: Assignment) {
    assignments.value.push(assignment)
  }

  function updateAssignment(id: string, updates: Partial<Assignment>) {
    const index = assignments.value.findIndex((a) => a.id === id)
    if (index !== -1) {
      assignments.value[index] = { ...assignments.value[index], ...updates }
    }
  }

  function removeAssignment(id: string) {
    const index = assignments.value.findIndex((a) => a.id === id)
    if (index !== -1) {
      assignments.value.splice(index, 1)
    }
  }

  function setCurrentUpload(assignment: Assignment | null) {
    currentUpload.value = assignment
  }

  function updateUploadProgress(progress: ProgressInfo) {
    uploadProgress.value = progress
  }

  function setUploading(status: boolean) {
    isUploading.value = status
  }

  function clearAssignments() {
    assignments.value = []
    currentUpload.value = null
    uploadProgress.value = {
      current: 0,
      total: 0,
      percentage: 0,
      status: 'pending',
    }
    isUploading.value = false
  }

  return {
    // 状态
    assignments,
    currentUpload,
    uploadProgress,
    isUploading,
    // 操作
    addAssignment,
    updateAssignment,
    removeAssignment,
    setCurrentUpload,
    updateUploadProgress,
    setUploading,
    clearAssignments,
  }
})
