import request from '@/utils/request'
import type {
  Suggestion,
  SuggestionGenerationRequest,
  SuggestionGenerationResponse,
  SuggestionEditRequest,
  SuggestionFilter,
  ParentCommunicationReport,
} from '@/types/suggestion'
import type { ApiResponse, PaginationParams, PaginationResponse } from '@/types/common'
import {
  mockSuggestions,
  mockParentReports,
  mockSuggestionStats,
  mockSuggestionTags
} from '@/mock/suggestion'

// 是否使用模拟数据
const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK_DATA === 'true' || import.meta.env.DEV

// 获取建议列表
export const getSuggestions = (
  params: SuggestionFilter & PaginationParams,
): Promise<ApiResponse<PaginationResponse<Suggestion>>> => {
  if (USE_MOCK_DATA) {
    // 模拟网络延迟
    return new Promise(resolve => {
      setTimeout(() => {
        let filteredSuggestions = [...mockSuggestions]
        
        // 应用筛选条件
        if (params.type) {
          filteredSuggestions = filteredSuggestions.filter(s => s.type === params.type)
        }
        if (params.priority) {
          filteredSuggestions = filteredSuggestions.filter(s => s.priority === params.priority)
        }
        if (params.targetAudience) {
          filteredSuggestions = filteredSuggestions.filter(s => s.targetAudience === params.targetAudience)
        }
        
        const total = filteredSuggestions.length
        const page = params.page || 1
        const pageSize = params.pageSize || 10
        const start = (page - 1) * pageSize
        const end = start + pageSize
        const data = filteredSuggestions.slice(start, end)
        
        resolve({
          code: 200,
          success: true,
          message: 'success',
          timestamp: new Date().toISOString(),
          data: {
            items: data,
            total,
            page,
            pageSize,
            totalPages: Math.ceil(total / pageSize)
          }
        })
      }, 300)
    })
  }
  
  try {
    const response = request.get('/api/suggestions', { params })
    return response
  } catch (error) {
    console.warn('API请求失败，使用模拟数据:', error)
    return Promise.resolve({
      code: 200,
      success: true,
      message: 'success',
      timestamp: new Date().toISOString(),
      data: {
        items: mockSuggestions,
        total: mockSuggestions.length,
        page: 1,
        pageSize: 10,
        totalPages: 1
      }
    })
  }
}

// 生成智能建议
export const generateSuggestions = (
  data: SuggestionGenerationRequest,
): Promise<ApiResponse<SuggestionGenerationResponse>> => {
  if (USE_MOCK_DATA) {
    // 模拟网络延迟
    return new Promise(resolve => {
      setTimeout(() => {
        const newSuggestions = mockSuggestions.slice(0, 2).map((s, index) => ({
          ...s,
          id: `generated-${Date.now()}-${index}`,
          title: `生成的建议 ${index + 1}`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }))
        
        resolve({
          code: 200,
          success: true,
          message: 'success',
          timestamp: new Date().toISOString(),
          data: {
            suggestions: newSuggestions,
            parentReports: mockParentReports.slice(0, 1),
            generatedAt: new Date().toISOString(),
            totalCount: newSuggestions.length
          }
        })
      }, 1000)
    })
  }
  
  try {
    const response = request.post('/api/suggestions/generate', data)
    return response
  } catch (error) {
    console.warn('API请求失败，使用模拟数据:', error)
    return Promise.reject(error)
  }
}

// 获取单个建议详情
export const getSuggestionById = (id: string): Promise<ApiResponse<Suggestion>> => {
  if (USE_MOCK_DATA) {
    // 模拟网络延迟
    return new Promise(resolve => {
      setTimeout(() => {
        const suggestion = mockSuggestions.find(s => s.id === id)
        if (suggestion) {
          resolve({
            code: 200,
            success: true,
            message: 'success',
            timestamp: new Date().toISOString(),
            data: suggestion
          })
        } else {
          resolve({
            code: 404,
            success: false,
            message: '建议不存在',
            timestamp: new Date().toISOString(),
            data: null as any
          })
        }
      }, 200)
    })
  }
  
  try {
    const response = request.get(`/api/suggestions/${id}`)
    return response
  } catch (error) {
    console.warn('API请求失败，使用模拟数据:', error)
    return Promise.reject(error)
  }
}

// 编辑建议
export const editSuggestion = (data: SuggestionEditRequest): Promise<ApiResponse<Suggestion>> => {
  if (USE_MOCK_DATA) {
    // 模拟网络延迟
    return new Promise(resolve => {
      setTimeout(() => {
        const suggestion = mockSuggestions.find(s => s.id === data.id)
        if (suggestion) {
          const updatedSuggestion = {
            ...suggestion,
            ...data,
            updatedAt: new Date().toISOString()
          }
          resolve({
            code: 200,
            success: true,
            message: 'success',
            timestamp: new Date().toISOString(),
            data: updatedSuggestion
          })
        } else {
          resolve({
            code: 404,
            success: false,
            message: '建议不存在',
            timestamp: new Date().toISOString(),
            data: null as any
          })
        }
      }, 300)
    })
  }
  
  try {
    const response = request.put(`/api/suggestions/${data.id}`, data)
    return response
  } catch (error) {
    console.warn('API请求失败，使用模拟数据:', error)
    return Promise.reject(error)
  }
}

// 删除建议
export const deleteSuggestion = (id: string): Promise<ApiResponse<void>> => {
  if (USE_MOCK_DATA) {
    // 模拟网络延迟
    return new Promise(resolve => {
      setTimeout(() => {
        resolve({
          code: 200,
          success: true,
          message: 'success',
          timestamp: new Date().toISOString(),
          data: undefined
        })
      }, 200)
    })
  }
  
  try {
    const response = request.delete(`/api/suggestions/${id}`)
    return response
  } catch (error) {
    console.warn('API请求失败，使用模拟数据:', error)
    return Promise.reject(error)
  }
}

// 批量删除建议
export const deleteSuggestions = (ids: string[]): Promise<ApiResponse<void>> => {
  if (USE_MOCK_DATA) {
    // 模拟网络延迟
    return new Promise(resolve => {
      setTimeout(() => {
        resolve({
          code: 200,
          success: true,
          message: 'success',
          timestamp: new Date().toISOString(),
          data: undefined
        })
      }, 300)
    })
  }
  
  try {
    const response = request.delete('/api/suggestions/batch', { data: { ids } })
    return response
  } catch (error) {
    console.warn('API请求失败，使用模拟数据:', error)
    return Promise.reject(error)
  }
}

// 获取家长沟通报告
export const getParentReports = (
  params: { studentId?: string; classId?: string } & PaginationParams,
): Promise<ApiResponse<PaginationResponse<ParentCommunicationReport>>> => {
  if (USE_MOCK_DATA) {
    // 模拟网络延迟
    return new Promise(resolve => {
      setTimeout(() => {
        let filteredReports = [...mockParentReports]
        
        // 应用筛选条件
        if (params.studentId) {
          filteredReports = filteredReports.filter(r => r.studentId === params.studentId)
        }
        if (params.classId) {
          filteredReports = filteredReports.filter(r => r.studentId.includes(params.classId!))
        }
        
        const total = filteredReports.length
        const page = params.page || 1
        const pageSize = params.pageSize || 10
        const start = (page - 1) * pageSize
        const end = start + pageSize
        const data = filteredReports.slice(start, end)
        
        resolve({
          code: 200,
          success: true,
          message: 'success',
          timestamp: new Date().toISOString(),
          data: {
            items: data,
            total,
            page,
            pageSize,
            totalPages: Math.ceil(total / pageSize)
          }
        })
      }, 300)
    })
  }
  
  try {
    const response = request.get('/api/suggestions/parent-reports', { params })
    return response
  } catch (error) {
    console.warn('API请求失败，使用模拟数据:', error)
    return Promise.resolve({
      code: 200,
      success: true,
      message: 'success',
      timestamp: new Date().toISOString(),
      data: {
        items: mockParentReports,
        total: mockParentReports.length,
        page: 1,
        pageSize: 10,
        totalPages: 1
      }
    })
  }
}

// 生成家长沟通报告
export const generateParentReport = (data: {
  studentId: string
  reportPeriod: { startDate: string; endDate: string }
}): Promise<ApiResponse<ParentCommunicationReport>> => {
  if (USE_MOCK_DATA) {
    // 模拟网络延迟
    return new Promise(resolve => {
      setTimeout(() => {
        const newReport: ParentCommunicationReport = {
          id: `report-${Date.now()}`,
          studentId: data.studentId,
          studentName: '模拟学生',
          reportPeriod: data.reportPeriod,
          overallPerformance: {
            score: 85,
            trend: 'improving',
            summary: '整体表现良好'
          },
          subjectAnalysis: [],
          suggestions: [],
          nextSteps: ['继续加强学习', '培养良好习惯'],
          teacherComments: '请关注学生的学习情况',
          generatedAt: new Date().toISOString()
        }
        
        resolve({
          code: 200,
          success: true,
          message: 'success',
          timestamp: new Date().toISOString(),
          data: newReport
        })
      }, 1000)
    })
  }
  
  try {
    const response = request.post('/api/suggestions/parent-reports/generate', data)
    return response
  } catch (error) {
    console.warn('API请求失败，使用模拟数据:', error)
    return Promise.reject(error)
  }
}

// 获取建议标签
export const getSuggestionTags = (): Promise<ApiResponse<string[]>> => {
  if (USE_MOCK_DATA) {
    // 模拟网络延迟
    return new Promise(resolve => {
      setTimeout(() => {
        resolve({
          code: 200,
          success: true,
          message: 'success',
          timestamp: new Date().toISOString(),
          data: mockSuggestionTags
        })
      }, 200)
    })
  }
  
  try {
    const response = request.get('/api/suggestions/tags')
    return response
  } catch (error) {
    console.warn('API请求失败，使用模拟数据:', error)
    return Promise.resolve({
      code: 200,
      success: true,
      message: 'success',
      timestamp: new Date().toISOString(),
      data: mockSuggestionTags
    })
  }
}

// 获取建议统计信息
export const getSuggestionStats = (): Promise<
  ApiResponse<{
    totalCount: number
    typeDistribution: Record<string, number>
    priorityDistribution: Record<string, number>
    recentActivity: Array<{ date: string; count: number }>
  }>
> => {
  if (USE_MOCK_DATA) {
    // 模拟网络延迟
    return new Promise(resolve => {
      setTimeout(() => {
        resolve({
          code: 200,
          success: true,
          message: 'success',
          timestamp: new Date().toISOString(),
          data: mockSuggestionStats
        })
      }, 200)
    })
  }
  
  try {
    const response = request.get('/api/suggestions/stats')
    return response
  } catch (error) {
    console.warn('API请求失败，使用模拟数据:', error)
    return Promise.resolve({
      code: 200,
      success: true,
      message: 'success',
      timestamp: new Date().toISOString(),
      data: mockSuggestionStats
    })
  }
}