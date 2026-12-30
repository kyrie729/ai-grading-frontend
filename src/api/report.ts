/**
 * 报告相关API接口
 */
import request from '@/utils/request'
import {
  ReportFormat,
  ReportType,
  ReportStatus
} from '@/types/report'
import type {
  ReportInfo,
  ReportPreview,
  GenerateReportParams,
  CompleteReportData
} from '@/types/report'
import {
  mockReports,
  mockReportPreview,
  mockGenerateReportParams,
  mockCompleteReportData
} from '@/mock/report'

// 是否使用模拟数据
const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK_DATA === 'true' || import.meta.env.VITE_ENABLE_MOCK === 'true' || import.meta.env.DEV

// 生成报告
export function generateReport(params: GenerateReportParams): Promise<ReportInfo> {
  if (USE_MOCK_DATA) {
    // 模拟网络延迟
    return new Promise(resolve => {
      setTimeout(() => {
        const newReport: ReportInfo = {
          id: `report-${Date.now()}`,
          assignmentId: params.assignmentId,
          assignmentName: '模拟作业',
          type: params.type,
          format: params.format,
          status: ReportStatus.COMPLETED,
          fileSize: 2048576,
          downloadUrl: `/api/reports/report-${Date.now()}/download`,
          createdAt: new Date(),
          completedAt: new Date(),
          generatedBy: 'AI系统',
          metadata: {
            totalStudents: 45,
            averageScore: 83.2,
            passRate: 91.1,
            generationTime: 5.2
          }
        }
        resolve(newReport)
      }, 1000)
    })
  }

  try {
    const response = request.post('/api/reports/generate', params)
    return response
  } catch (error) {
    console.warn('API请求失败，使用模拟数据:', error)
    return Promise.reject(error)
  }
}

// 获取报告预览
export function getReportPreview(assignmentId: string, type: ReportType): Promise<ReportPreview> {
  if (USE_MOCK_DATA) {
    // 模拟网络延迟
    return new Promise(resolve => {
      setTimeout(() => {
        resolve(mockReportPreview)
      }, 200)
    })
  }

  try {
    const response = request.get(`/api/reports/preview/${assignmentId}`, {
      params: { type }
    })
    return response
  } catch (error) {
    console.warn('API请求失败，使用模拟数据:', error)
    return Promise.resolve({
      success: true,
      message: 'success',
      data: mockReportPreview
    })
  }
}

// 获取报告列表
export function getReportList(assignmentId?: string): Promise<ReportInfo[]> {
  if (USE_MOCK_DATA) {
    // 模拟网络延迟
    return new Promise(resolve => {
      setTimeout(() => {
        if (assignmentId) {
          resolve(mockReports.filter(report => report.assignmentId === assignmentId))
        } else {
          resolve(mockReports)
        }
      }, 300)
    })
  }

  try {
    const response = request.get('/api/reports', {
      params: { assignmentId }
    })
    return response
  } catch (error) {
    console.warn('API请求失败，使用模拟数据:', error)
    return Promise.resolve({
      success: true,
      message: 'success',
      data: mockReports
    })
  }
}

// 获取报告详情
export function getReportDetail(reportId: string): Promise<ReportInfo> {
  return request.get(`/api/reports/${reportId}`)
}

// 下载报告
export function downloadReport(reportId: string): Promise<Blob> {
  return request.get(`/api/reports/${reportId}/download`, {
    responseType: 'blob'
  })
}

// 批量下载报告
export function batchDownloadReports(reportIds: string[]): Promise<Blob> {
  return request.post('/api/reports/batch-download',
    { reportIds },
    { responseType: 'blob' }
  )
}

// 删除报告
export function deleteReport(reportId: string): Promise<void> {
  if (USE_MOCK_DATA) {
    // 模拟删除操作
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve()
      }, 500)
    })
  }

  try {
    return request.delete(`/api/reports/${reportId}`)
  } catch (error) {
    console.warn('API请求失败，使用模拟数据:', error)
    // 模拟删除操作
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve()
      }, 500)
    })
  }
}

// 重新生成报告
export function regenerateReport(reportId: string): Promise<ReportInfo> {
  return request.post(`/api/reports/${reportId}/regenerate`)
}

// 获取报告生成进度
export function getReportProgress(reportId: string): Promise<{
  progress: number
  status: string
  message?: string
}> {
  return request.get(`/api/reports/${reportId}/progress`)
}

// 获取完整报告数据
export function getCompleteReportData(assignmentId: string, studentId?: string): Promise<CompleteReportData> {
  if (USE_MOCK_DATA) {
    return new Promise(resolve => {
      setTimeout(() => {
        resolve(mockCompleteReportData)
      }, 500)
    })
  }

  try {
    const url = studentId
      ? `/api/reports/complete/${assignmentId}/${studentId}`
      : `/api/reports/complete/${assignmentId}`
    const response = request.get(url)
    return response
  } catch (error) {
    console.warn('API请求失败，使用模拟数据:', error)
    return Promise.resolve(mockCompleteReportData)
  }
}

// 生成完整报告
export function generateCompleteReport(params: GenerateReportParams): Promise<CompleteReportData> {
  if (USE_MOCK_DATA) {
    return new Promise(resolve => {
      setTimeout(() => {
        resolve(mockCompleteReportData)
      }, 2000)
    })
  }

  try {
    const response = request.post('/api/reports/generate-complete', params)
    return response
  } catch (error) {
    console.warn('API请求失败，使用模拟数据:', error)
    return Promise.resolve(mockCompleteReportData)
  }
}
