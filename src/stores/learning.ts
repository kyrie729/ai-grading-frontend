import { defineStore } from 'pinia'
import type {
  LearningContent,
  LearningRecommendation,
  LearningProgress,
  RecommendationRequest
} from '@/types'
import {
  getLearningRecommendations,
  generateRecommendations,
  getLearningContents,
  getLearningProgress,
  updateLearningProgress,
  markRecommendationViewed,
  completeRecommendation
} from '@/api/learning'

interface LearningState {
  recommendations: LearningRecommendation[]
  contents: LearningContent[]
  progress: LearningProgress[]
  loading: boolean
  error: string | null
}

export const useLearningStore = defineStore('learning', {
  state: (): LearningState => ({
    recommendations: [],
    contents: [],
    progress: [],
    loading: false,
    error: null
  }),

  actions: {
    // 获取学习推荐
    async fetchRecommendations(studentId: string, params?: RecommendationRequest) {
      this.loading = true
      this.error = null
      
      try {
        const response = await getLearningRecommendations(studentId, params)
        if (response.success) {
          this.recommendations = response.data
        } else {
          this.error = response.message
        }
      } catch (error) {
        this.error = '获取推荐失败'
        console.error('获取推荐失败:', error)
      } finally {
        this.loading = false
      }
    },

    // 生成个性化推荐
    async generatePersonalizedRecommendations(studentId: string, params?: RecommendationRequest) {
      this.loading = true
      this.error = null
      
      try {
        const response = await generateRecommendations(studentId, params)
        if (response.success) {
          this.recommendations = [...this.recommendations, ...response.data]
        } else {
          this.error = response.message
        }
      } catch (error) {
        this.error = '生成推荐失败'
        console.error('生成推荐失败:', error)
      } finally {
        this.loading = false
      }
    },

    // 获取学习内容
    async fetchContents(params?: any) {
      this.loading = true
      this.error = null
      
      try {
        const response = await getLearningContents(params)
        if (response.success) {
          this.contents = response.data.items
        } else {
          this.error = response.message
        }
      } catch (error) {
        this.error = '获取学习内容失败'
        console.error('获取学习内容失败:', error)
      } finally {
        this.loading = false
      }
    },

    // 获取学习进度
    async fetchProgress(studentId: string) {
      this.loading = true
      this.error = null
      
      try {
        const response = await getLearningProgress(studentId)
        if (response.success) {
          this.progress = response.data
        } else {
          this.error = response.message
        }
      } catch (error) {
        this.error = '获取学习进度失败'
        console.error('获取学习进度失败:', error)
      } finally {
        this.loading = false
      }
    },

    // 更新学习进度
    async updateProgress(progressId: string, data: Partial<LearningProgress>) {
      try {
        const response = await updateLearningProgress(progressId, data)
        if (response.success) {
          const index = this.progress.findIndex(p => p.id === progressId)
          if (index !== -1) {
            this.progress[index] = response.data
          }
        }
        return response.success
      } catch (error) {
        console.error('更新学习进度失败:', error)
        return false
      }
    },

    // 标记推荐为已查看
    async markAsViewed(recommendationId: string) {
      try {
        const response = await markRecommendationViewed(recommendationId)
        if (response.success) {
          const recommendation = this.recommendations.find(r => r.id === recommendationId)
          if (recommendation) {
            recommendation.viewed = true
          }
        }
        return response.success
      } catch (error) {
        console.error('标记已查看失败:', error)
        return false
      }
    },

    // 完成推荐内容
    async completeRecommendationContent(recommendationId: string, rating?: number, notes?: string) {
      try {
        const response = await completeRecommendation(recommendationId, rating, notes)
        if (response.success) {
          const recommendation = this.recommendations.find(r => r.id === recommendationId)
          if (recommendation) {
            recommendation.completed = true
          }
        }
        return response.success
      } catch (error) {
        console.error('完成推荐失败:', error)
        return false
      }
    },

    // 清空状态
    clearState() {
      this.recommendations = []
      this.contents = []
      this.progress = []
      this.loading = false
      this.error = null
    }
  },

  getters: {
    // 高优先级推荐
    highPriorityRecommendations: (state) => 
      state.recommendations.filter(r => r.priority === 'high' && !r.completed),
    
    // 中等优先级推荐
    mediumPriorityRecommendations: (state) => 
      state.recommendations.filter(r => r.priority === 'medium' && !r.completed),
    
    // 低优先级推荐
    lowPriorityRecommendations: (state) => 
      state.recommendations.filter(r => r.priority === 'low' && !r.completed),
    
    // 已完成的推荐
    completedRecommendations: (state) => 
      state.recommendations.filter(r => r.completed),
    
    // 未查看的推荐
    unviewedRecommendations: (state) => 
      state.recommendations.filter(r => !r.viewed),
    
    // 按学科分组的推荐
    recommendationsBySubject: (state) => {
      const grouped = state.recommendations.reduce((acc, rec) => {
        if (!acc[rec.content.subject]) {
          acc[rec.content.subject] = []
        }
        acc[rec.content.subject].push(rec)
        return acc
      }, {} as Record<string, LearningRecommendation[]>)
      
      return grouped
    },
    
    // 学习进度统计
    progressStats: (state) => {
      const total = state.progress.length
      const completed = state.progress.filter(p => p.completed).length
      const inProgress = state.progress.filter(p => p.progress > 0 && !p.completed).length
      const notStarted = state.progress.filter(p => p.progress === 0).length
      
      return {
        total,
        completed,
        inProgress,
        notStarted,
        completionRate: total > 0 ? (completed / total) * 100 : 0
      }
    }
  }
})