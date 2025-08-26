import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { useAnalyticsStore } from '@/stores/analytics'
import { analyticsAPI } from '@/api/analytics'
import type { AnalyticsParams, ComparisonData } from '@/types'

export function useAnalytics() {
  const store = useAnalyticsStore()
  const isLoading = ref(false)
  const error = ref<string | null>(null)
  const comparisonData = ref<ComparisonData | null>(null)

  // 计算属性
  const analyticsData = computed(() => store.analyticsData)
  const selectedTimeRange = computed(() => store.selectedTimeRange)
  const selectedClass = computed(() => store.selectedClass)

  // 加载分析数据
  async function loadAnalyticsData(params: AnalyticsParams) {
    isLoading.value = true
    error.value = null
    store.setLoading(true)

    try {
      const data = await analyticsAPI.getAnalyticsData(params)
      store.setAnalyticsData(data)
      store.setTimeRange(params.timeRange)
      
      if (params.classId) {
        store.setSelectedClass(params.classId)
      }

      ElMessage.success('数据加载成功')
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '加载数据失败'
      error.value = errorMessage
      ElMessage.error(errorMessage)
      console.error('加载分析数据失败:', err)
    } finally {
      isLoading.value = false
      store.setLoading(false)
    }
  }

  // 加载对比分析数据
  async function loadComparisonData(
    currentParams: AnalyticsParams,
    previousParams: AnalyticsParams
  ) {
    isLoading.value = true
    error.value = null

    try {
      const data = await analyticsAPI.getComparisonData(currentParams, previousParams)
      comparisonData.value = data
      ElMessage.success('对比数据加载成功')
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '加载对比数据失败'
      error.value = errorMessage
      ElMessage.error(errorMessage)
      console.error('加载对比数据失败:', err)
    } finally {
      isLoading.value = false
    }
  }

  // 刷新数据
  async function refreshData() {
    if (!analyticsData.value) return

    const params: AnalyticsParams = {
      timeRange: selectedTimeRange.value,
      classId: selectedClass.value || undefined,
      includeKnowledgePoints: true,
      includeErrorAnalysis: true,
      includeTrends: true,
    }

    await loadAnalyticsData(params)
  }

  // 清除数据
  function clearData() {
    store.clearAnalyticsData()
    comparisonData.value = null
    error.value = null
  }

  // 获取成绩分布统计
  const scoreDistributionStats = computed(() => {
    if (!analyticsData.value || !analyticsData.value.scoreDistribution) return null

    const distribution = analyticsData.value.scoreDistribution
    const total = distribution.reduce((sum, item) => sum + (item.count || 0), 0)
    const average = analyticsData.value.classAverage || 0

    if (total === 0) {
      return {
        total: 0,
        average: 0,
        passRate: 0,
        excellentRate: 0,
      }
    }

    return {
      total,
      average,
      passRate: distribution
        .filter(item => {
          const range = item.range || ''
          const minScore = parseInt(range.split('-')[0]) || 0
          return minScore >= 60
        })
        .reduce((sum, item) => sum + (item.count || 0), 0) / total * 100,
      excellentRate: distribution
        .filter(item => {
          const range = item.range || ''
          const minScore = parseInt(range.split('-')[0]) || 0
          return minScore >= 90
        })
        .reduce((sum, item) => sum + (item.count || 0), 0) / total * 100,
    }
  })

  // 获取知识点掌握统计
  const knowledgePointStats = computed(() => {
    if (!analyticsData.value || !analyticsData.value.knowledgePoints) return null

    const points = analyticsData.value.knowledgePoints
    const totalPoints = points.length
    const masteredPoints = points.filter(p => (p.masteryRate || 0) >= 80).length
    const weakPoints = points.filter(p => (p.masteryRate || 0) < 60).length

    if (totalPoints === 0) {
      return {
        totalPoints: 0,
        masteredPoints: 0,
        weakPoints: 0,
        averageMasteryRate: 0,
        mostDifficult: [],
        bestMastered: [],
      }
    }

    return {
      totalPoints,
      masteredPoints,
      weakPoints,
      averageMasteryRate: points.reduce((sum, p) => sum + (p.masteryRate || 0), 0) / totalPoints,
      mostDifficult: points.sort((a, b) => (a.masteryRate || 0) - (b.masteryRate || 0)).slice(0, 3),
      bestMastered: points.sort((a, b) => (b.masteryRate || 0) - (a.masteryRate || 0)).slice(0, 3),
    }
  })

  // 获取错题分析统计
  const errorAnalysisStats = computed(() => {
    if (!analyticsData.value || !analyticsData.value.errorAnalysis) return null

    const errors = analyticsData.value.errorAnalysis
    const totalErrors = errors.reduce((sum, e) => sum + (e.errorCount || 0), 0)
    const averageErrorRate = errors.length > 0 
      ? errors.reduce((sum, e) => sum + (e.errorRate || 0), 0) / errors.length 
      : 0

    return {
      totalErrors,
      averageErrorRate,
      mostCommonErrors: errors.sort((a, b) => (b.errorCount || 0) - (a.errorCount || 0)).slice(0, 5),
      errorsByKnowledgePoint: errors.reduce((acc, error) => {
        if (error.knowledgePoints && Array.isArray(error.knowledgePoints)) {
          error.knowledgePoints.forEach(kp => {
            if (!acc[kp]) acc[kp] = 0
            acc[kp] += error.errorCount || 0
          })
        }
        return acc
      }, {} as Record<string, number>),
    }
  })

  return {
    // 状态
    analyticsData,
    selectedTimeRange,
    selectedClass,
    isLoading,
    error,
    comparisonData,

    // 统计数据
    scoreDistributionStats,
    knowledgePointStats,
    errorAnalysisStats,

    // 方法
    loadAnalyticsData,
    loadComparisonData,
    refreshData,
    clearData,
  }
}