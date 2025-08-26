/**
 * 批改相关类型定义
 */

// 批注类型枚举
export enum AnnotationType {
  CORRECT = 'correct',
  INCORRECT = 'incorrect', 
  COMMENT = 'comment',
  HIGHLIGHT = 'highlight'
}

// 批改者类型枚举
export enum GraderType {
  AI = 'ai',
  TEACHER = 'teacher'
}

// 批注信息
export interface Annotation {
  id: string
  x: number
  y: number
  width: number
  height: number
  type: AnnotationType
  content: string
  color: string
  pageNumber?: number
}

// 批改结果
export interface GradingResult {
  id: string
  assignmentId: string
  studentId: string
  score: number
  maxScore: number
  feedback: string
  annotations: Annotation[]
  gradedAt: Date
  gradedBy: GraderType
  isModified: boolean
  originalScore?: number
  modifiedAt?: Date
  imageUrl?: string
  files?: string[]
}

// 批改标准
export interface GradingStandard {
  id: string
  name: string
  description: string
  maxScore: number
  criteria: GradingCriterion[]
  assignmentType: string
}

// 批改标准条目
export interface GradingCriterion {
  id: string
  name: string
  description: string
  maxScore: number
  weight: number
  keywords?: string[]
}

// 批改进度信息
export interface GradingProgress {
  assignmentId: string
  totalCount: number
  completedCount: number
  failedCount: number
  progress: number
  status: 'pending' | 'processing' | 'completed' | 'failed'
  startedAt?: Date
  completedAt?: Date
  errorMessage?: string
}

// 批改统计信息
export interface GradingStats {
  totalStudents: number
  gradedStudents: number
  averageScore: number
  highestScore: number
  lowestScore: number
  passRate: number
}