/**
 * 错题相关类型定义
 */

// 错题记录
export interface ErrorQuestion {
  id: string
  studentId: string
  questionId: string
  question: {
    id: string
    content: string
    type: 'single' | 'multiple' | 'text'
    options?: Array<{ key: string; value: string }>
    correctAnswer: string | string[]
    explanation?: string
    subject: string
    difficulty: 'easy' | 'medium' | 'hard'
    knowledgePoints: string[]
  }
  studentAnswer: string | string[]
  isCorrect: boolean
  score: number
  maxScore: number
  errorType: 'conceptual' | 'calculation' | 'misunderstanding' | 'careless' | 'other'
  errorAnalysis?: string
  createdAt: Date
  lastAttemptedAt: Date
  attemptCount: number
  mastered: boolean
}

// 相似题目
export interface SimilarQuestion {
  id: string
  originalQuestionId: string
  question: {
    id: string
    content: string
    type: 'single' | 'multiple' | 'text'
    options?: Array<{ key: string; value: string }>
    correctAnswer: string | string[]
    explanation?: string
    subject: string
    difficulty: 'easy' | 'medium' | 'hard'
    knowledgePoints: string[]
  }
  similarity: number // 相似度 0-1
  similarityReasons: string[]
  difficulty: 'easier' | 'similar' | 'harder'
  source: 'system' | 'teacher' | 'ai'
  createdAt: Date
}

// 错题分析统计
export interface ErrorAnalysis {
  studentId: string
  subject: string
  totalErrors: number
  errorTypes: {
    type: ErrorQuestion['errorType']
    count: number
    percentage: number
  }[]
  knowledgePointErrors: {
    knowledgePoint: string
    errorCount: number
    errorRate: number
  }[]
  difficultyDistribution: {
    difficulty: 'easy' | 'medium' | 'hard'
    count: number
    percentage: number
  }[]
  trendAnalysis: {
    date: string
    errorCount: number
    correctRate: number
  }[]
}

// 错题练习请求
export interface ErrorPracticeRequest {
  studentId: string
  subject?: string
  knowledgePoints?: string[]
  difficulty?: 'easy' | 'medium' | 'hard'
  questionCount?: number
  includeSimilarQuestions?: boolean
}

// 错题练习会话
export interface ErrorPracticeSession {
  id: string
  studentId: string
  questions: Array<{
    question: ErrorQuestion['question']
    similarQuestions?: SimilarQuestion[]
  }>
  startTime: Date
  endTime?: Date
  answers: Record<string, {
    answer: string | string[]
    isCorrect: boolean
    timeSpent: number
  }>
  score: number
  totalScore: number
  completed: boolean
  performance: {
    correctCount: number
    incorrectCount: number
    accuracy: number
    timeSpent: number
  }
}

// 知识点掌握情况
export interface KnowledgePointMastery {
  knowledgePoint: string
  subject: string
  errorCount: number
  totalCount: number
  errorRate: number
  masteryLevel: 'beginner' | 'intermediate' | 'advanced' | 'mastered'
  lastStudiedAt?: Date
  recommendedActions: string[]
}

// 错题本配置
export interface ErrorBookConfig {
  studentId: string
  autoGenerateSimilarQuestions: boolean
  practiceReminders: boolean
  difficultyPreference: 'progressive' | 'adaptive' | 'fixed'
  dailyPracticeGoal: number
  weakKnowledgePoints: string[]
}