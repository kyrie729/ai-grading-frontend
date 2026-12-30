import request from '@/utils/request'
import type { Assignment, ProgressInfo, ApiResponse } from '@/types'
import { mockAssignments, mockProgressInfo } from '@/mock/upload'

// 是否使用模拟数据
const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK_DATA === 'true' || import.meta.env.VITE_ENABLE_MOCK === 'true' || import.meta.env.DEV

// 上传文件
export function uploadFiles(files: File[], type: string): Promise<ApiResponse<Assignment>> {
  const formData = new FormData()
  files.forEach((file, index) => {
    formData.append(`files[${index}]`, file)
  })
  formData.append('type', type)

  return request.post('/upload/files', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
}

// 上传标准答案
export function uploadStandardAnswer(assignmentId: string, file: File): Promise<ApiResponse<void>> {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('assignmentId', assignmentId)

  return request.post('/upload/standard-answer', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
}

// 获取上传进度
export function getUploadProgress(assignmentId: string): Promise<ApiResponse<ProgressInfo>> {
  if (USE_MOCK_DATA) {
    // 模拟网络延迟
    return new Promise(resolve => {
      setTimeout(() => {
        resolve({
          code: 200,
          success: true,
          message: 'success',
          timestamp: new Date().toISOString(),
          data: mockProgressInfo
        })
      }, 200)
    })
  }

  try {
    const response = request.get(`/upload/progress/${assignmentId}`)
    return response
  } catch (error) {
    console.warn('API请求失败，使用模拟数据:', error)
    return Promise.resolve({
      code: 200,
      success: true,
      message: 'success',
      timestamp: new Date().toISOString(),
      data: mockProgressInfo
    })
  }
}

// 获取作业列表
export function getAssignments(): Promise<ApiResponse<Assignment[]>> {
  if (USE_MOCK_DATA) {
    // 模拟网络延迟
    return new Promise(resolve => {
      setTimeout(() => {
        resolve({
          code: 200,
          success: true,
          message: 'success',
          timestamp: new Date().toISOString(),
          data: mockAssignments
        })
      }, 300)
    })
  }

  try {
    const response = request.get('/upload/assignments')
    return response
  } catch (error) {
    console.warn('API请求失败，使用模拟数据:', error)
    return Promise.resolve({
      code: 200,
      success: true,
      message: 'success',
      timestamp: new Date().toISOString(),
      data: mockAssignments
    })
  }
}

// 删除作业
export function deleteAssignment(assignmentId: string): Promise<ApiResponse<void>> {
  return request.delete(`/upload/assignments/${assignmentId}`)
}
