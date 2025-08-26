/**
 * 学习内容推荐相关类型定义
 */

// 学习内容类型
export interface LearningContent {
  id: string
  title: string
  description: string
  type: 'video' | 'article' | 'exercise' | 'book' | 'course'
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  subject: string
  grade: string
  tags: string[]
  duration?: number // 分钟
  url?: string
  coverImage?: string
  rating: number
  viewCount: number
  createdAt: Date
  recommendedFor: string[] // 推荐给的学生ID列表
}

// 推荐理由
export interface RecommendationReason {
  type: 'weakness' | 'interest' | 'level' | 'trending'
  description: string
  confidence: number
  relatedTopics?: string[]
}

// 学习推荐
export interface LearningRecommendation {
  id: string
  studentId: string
  content: LearningContent
  reasons: RecommendationReason[]
  priority: 'high' | 'medium' | 'low'
  estimatedTime: number
  createdAt: Date
  viewed: boolean
  completed: boolean
}

// 推荐请求参数
export interface RecommendationRequest {
  studentId: string
  subject?: string
  difficulty?: 'beginner' | 'intermediate' | 'advanced'
  contentType?: LearningContent['type'][]
  limit?: number
}

// 学习进度
export interface LearningProgress {
  id: string
  studentId: string
  contentId: string
  progress: number // 0-100
  timeSpent: number // 已花费时间（分钟）
  lastAccessedAt: Date
  completed: boolean
  rating?: number
  notes?: string
}

// 学习计划
export interface LearningPlan {
  id: string
  studentId: string
  title: string
  description: string
  targetDate: Date
  contents: LearningContent[]
  totalEstimatedTime: number
  progress: number
  status: 'planning' | 'in_progress' | 'completed' | 'paused'
  createdAt: Date
  updatedAt: Date
}