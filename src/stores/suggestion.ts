import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import {
  SuggestionType,
  Priority,
  TargetAudience,
} from '@/types/suggestion'
import type {
  Suggestion,
  SuggestionFilter,
  SuggestionGenerationRequest,
  ParentCommunicationReport,
} from '@/types/suggestion'
import type { PaginationParams } from '@/types/common'
import * as suggestionApi from '@/api/suggestion'

export const useSuggestionStore = defineStore('suggestion', () => {
  // 状态
  const suggestions = ref<Suggestion[]>([])
  const parentReports = ref<ParentCommunicationReport[]>([])
  const currentSuggestion = ref<Suggestion | null>(null)
  const loading = ref(false)
  const generating = ref(false)
  const error = ref<string | null>(null)
  
  // 分页信息
  const pagination = ref({
    current: 1,
    pageSize: 10,
    total: 0,
  })
  
  // 筛选条件
  const filter = ref<SuggestionFilter>({
    type: undefined,
    priority: undefined,
    targetAudience: undefined,
    tags: [],
    dateRange: undefined,
    searchKeyword: '',
  })
  
  // 统计信息
  const stats = ref({
    totalCount: 0,
    typeDistribution: {} as Record<string, number>,
    priorityDistribution: {} as Record<string, number>,
    recentActivity: [] as Array<{ date: string; count: number }>,
  })
  
  // 可用标签
  const availableTags = ref<string[]>([])

  // 计算属性
  const filteredSuggestions = computed(() => {
    let result = suggestions.value || []
    
    if (filter.value.type) {
      result = result.filter(s => s.type === filter.value.type)
    }
    
    if (filter.value.priority) {
      result = result.filter(s => s.priority === filter.value.priority)
    }
    
    if (filter.value.targetAudience) {
      result = result.filter(s => s.targetAudience === filter.value.targetAudience)
    }
    
    if (filter.value.tags && filter.value.tags.length > 0) {
      result = result.filter(s => 
        filter.value.tags!.some(tag => s.tags.includes(tag))
      )
    }
    
    if (filter.value.searchKeyword) {
      const keyword = filter.value.searchKeyword.toLowerCase()
      result = result.filter(s => 
        s.title.toLowerCase().includes(keyword) ||
        s.content.toLowerCase().includes(keyword)
      )
    }
    
    return result
  })
  
  const suggestionsByType = computed(() => {
    const grouped: Record<SuggestionType, Suggestion[]> = {
      [SuggestionType.LEARNING]: [],
      [SuggestionType.TEACHING]: [],
      [SuggestionType.PERSONALIZED]: [],
      [SuggestionType.PARENT_COMMUNICATION]: [],
    }
    
    filteredSuggestions.value.forEach(suggestion => {
      grouped[suggestion.type].push(suggestion)
    })
    
    return grouped
  })

  // 操作方法
  const fetchSuggestions = async (params?: PaginationParams) => {
    try {
      loading.value = true
      error.value = null
      
      const requestParams = {
        ...filter.value,
        ...params,
        page: params?.page || pagination.value.current,
        pageSize: params?.pageSize || pagination.value.pageSize,
      }
      
      const response = await suggestionApi.getSuggestions(requestParams)
      
      if (response.success) {
        suggestions.value = response.data.items
        pagination.value = {
          current: response.data.page,
          pageSize: response.data.pageSize,
          total: response.data.total,
        }
      } else {
        throw new Error(response.message)
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : '获取建议列表失败'
      console.error('获取建议列表失败:', err)
    } finally {
      loading.value = false
    }
  }
  
  const generateSuggestions = async (request: SuggestionGenerationRequest) => {
    try {
      generating.value = true
      error.value = null
      
      const response = await suggestionApi.generateSuggestions(request)
      
      if (response.success) {
        // 更新建议列表
        suggestions.value = [...suggestions.value, ...response.data.suggestions]
        
        // 更新家长报告
        if (response.data.parentReports) {
          parentReports.value = [...parentReports.value, ...response.data.parentReports]
        }
        
        return response.data
      } else {
        throw new Error(response.message)
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : '生成建议失败'
      console.error('生成建议失败:', err)
      throw err
    } finally {
      generating.value = false
    }
  }
  
  const getSuggestionById = async (id: string) => {
    try {
      loading.value = true
      error.value = null
      
      const response = await suggestionApi.getSuggestionById(id)
      
      if (response.success) {
        currentSuggestion.value = response.data
        return response.data
      } else {
        throw new Error(response.message)
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : '获取建议详情失败'
      console.error('获取建议详情失败:', err)
      throw err
    } finally {
      loading.value = false
    }
  }
  
  const editSuggestion = async (data: { 
    id: string
    title?: string
    content?: string
    priority?: Priority
    tags?: string[]
  }) => {
    try {
      loading.value = true
      error.value = null
      
      const response = await suggestionApi.editSuggestion({
        ...data,
        isCustom: true,
      })
      
      if (response.success) {
        // 更新本地数据
        const index = suggestions.value.findIndex(s => s.id === data.id)
        if (index !== -1) {
          suggestions.value[index] = response.data
        }
        
        if (currentSuggestion.value?.id === data.id) {
          currentSuggestion.value = response.data
        }
        
        return response.data
      } else {
        throw new Error(response.message)
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : '编辑建议失败'
      console.error('编辑建议失败:', err)
      throw err
    } finally {
      loading.value = false
    }
  }
  
  const deleteSuggestion = async (id: string) => {
    try {
      loading.value = true
      error.value = null
      
      const response = await suggestionApi.deleteSuggestion(id)
      
      if (response.success) {
        // 从本地数据中移除
        suggestions.value = suggestions.value.filter(s => s.id !== id)
        
        if (currentSuggestion.value?.id === id) {
          currentSuggestion.value = null
        }
      } else {
        throw new Error(response.message)
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : '删除建议失败'
      console.error('删除建议失败:', err)
      throw err
    } finally {
      loading.value = false
    }
  }
  
  const fetchParentReports = async (params: { studentId?: string; classId?: string } & PaginationParams) => {
    try {
      loading.value = true
      error.value = null
      
      const response = await suggestionApi.getParentReports(params)
      
      if (response.success) {
        parentReports.value = response.data.items
        return response.data
      } else {
        throw new Error(response.message)
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : '获取家长报告失败'
      console.error('获取家长报告失败:', err)
      throw err
    } finally {
      loading.value = false
    }
  }
  
  const generateParentReport = async (data: {
    studentId: string
    reportPeriod: { startDate: string; endDate: string }
  }) => {
    try {
      generating.value = true
      error.value = null
      
      const response = await suggestionApi.generateParentReport(data)
      
      if (response.success) {
        parentReports.value = [response.data, ...parentReports.value]
        return response.data
      } else {
        throw new Error(response.message)
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : '生成家长报告失败'
      console.error('生成家长报告失败:', err)
      throw err
    } finally {
      generating.value = false
    }
  }
  
  const fetchStats = async () => {
    try {
      const response = await suggestionApi.getSuggestionStats()
      
      if (response.success) {
        stats.value = response.data
      }
    } catch (err) {
      console.error('获取统计信息失败:', err)
    }
  }
  
  const fetchTags = async () => {
    try {
      const response = await suggestionApi.getSuggestionTags()
      
      if (response.success) {
        availableTags.value = response.data
      }
    } catch (err) {
      console.error('获取标签失败:', err)
    }
  }
  
  // 更新筛选条件
  const updateFilter = (newFilter: Partial<SuggestionFilter>) => {
    filter.value = { ...filter.value, ...newFilter }
  }
  
  // 重置筛选条件
  const resetFilter = () => {
    filter.value = {
      type: undefined,
      priority: undefined,
      targetAudience: undefined,
      tags: [],
      dateRange: undefined,
      searchKeyword: '',
    }
  }
  
  // 清除错误
  const clearError = () => {
    error.value = null
  }
  
  // 导出建议
  const exportSuggestions = async (format: 'csv' | 'excel' | 'pdf' = 'csv') => {
    try {
      // 模拟导出功能
      const blob = new Blob(['模拟导出数据'], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `suggestions.${format}`
      a.click()
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('导出建议失败:', error)
    }
  }

  return {
    // 状态
    suggestions,
    parentReports,
    currentSuggestion,
    loading,
    generating,
    error,
    pagination,
    filter,
    stats,
    availableTags,
    
    // 计算属性
    filteredSuggestions,
    suggestionsByType,
    
    // 方法
    fetchSuggestions,
    generateSuggestions,
    getSuggestionById,
    editSuggestion,
    deleteSuggestion,
    fetchParentReports,
    generateParentReport,
    fetchStats,
    fetchTags,
    updateFilter,
    resetFilter,
    clearError,
    exportSuggestions,
  }
})