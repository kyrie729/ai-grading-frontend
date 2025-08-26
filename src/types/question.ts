/**
 * 题目相关类型定义
 */

export interface QuestionOption {
  key: string
  value: string
}

export interface Question {
  id: string
  assignmentId: string
  content: string
  type: 'single' | 'multiple' | 'text'
  options?: QuestionOption[]
  answer: string | string[]
  score: number
  explanation?: string
}