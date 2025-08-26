import { ref } from 'vue'
import { defineStore } from 'pinia'
import type { Assignment, GradingResult, GradingStandard, GradingProgress } from '@/types'

export const useGradingStore = defineStore('grading', () => {
  // 状态
  const gradingResults = ref<GradingResult[]>([])
  const currentGrading = ref<Assignment | null>(null)
  const gradingProgress = ref<GradingProgress>({
    assignmentId: '',
    totalCount: 0,
    completedCount: 0,
    failedCount: 0,
    progress: 0,
    status: 'pending'
  })
  const isGrading = ref(false)
  const gradingStandards = ref<GradingStandard[]>([])

  // 操作
  function addGradingResult(result: GradingResult) {
    gradingResults.value.push(result)
  }

  function updateGradingResult(id: string, updates: Partial<GradingResult>) {
    const index = gradingResults.value.findIndex((r) => r.id === id)
    if (index !== -1) {
      gradingResults.value[index] = { ...gradingResults.value[index], ...updates }
    }
  }

  function setCurrentGrading(assignment: Assignment | null) {
    currentGrading.value = assignment
  }

  function updateGradingProgress(progress: GradingProgress) {
    gradingProgress.value = progress
  }

  function setGrading(status: boolean) {
    isGrading.value = status
  }

  function setGradingStandards(standards: GradingStandard[]) {
    gradingStandards.value = standards
  }

  function clearGradingResults() {
    gradingResults.value = []
    currentGrading.value = null
    gradingProgress.value = {
      assignmentId: '',
      totalCount: 0,
      completedCount: 0,
      failedCount: 0,
      progress: 0,
      status: 'pending'
    }
    isGrading.value = false
  }

  return {
    // 状态
    gradingResults,
    currentGrading,
    gradingProgress,
    isGrading,
    gradingStandards,
    // 操作
    addGradingResult,
    updateGradingResult,
    setCurrentGrading,
    updateGradingProgress,
    setGrading,
    setGradingStandards,
    clearGradingResults,
  }
})
