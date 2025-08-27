/**
 * 作业相关类型定义
 */

// 作业类型枚举
export enum AssignmentType {
  HOMEWORK = 'homework',
  TEST = 'test', 
  EXAM = 'exam',
  ESSAY = 'essay',
  EXERCISE = 'exercise',
  PAPER = 'paper'
}

// 作业状态枚举
export enum AssignmentStatus {
  UPLOADING = 'uploading',
  UPLOADED = 'uploaded',
  GRADING = 'grading',
  COMPLETED = 'completed',
  DRAFT = 'draft',
  PUBLISHED = 'published',
  CLOSED = 'closed'
}

// 作业接口
export interface Assignment {
  id: string
  title: string
  type: AssignmentType
  files: File[]
  standardAnswer?: File
  createdAt: Date
  updatedAt?: Date
  status: AssignmentStatus
  description?: string
  maxScore: number
  classId: string
  teacherId: string
  deadline?: string
}

// 作业创建参数
export interface CreateAssignmentParams {
  title: string
  type: AssignmentType
  description?: string
  maxScore: number
  classId: string
  subject?: string
  deadline?: string
}

// 作业更新参数
export interface UpdateAssignmentParams {
  title?: string
  description?: string
  maxScore?: number
  status?: AssignmentStatus
  deadline?: string
}