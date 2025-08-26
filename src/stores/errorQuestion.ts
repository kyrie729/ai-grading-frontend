import { defineStore } from 'pinia'
import type {
  ErrorQuestion,
  SimilarQuestion,
  ErrorAnalysis,
  ErrorPracticeSession,
  KnowledgePointMastery,
  ErrorPracticeRequest
} from '@/types'
import {
  getErrorQuestions,
  getSimilarQuestions,
  generateSimilarQuestions,
  getErrorAnalysis,
  createErrorPracticeSession,
  submitPracticeAnswer,
  completePracticeSession,
  markErrorQuestionMastered,
  getKnowledgePointMastery
} from '@/api/errorQuestion'

interface ErrorQuestionState {
  errorQuestions: ErrorQuestion[]
  similarQuestions: Record<string, SimilarQuestion[]>
  analysis: ErrorAnalysis | null
  practiceSession: ErrorPracticeSession | null
  knowledgeMastery: KnowledgePointMastery[]
  loading: boolean
  error: string | null
}

export const useErrorQuestionStore = defineStore('errorQuestion', {
  state: (): ErrorQuestionState => ({
    errorQuestions: [],
    similarQuestions: {},
    analysis: null,
    practiceSession: null,
    knowledgeMastery: [],
    loading: false,
    error: null
  }),

  actions: {
    // 获取错题列表
    async fetchErrorQuestions(studentId: string, params?: any) {
      this.loading = true
      this.error = null
      
      try {
        const response = await getErrorQuestions(studentId, params)
        if (response.success) {
          this.errorQuestions = response.data.items
        } else {
          this.error = response.message
        }
      } catch (error) {
        this.error = '获取错题列表失败'
        console.error('获取错题列表失败:', error)
      } finally {
        this.loading = false
      }
    },

    // 获取相似题目
    async fetchSimilarQuestions(questionId: string, params?: any) {
      this.loading = true
      this.error = null
      
      try {
        const response = await getSimilarQuestions(questionId, params)
        if (response.success) {
          this.similarQuestions[questionId] = response.data
        } else {
          this.error = response.message
        }
      } catch (error) {
        this.error = '获取相似题目失败'
        console.error('获取相似题目失败:', error)
      } finally {
        this.loading = false
      }
    },

    // 生成相似题目
    async generateSimilarQuestionsForError(questionId: string, params?: any) {
      this.loading = true
      this.error = null
      
      try {
        const response = await generateSimilarQuestions(questionId, params)
        if (response.success) {
          this.similarQuestions[questionId] = response.data
        } else {
          this.error = response.message
        }
      } catch (error) {
        this.error = '生成相似题目失败'
        console.error('生成相似题目失败:', error)
      } finally {
        this.loading = false
      }
    },

    // 获取错题分析
    async fetchErrorAnalysis(studentId: string, params?: any) {
      this.loading = true
      this.error = null
      
      try {
        const response = await getErrorAnalysis(studentId, params)
        if (response.success) {
          this.analysis = response.data
        } else {
          this.error = response.message
        }
      } catch (error) {
        this.error = '获取错题分析失败'
        console.error('获取错题分析失败:', error)
      } finally {
        this.loading = false
      }
    },

    // 创建练习会话
    async createPracticeSession(data: ErrorPracticeRequest) {
      this.loading = true
      this.error = null
      
      try {
        const response = await createErrorPracticeSession(data)
        if (response.success) {
          this.practiceSession = response.data
        } else {
          this.error = response.message
        }
      } catch (error) {
        this.error = '创建练习会话失败'
        console.error('创建练习会话失败:', error)
      } finally {
        this.loading = false
      }
    },

    // 提交练习答案
    async submitAnswer(sessionId: string, questionId: string, answer: string | string[], timeSpent: number) {
      try {
        const response = await submitPracticeAnswer(sessionId, questionId, answer, timeSpent)
        if (response.success && this.practiceSession) {
          // 更新练习会话状态
          if (!this.practiceSession.answers[questionId]) {
            this.practiceSession.answers[questionId] = {
              answer,
              isCorrect: response.data.correct,
              timeSpent
            }
          }
        }
        return response.success
      } catch (error) {
        console.error('提交答案失败:', error)
        return false
      }
    },

    // 完成练习会话
    async completeSession(sessionId: string) {
      try {
        const response = await completePracticeSession(sessionId)
        if (response.success) {
          this.practiceSession = null
        }
        return response.success
      } catch (error) {
        console.error('完成练习会话失败:', error)
        return false
      }
    },

    // 标记错题为已掌握
    async markAsMastered(errorId: string) {
      try {
        const response = await markErrorQuestionMastered(errorId)
        if (response.success) {
          const error = this.errorQuestions.find(e => e.id === errorId)
          if (error) {
            error.mastered = true
          }
        }
        return response.success
      } catch (error) {
        console.error('标记已掌握失败:', error)
        return false
      }
    },

    // 获取知识点掌握情况
    async fetchKnowledgeMastery(studentId: string, subject?: string) {
      this.loading = true
      this.error = null
      
      try {
        const response = await getKnowledgePointMastery(studentId, subject)
        if (response.success) {
          this.knowledgeMastery = response.data
        } else {
          this.error = response.message
        }
      } catch (error) {
        this.error = '获取知识点掌握情况失败'
        console.error('获取知识点掌握情况失败:', error)
      } finally {
        this.loading = false
      }
    },

    // 清空状态
    clearState() {
      this.errorQuestions = []
      this.similarQuestions = {}
      this.analysis = null
      this.practiceSession = null
      this.knowledgeMastery = []
      this.loading = false
      this.error = null
    }
  },

  getters: {
    // 未掌握的错题
    unmasteredErrors: (state) => state.errorQuestions.filter(e => !e.mastered),
    
    // 已掌握的错题
    masteredErrors: (state) => state.errorQuestions.filter(e => e.mastered),
    
    // 按错误类型分组
    errorsByType: (state) => {
      const grouped = state.errorQuestions.reduce((acc, error) => {
        if (!acc[error.errorType]) {
          acc[error.errorType] = []
        }
        acc[error.errorType].push(error)
        return acc
      }, {} as Record<string, ErrorQuestion[]>)
      
      return grouped
    },
    
    // 按学科分组
    errorsBySubject: (state) => {
      const grouped = state.errorQuestions.reduce((acc, error) => {
        if (!acc[error.question.subject]) {
          acc[error.question.subject] = []
        }
        acc[error.question.subject].push(error)
        return acc
      }, {} as Record<string, ErrorQuestion[]>)
      
      return grouped
    },
    
    // 错题统计
    errorStats: (state) => {
      const total = state.errorQuestions.length
      const mastered = state.errorQuestions.filter(e => e.mastered).length
      const unmastered = total - mastered
      
      return {
        total,
        mastered,
        unmastered,
        masteryRate: total > 0 ? (mastered / total) * 100 : 0
      }
    },
    
    // 获取指定错题的相似题目
    getSimilarQuestions: (state) => (questionId: string) => {
      return state.similarQuestions[questionId] || []
    },
    
    // 薄弱知识点
    weakKnowledgePoints: (state) => {
      return state.knowledgeMastery
        .filter(m => m.masteryLevel === 'beginner' || m.masteryLevel === 'intermediate')
        .sort((a, b) => b.errorRate - a.errorRate)
    }
  }
})