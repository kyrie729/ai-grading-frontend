import request from '@/utils/request'
import type {
  LearningContent,
  LearningRecommendation,
  RecommendationRequest,
  LearningProgress,
  LearningPlan,
  ApiResponse,
  PaginationParams,
  PaginationResponse
} from '@/types'

// 模拟数据
const mockLearningContents: LearningContent[] = [
  {
    id: 'content-1',
    title: '初中数学-二次函数基础',
    description: '深入理解二次函数的概念、图像和性质',
    type: 'video',
    difficulty: 'intermediate',
    subject: '数学',
    grade: '初三',
    tags: ['二次函数', '函数图像', '抛物线'],
    duration: 45,
    url: 'https://example.com/video1',
    coverImage: 'https://example.com/cover1.jpg',
    rating: 4.8,
    viewCount: 1250,
    createdAt: new Date('2024-01-15'),
    recommendedFor: []
  },
  {
    id: 'content-2',
    title: '英语语法-时态专项练习',
    description: '全面掌握英语各种时态的用法和区别',
    type: 'exercise',
    difficulty: 'beginner',
    subject: '英语',
    grade: '初二',
    tags: ['时态', '语法', '练习'],
    duration: 30,
    url: 'https://example.com/exercise1',
    coverImage: 'https://example.com/cover2.jpg',
    rating: 4.5,
    viewCount: 890,
    createdAt: new Date('2024-01-20'),
    recommendedFor: []
  },
  {
    id: 'content-3',
    title: '物理-力学基础概念',
    description: '理解牛顿三定律和力学基本概念',
    type: 'article',
    difficulty: 'intermediate',
    subject: '物理',
    grade: '高一',
    tags: ['力学', '牛顿定律', '物理概念'],
    duration: 25,
    url: 'https://example.com/article1',
    coverImage: 'https://example.com/cover3.jpg',
    rating: 4.6,
    viewCount: 654,
    createdAt: new Date('2024-02-01'),
    recommendedFor: []
  }
]

const mockRecommendations: LearningRecommendation[] = [
  {
    id: 'rec-1',
    studentId: 'student-1',
    content: mockLearningContents[0],
    reasons: [
      {
        type: 'weakness',
        description: '根据您在二次函数测试中的表现，建议加强此知识点',
        confidence: 0.85,
        relatedTopics: ['函数', '方程']
      }
    ],
    priority: 'high',
    estimatedTime: 45,
    createdAt: new Date('2024-03-01'),
    viewed: false,
    completed: false
  },
  {
    id: 'rec-2',
    studentId: 'student-1',
    content: mockLearningContents[1],
    reasons: [
      {
        type: 'level',
        description: '适合您当前英语水平的学习内容',
        confidence: 0.75
      }
    ],
    priority: 'medium',
    estimatedTime: 30,
    createdAt: new Date('2024-03-02'),
    viewed: true,
    completed: false
  }
]

const mockLearningProgress: LearningProgress[] = [
  {
    id: 'progress-1',
    studentId: 'student-1',
    contentId: 'content-1',
    progress: 60,
    timeSpent: 27,
    lastAccessedAt: new Date('2024-03-05'),
    completed: false,
    rating: 4
  }
]

// 是否使用模拟数据
const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK_DATA === 'true' || import.meta.env.DEV

// 获取学习内容推荐
export const getLearningRecommendations = (
  studentId: string,
  params?: RecommendationRequest
): Promise<ApiResponse<LearningRecommendation[]>> => {
  if (USE_MOCK_DATA) {
    return new Promise(resolve => {
      setTimeout(() => {
        let recommendations = mockRecommendations.filter(r => r.studentId === studentId)
        
        if (params?.subject) {
          recommendations = recommendations.filter(r => r.content.subject === params.subject)
        }
        
        resolve({
          code: 200,
          success: true,
          message: 'success',
          timestamp: new Date().toISOString(),
          data: recommendations
        })
      }, 300)
    })
  }
  
  return request.get(`/api/learning/recommendations/${studentId}`, { params })
}

// 生成个性化推荐
export const generateRecommendations = (
  studentId: string,
  params?: RecommendationRequest
): Promise<ApiResponse<LearningRecommendation[]>> => {
  if (USE_MOCK_DATA) {
    return new Promise(resolve => {
      setTimeout(() => {
        const newRecommendations: LearningRecommendation[] = mockLearningContents
          .slice(0, 3)
          .map((content, index) => ({
            id: `rec-generated-${Date.now()}-${index}`,
            studentId,
            content,
            reasons: [
              {
                type: 'weakness' as const,
                description: `基于您的学习情况生成的个性化推荐`,
                confidence: 0.8 + Math.random() * 0.2
              }
            ],
            priority: index === 0 ? 'high' : 'medium' as const,
            estimatedTime: content.duration || 30,
            createdAt: new Date(),
            viewed: false,
            completed: false
          }))
        
        resolve({
          code: 200,
          success: true,
          message: 'success',
          timestamp: new Date().toISOString(),
          data: newRecommendations
        })
      }, 1500)
    })
  }
  
  return request.post(`/api/learning/recommendations/${studentId}/generate`, params)
}

// 获取学习内容列表
export const getLearningContents = (
  params?: PaginationParams & {
    subject?: string
    type?: LearningContent['type']
    difficulty?: LearningContent['difficulty']
  }
): Promise<ApiResponse<PaginationResponse<LearningContent>>> => {
  if (USE_MOCK_DATA) {
    return new Promise(resolve => {
      setTimeout(() => {
        let filteredContents = [...mockLearningContents]
        
        if (params?.subject) {
          filteredContents = filteredContents.filter(c => c.subject === params.subject)
        }
        if (params?.type) {
          filteredContents = filteredContents.filter(c => c.type === params.type)
        }
        if (params?.difficulty) {
          filteredContents = filteredContents.filter(c => c.difficulty === params.difficulty)
        }
        
        const page = params?.page || 1
        const pageSize = params?.pageSize || 10
        const start = (page - 1) * pageSize
        const end = start + pageSize
        
        resolve({
          code: 200,
          success: true,
          message: 'success',
          timestamp: new Date().toISOString(),
          data: {
            items: filteredContents.slice(start, end),
            total: filteredContents.length,
            page,
            pageSize,
            totalPages: Math.ceil(filteredContents.length / pageSize)
          }
        })
      }, 300)
    })
  }
  
  return request.get('/api/learning/contents', { params })
}

// 获取学习进度
export const getLearningProgress = (
  studentId: string
): Promise<ApiResponse<LearningProgress[]>> => {
  if (USE_MOCK_DATA) {
    return new Promise(resolve => {
      setTimeout(() => {
        const progress = mockLearningProgress.filter(p => p.studentId === studentId)
        
        resolve({
          code: 200,
          success: true,
          message: 'success',
          timestamp: new Date().toISOString(),
          data: progress
        })
      }, 200)
    })
  }
  
  return request.get(`/api/learning/progress/${studentId}`)
}

// 更新学习进度
export const updateLearningProgress = (
  progressId: string,
  data: Partial<LearningProgress>
): Promise<ApiResponse<LearningProgress>> => {
  if (USE_MOCK_DATA) {
    return new Promise(resolve => {
      setTimeout(() => {
        const progress = mockLearningProgress.find(p => p.id === progressId)
        if (progress) {
          const updatedProgress = { ...progress, ...data }
          resolve({
            code: 200,
            success: true,
            message: 'success',
            timestamp: new Date().toISOString(),
            data: updatedProgress
          })
        } else {
          resolve({
            code: 404,
            success: false,
            message: '学习进度记录不存在',
            timestamp: new Date().toISOString(),
            data: null as any
          })
        }
      }, 300)
    })
  }
  
  return request.put(`/api/learning/progress/${progressId}`, data)
}

// 标记推荐为已查看
export const markRecommendationViewed = (
  recommendationId: string
): Promise<ApiResponse<void>> => {
  if (USE_MOCK_DATA) {
    return new Promise(resolve => {
      setTimeout(() => {
        const recommendation = mockRecommendations.find(r => r.id === recommendationId)
        if (recommendation) {
          recommendation.viewed = true
        }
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
  
  return request.put(`/api/learning/recommendations/${recommendationId}/viewed`)
}

// 完成推荐内容
export const completeRecommendation = (
  recommendationId: string,
  rating?: number,
  notes?: string
): Promise<ApiResponse<void>> => {
  if (USE_MOCK_DATA) {
    return new Promise(resolve => {
      setTimeout(() => {
        const recommendation = mockRecommendations.find(r => r.id === recommendationId)
        if (recommendation) {
          recommendation.completed = true
        }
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
  
  return request.put(`/api/learning/recommendations/${recommendationId}/complete`, { rating, notes })
}