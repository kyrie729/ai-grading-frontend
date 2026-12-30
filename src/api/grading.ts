/**
 * 批改相关API接口
 */

import { http } from '@/utils/http'
import { API_ENDPOINTS } from '@/constants/api'
import type {
  GradingResult,
  GradingStandard,
  GradingProgress,
  GradingStats,
  Assignment
} from '@/types'
import {
  mockGradingStandards,
  mockGradingResults,
  mockGradingProgress,
  mockGradingStats
} from '@/mock/grading'
import { useGradingStore } from '@/stores/grading'

// 是否使用模拟数据
const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK_DATA === 'true' || import.meta.env.VITE_ENABLE_MOCK === 'true' || import.meta.env.DEV

// 存储通过扫描添加的批改结果
let scannedGradingResults: GradingResult[] = []

// 添加扫描的批改结果
export const addScannedGradingResult = (result: GradingResult) => {
  scannedGradingResults.push(result)
}

// 批改API接口
export interface GradingAPI {
  // 开始批改
  startGrading(assignmentId: string, standards: GradingStandard[]): Promise<void>

  // 获取批改结果
  getGradingResults(assignmentId: string): Promise<GradingResult[]>

  // 获取单个批改结果详情
  getGradingResultDetail(resultId: string): Promise<GradingResult>

  // 更新批改结果
  updateGradingResult(resultId: string, updates: Partial<GradingResult>): Promise<GradingResult>

  // 获取批改进度
  getGradingProgress(assignmentId: string): Promise<GradingProgress>

  // 获取批改统计
  getGradingStats(assignmentId: string): Promise<GradingStats>

  // 获取批改标准列表
  getGradingStandards(): Promise<GradingStandard[]>

  // 创建批改标准
  createGradingStandard(standard: Omit<GradingStandard, 'id'>): Promise<GradingStandard>

  // 更新批改标准
  updateGradingStandard(id: string, updates: Partial<GradingStandard>): Promise<GradingStandard>

  // 删除批改标准
  deleteGradingStandard(id: string): Promise<void>
}

// 开始批改
export const startGrading = async (
  assignmentId: string,
  standards: GradingStandard[]
): Promise<void> => {
  return http.post(API_ENDPOINTS.GRADING.START(assignmentId), { standards })
}

// 获取批改结果列表
export const getGradingResults = async (assignmentId: string): Promise<GradingResult[]> => {
  if (USE_MOCK_DATA) {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 300))
    // 获取store中的批改结果
    const gradingStore = useGradingStore()
    const storeResults = gradingStore.gradingResults.filter(result => result.assignmentId === assignmentId)
    // 返回扫描的批改结果、store中的结果和模拟数据的组合
    const assignmentResults = scannedGradingResults.filter(result => result.assignmentId === assignmentId)
    return [...assignmentResults, ...storeResults, ...mockGradingResults]
  }

  try {
    const response = await http.get(API_ENDPOINTS.GRADING.RESULTS(assignmentId))
    return response.data?.data || response.data
  } catch (error) {
    console.warn('API请求失败，使用模拟数据:', error)
    return mockGradingResults
  }
}

// 获取单个批改结果详情
export const getGradingResultDetail = async (resultId: string): Promise<GradingResult> => {
  return http.get(API_ENDPOINTS.GRADING.RESULT_DETAIL(resultId))
}

// 更新批改结果
export const updateGradingResult = async (
  resultId: string,
  updates: Partial<GradingResult>
): Promise<GradingResult> => {
  return http.put(API_ENDPOINTS.GRADING.UPDATE_RESULT(resultId), updates)
}

// 获取批改进度
export const getGradingProgress = async (assignmentId: string): Promise<GradingProgress> => {
  if (USE_MOCK_DATA) {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 200))
    return mockGradingProgress
  }

  try {
    const response = await http.get(API_ENDPOINTS.GRADING.PROGRESS(assignmentId))
    return response.data?.data || response.data
  } catch (error) {
    console.warn('API请求失败，使用模拟数据:', error)
    return mockGradingProgress
  }
}

// 获取批改统计
export const getGradingStats = async (assignmentId: string): Promise<GradingStats> => {
  if (USE_MOCK_DATA) {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 200))
    return mockGradingStats
  }

  try {
    const response = await http.get(`${API_ENDPOINTS.GRADING.RESULTS(assignmentId)}/stats`)
    return response.data?.data || response.data
  } catch (error) {
    console.warn('API请求失败，使用模拟数据:', error)
    return mockGradingStats
  }
}

// 获取批改标准列表
export const getGradingStandards = async (): Promise<GradingStandard[]> => {
  if (USE_MOCK_DATA) {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 500))
    return mockGradingStandards
  }

  try {
    const response = await http.get(API_ENDPOINTS.GRADING.STANDARDS)
    return response.data?.data || response.data
  } catch (error) {
    console.warn('API请求失败，使用模拟数据:', error)
    return mockGradingStandards
  }
}

// 创建批改标准
export const createGradingStandard = async (
  standard: Omit<GradingStandard, 'id'>
): Promise<GradingStandard> => {
  return http.post(API_ENDPOINTS.GRADING.STANDARDS, standard)
}

// 更新批改标准
export const updateGradingStandard = async (
  id: string,
  updates: Partial<GradingStandard>
): Promise<GradingStandard> => {
  return http.put(`${API_ENDPOINTS.GRADING.STANDARDS}/${id}`, updates)
}

// 删除批改标准
export const deleteGradingStandard = async (id: string): Promise<void> => {
  return http.delete(`${API_ENDPOINTS.GRADING.STANDARDS}/${id}`)
}

// 批量更新批改结果
export const batchUpdateGradingResults = async (
  updates: Array<{ id: string; updates: Partial<GradingResult> }>
): Promise<GradingResult[]> => {
  return http.post('/grading/results/batch-update', { updates })
}

// 重新批改
export const reGrading = async (
  assignmentId: string,
  studentIds?: string[]
): Promise<void> => {
  return http.post(`${API_ENDPOINTS.GRADING.START(assignmentId)}/retry`, { studentIds })
}

// 停止批改
export const stopGrading = async (assignmentId: string): Promise<void> => {
  return http.post(`${API_ENDPOINTS.GRADING.START(assignmentId)}/stop`)
}
