/**
 * 批改相关组合式函数
 */

import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { useGradingStore } from '@/stores/grading'
import { useGradingWebSocket } from '@/utils/websocket'
import {
  startGrading,
  getGradingResults,
  getGradingProgress,
  getGradingStats,
  updateGradingResult,
  stopGrading as stopGradingAPI
} from '@/api/grading'

import type {
  Assignment,
  GradingResult,
  GradingStandard,
  GradingProgress,
  GradingStats
} from '@/types'

export function useGrading() {
  const gradingStore = useGradingStore()
  
  // 状态
  const loading = ref(false)
  const wsConnection = ref<ReturnType<typeof useGradingWebSocket> | null>(null)
  const progressTimer = ref<number | null>(null)

  // 计算属性
  const isGrading = computed(() => gradingStore.isGrading)
  const gradingResults = computed(() => gradingStore.gradingResults)
  const gradingProgress = computed(() => gradingStore.gradingProgress)
  const currentGrading = computed(() => gradingStore.currentGrading)

  // 开始批改
  const startGradingProcess = async (
    assignment: Assignment,
    standards: GradingStandard[]
  ) => {
    try {
      loading.value = true
      
      await startGrading(assignment.id, standards)
      
      gradingStore.setCurrentGrading(assignment)
      gradingStore.setGrading(true)
      gradingStore.setGradingStandards(standards)
      
      // 设置WebSocket连接
      setupWebSocket(assignment.id)
      
      // 开始轮询进度
      startProgressPolling(assignment.id)
      
      ElMessage.success('批改已开始')
      
      return true
    } catch (error) {
      ElMessage.error('启动批改失败')
      console.error('Start grading error:', error)
      return false
    } finally {
      loading.value = false
    }
  }

  // 停止批改
  const stopGradingProcess = async (assignmentId: string) => {
    try {
      await stopGradingAPI(assignmentId)
      
      gradingStore.setGrading(false)
      stopProgressPolling()
      disconnectWebSocket()
      
      ElMessage.success('批改已停止')
      
      return true
    } catch (error) {
      ElMessage.error('停止批改失败')
      console.error('Stop grading error:', error)
      return false
    }
  }

  // 加载批改数据
  const loadGradingData = async (assignmentId: string) => {
    try {
      loading.value = true
      
      // 并行加载数据
      const [results, progress] = await Promise.all([
        getGradingResults(assignmentId),
        getGradingProgress(assignmentId)
      ])
      
      gradingStore.gradingResults = results
      gradingStore.updateGradingProgress(progress)
      
      // 如果正在批改中，设置相关状态
      if (progress.status === 'processing') {
        gradingStore.setGrading(true)
        setupWebSocket(assignmentId)
        startProgressPolling(assignmentId)
      }
      
      return { results, progress }
    } catch (error) {
      ElMessage.error('加载批改数据失败')
      console.error('Load grading data error:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  // 更新批改结果
  const updateResult = async (
    resultId: string,
    updates: Partial<GradingResult>
  ) => {
    try {
      const updatedResult = await updateGradingResult(resultId, {
        ...updates,
        isModified: true,
        modifiedAt: new Date()
      })
      
      gradingStore.updateGradingResult(resultId, updatedResult)
      
      ElMessage.success('修改已保存')
      
      return updatedResult
    } catch (error) {
      ElMessage.error('保存修改失败')
      console.error('Update result error:', error)
      throw error
    }
  }

  // 批量更新结果
  const batchUpdateResults = async (
    updates: Array<{ id: string; updates: Partial<GradingResult> }>
  ) => {
    try {
      // TODO: 实现批量更新API
      const promises = updates.map(({ id, updates: updateData }) =>
        updateGradingResult(id, {
          ...updateData,
          isModified: true,
          modifiedAt: new Date()
        })
      )
      
      const results = await Promise.all(promises)
      
      // 更新本地状态
      results.forEach(result => {
        gradingStore.updateGradingResult(result.id, result)
      })
      
      ElMessage.success('批量修改已应用')
      
      return results
    } catch (error) {
      ElMessage.error('批量修改失败')
      console.error('Batch update error:', error)
      throw error
    }
  }

  // 获取批改统计
  const getStats = async (assignmentId: string): Promise<GradingStats> => {
    try {
      return await getGradingStats(assignmentId)
    } catch (error) {
      console.error('Get grading stats error:', error)
      
      // 如果API失败，从本地数据计算
      const results = gradingResults.value
      if (results.length === 0) {
        return {
          totalStudents: 0,
          gradedStudents: 0,
          averageScore: 0,
          highestScore: 0,
          lowestScore: 0,
          passRate: 0
        }
      }

      const scores = results.map(r => r.score)
      const passCount = results.filter(r => r.score >= 60).length

      return {
        totalStudents: results.length,
        gradedStudents: results.length,
        averageScore: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
        highestScore: Math.max(...scores),
        lowestScore: Math.min(...scores),
        passRate: Math.round((passCount / results.length) * 100)
      }
    }
  }

  // 设置WebSocket连接
  const setupWebSocket = (assignmentId: string) => {
    disconnectWebSocket()
    
    const ws = useGradingWebSocket(assignmentId)
    wsConnection.value = ws
    
    // 监听进度更新
    ws.on('progress', (data: GradingProgress) => {
      gradingStore.updateGradingProgress(data)
    })
    
    // 监听结果更新
    ws.on('result', (data: GradingResult) => {
      gradingStore.addGradingResult(data)
    })
    
    // 监听批改完成
    ws.on('completed', () => {
      gradingStore.setGrading(false)
      stopProgressPolling()
      ElMessage.success('批改已完成！')
      
      // 重新加载数据
      if (currentGrading.value) {
        loadGradingData(currentGrading.value.id)
      }
    })
    
    // 监听批改失败
    ws.on('failed', (data: { message: string }) => {
      gradingStore.setGrading(false)
      stopProgressPolling()
      ElMessage.error(`批改失败：${data.message}`)
    })
    
    ws.connect()
  }

  // 断开WebSocket连接
  const disconnectWebSocket = () => {
    if (wsConnection.value) {
      wsConnection.value.disconnect()
      wsConnection.value = null
    }
  }

  // 开始进度轮询
  const startProgressPolling = (assignmentId: string) => {
    stopProgressPolling()
    
    progressTimer.value = window.setInterval(async () => {
      if (gradingStore.isGrading) {
        try {
          const progress = await getGradingProgress(assignmentId)
          gradingStore.updateGradingProgress(progress)
          
          if (progress.status === 'completed' || progress.status === 'failed') {
            stopProgressPolling()
            gradingStore.setGrading(false)
            
            if (progress.status === 'completed') {
              ElMessage.success('批改已完成！')
              await loadGradingData(assignmentId)
            }
          }
        } catch (error) {
          console.error('Progress polling error:', error)
        }
      }
    }, 2000)
  }

  // 停止进度轮询
  const stopProgressPolling = () => {
    if (progressTimer.value) {
      clearInterval(progressTimer.value)
      progressTimer.value = null
    }
  }

  // 清理资源
  const cleanup = () => {
    disconnectWebSocket()
    stopProgressPolling()
  }

  return {
    // 状态
    loading,
    isGrading,
    gradingResults,
    gradingProgress,
    currentGrading,
    
    // 方法
    startGradingProcess,
    stopGradingProcess,
    loadGradingData,
    updateResult,
    batchUpdateResults,
    getStats,
    setupWebSocket,
    disconnectWebSocket,
    cleanup
  }
}

// 批改结果处理相关
export function useGradingResult() {
  // 获取分数等级
  const getScoreGrade = (score: number, maxScore: number) => {
    const percentage = (score / maxScore) * 100
    
    if (percentage >= 90) return { level: 'excellent', type: 'success', label: '优秀' }
    if (percentage >= 80) return { level: 'good', type: 'primary', label: '良好' }
    if (percentage >= 70) return { level: 'average', type: 'warning', label: '中等' }
    if (percentage >= 60) return { level: 'poor', type: 'danger', label: '及格' }
    return { level: 'fail', type: 'info', label: '不及格' }
  }

  // 格式化批改时间
  const formatGradingTime = (date: Date | string) => {
    const d = new Date(date)
    const now = new Date()
    const diff = now.getTime() - d.getTime()
    
    const minutes = Math.floor(diff / (1000 * 60))
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    
    if (minutes < 1) return '刚刚'
    if (minutes < 60) return `${minutes}分钟前`
    if (hours < 24) return `${hours}小时前`
    if (days < 7) return `${days}天前`
    
    return d.toLocaleDateString('zh-CN')
  }

  // 计算批改统计
  const calculateStats = (results: GradingResult[]) => {
    if (results.length === 0) {
      return {
        total: 0,
        average: 0,
        highest: 0,
        lowest: 0,
        passRate: 0,
        distribution: {
          excellent: 0,
          good: 0,
          average: 0,
          poor: 0,
          fail: 0
        }
      }
    }

    const scores = results.map(r => r.score)
    const maxScores = results.map(r => r.maxScore)
    const percentages = results.map(r => (r.score / r.maxScore) * 100)
    
    const passCount = percentages.filter(p => p >= 60).length
    
    const distribution = {
      excellent: percentages.filter(p => p >= 90).length,
      good: percentages.filter(p => p >= 80 && p < 90).length,
      average: percentages.filter(p => p >= 70 && p < 80).length,
      poor: percentages.filter(p => p >= 60 && p < 70).length,
      fail: percentages.filter(p => p < 60).length
    }

    return {
      total: results.length,
      average: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
      highest: Math.max(...scores),
      lowest: Math.min(...scores),
      passRate: Math.round((passCount / results.length) * 100),
      distribution
    }
  }

  return {
    getScoreGrade,
    formatGradingTime,
    calculateStats
  }
}