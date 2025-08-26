import { computed } from 'vue'
import { useSuggestionStore } from '@/stores/suggestion'
import { 
  SuggestionType, 
  Priority, 
  TargetAudience,
} from '@/types/suggestion'
import type { SuggestionGenerationRequest } from '@/types/suggestion'

export const useSuggestion = () => {
  const store = useSuggestionStore()

  // 建议类型选项
  const suggestionTypeOptions = computed(() => [
    { label: '学习内容推荐', value: SuggestionType.LEARNING },
    { label: '易错题推荐', value: SuggestionType.TEACHING },
    { label: '错题本', value: SuggestionType.PERSONALIZED },
    { label: '家长沟通', value: SuggestionType.PARENT_COMMUNICATION },
  ])

  // 优先级选项
  const priorityOptions = computed(() => [
    { label: '高', value: Priority.HIGH, color: '#f56565' },
    { label: '中', value: Priority.MEDIUM, color: '#ed8936' },
    { label: '低', value: Priority.LOW, color: '#38a169' },
  ])

  // 目标受众选项
  const targetAudienceOptions = computed(() => [
    { label: '学生', value: TargetAudience.STUDENT },
    { label: '教师', value: TargetAudience.TEACHER },
    { label: '家长', value: TargetAudience.PARENT },
  ])

  // 获取建议类型标签
  const getSuggestionTypeLabel = (type: SuggestionType) => {
    const option = suggestionTypeOptions.value.find(opt => opt.value === type)
    return option?.label || type
  }

  // 获取优先级标签和颜色
  const getPriorityInfo = (priority: Priority) => {
    const option = priorityOptions.value.find(opt => opt.value === priority)
    return {
      label: option?.label || priority,
      color: option?.color || '#718096',
    }
  }

  // 获取目标受众标签
  const getTargetAudienceLabel = (audience: TargetAudience) => {
    const option = targetAudienceOptions.value.find(opt => opt.value === audience)
    return option?.label || audience
  }

  // 格式化建议内容
  const formatSuggestionContent = (content: string, maxLength = 100) => {
    if (content.length <= maxLength) return content
    return content.substring(0, maxLength) + '...'
  }

  // 生成建议的快捷方法
  const generateQuickSuggestions = async (params: {
    studentIds?: string[]
    classId?: string
    subjectArea?: string
    includeTypes?: SuggestionType[]
  }) => {
    const request: SuggestionGenerationRequest = {
      ...params,
      analysisType: params.studentIds ? 'individual' : 'class',
      timeRange: {
        startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), // 最近30天
        endDate: new Date().toISOString(),
      },
      includeTypes: params.includeTypes || [
        SuggestionType.LEARNING,
        SuggestionType.TEACHING,
        SuggestionType.PERSONALIZED,
      ],
    }

    return await store.generateSuggestions(request)
  }

  // 批量操作建议
  const batchOperateSuggestions = async (
    suggestionIds: string[],
    operation: 'delete' | 'updatePriority',
    params?: { priority?: Priority }
  ) => {
    if (operation === 'delete') {
      // 批量删除
      await Promise.all(suggestionIds.map(id => store.deleteSuggestion(id)))
    } else if (operation === 'updatePriority' && params?.priority) {
      // 批量更新优先级
      await Promise.all(
        suggestionIds.map(id => 
          store.editSuggestion({ id, priority: params.priority })
        )
      )
    }
  }

  return {
    // 状态
    suggestions: store.suggestions,
    parentReports: store.parentReports,
    currentSuggestion: store.currentSuggestion,
    loading: store.loading,
    generating: store.generating,
    pagination: store.pagination,
    filter: store.filter,
    stats: store.stats,
    availableTags: store.availableTags,

    // 计算属性
    filteredSuggestions: store.filteredSuggestions,

    // 选项
    suggestionTypeOptions,
    priorityOptions,
    targetAudienceOptions,

    // 方法
    fetchSuggestions: store.fetchSuggestions,
    generateSuggestions: store.generateSuggestions,
    getSuggestionById: store.getSuggestionById,
    editSuggestion: store.editSuggestion,
    deleteSuggestion: store.deleteSuggestion,
    fetchParentReports: store.fetchParentReports,
    generateParentReport: store.generateParentReport,
    fetchStats: store.fetchStats,
    fetchTags: store.fetchTags,

    // 工具方法
    getSuggestionTypeLabel,
    getPriorityInfo,
    getTargetAudienceLabel,
    formatSuggestionContent,
    generateQuickSuggestions,
    batchOperateSuggestions,

    // 导出功能
    exportSuggestions: store.exportSuggestions,
  }
}