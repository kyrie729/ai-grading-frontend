import request from '@/utils/request'
import type { AnalyticsData, AnalyticsParams, ComparisonData } from '@/types'
import { mockClasses, mockAssignmentTypes, mockAnalyticsData } from '@/mock/analytics'

// 是否使用模拟数据
const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK_DATA === 'true' || import.meta.env.VITE_ENABLE_MOCK === 'true' || import.meta.env.DEV

/**
 * 分析数据 API
 */
export const analyticsAPI = {
  /**
   * 获取分析数据
   */
  async getAnalyticsData(params: AnalyticsParams): Promise<AnalyticsData> {
    if (USE_MOCK_DATA) {
      // 模拟网络延迟
      await new Promise(resolve => setTimeout(resolve, 500))
      return mockAnalyticsData as AnalyticsData
    }

    try {
      const response = await request.get('/api/analytics/data', { params })
      return response.data
    } catch (error) {
      console.warn('API请求失败，使用模拟数据:', error)
      return mockAnalyticsData as AnalyticsData
    }
  },

  /**
   * 获取对比分析数据
   */
  async getComparisonData(
    currentParams: AnalyticsParams,
    previousParams: AnalyticsParams
  ): Promise<ComparisonData> {
    const response = await request.post('/api/analytics/comparison', {
      current: currentParams,
      previous: previousParams,
    })
    return response.data
  },

  /**
   * 导出分析数据
   */
  async exportAnalyticsData(params: AnalyticsParams, format: 'excel' | 'csv' = 'excel'): Promise<Blob> {
    const response = await request.post(
      '/api/analytics/export',
      { ...params, format },
      {
        responseType: 'blob',
      }
    )
    return response.data
  },

  /**
   * 获取班级列表
   */
  async getClassList(): Promise<Array<{ id: string; name: string; studentCount: number }>> {
    if (USE_MOCK_DATA) {
      await new Promise(resolve => setTimeout(resolve, 300))
      return mockClasses
    }

    try {
      const response = await request.get('/api/analytics/classes')
      return response.data
    } catch (error) {
      console.warn('API请求失败，使用模拟数据:', error)
      return mockClasses
    }
  },

  /**
   * 获取作业类型列表
   */
  async getAssignmentTypes(): Promise<Array<{ id: string; name: string; count: number }>> {
    if (USE_MOCK_DATA) {
      await new Promise(resolve => setTimeout(resolve, 300))
      return mockAssignmentTypes
    }

    try {
      const response = await request.get('/api/analytics/assignment-types')
      return response.data
    } catch (error) {
      console.warn('API请求失败，使用模拟数据:', error)
      return mockAssignmentTypes
    }
  },
}
