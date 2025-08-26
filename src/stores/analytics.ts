import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import type { AnalyticsData, TimeRange } from '@/types'

export const useAnalyticsStore = defineStore('analytics', () => {
  // 状态
  const analyticsData = ref<AnalyticsData | null>(null)
  const selectedTimeRange = ref<TimeRange>({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30天前
    end: new Date(),
  })
  const selectedClass = ref<string>('')
  const isLoading = ref(false)

  // 操作
  function setAnalyticsData(data: AnalyticsData) {
    analyticsData.value = data
  }

  function setTimeRange(range: TimeRange) {
    selectedTimeRange.value = range
  }

  function setSelectedClass(classId: string) {
    selectedClass.value = classId
  }

  function setLoading(status: boolean) {
    isLoading.value = status
  }

  function clearAnalyticsData() {
    analyticsData.value = null
    isLoading.value = false
  }

  // 获取器
  const hasData = computed(() => analyticsData.value !== null)
  const isEmpty = computed(() => !hasData.value || analyticsData.value?.scoreDistribution.length === 0)

  return {
    // 状态
    analyticsData,
    selectedTimeRange,
    selectedClass,
    isLoading,
    // 计算属性
    hasData,
    isEmpty,
    // 操作
    setAnalyticsData,
    setTimeRange,
    setSelectedClass,
    setLoading,
    clearAnalyticsData,
  }
})
