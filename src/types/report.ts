/**
 * 报告相关类型定义
 */

// 报告格式枚举
export enum ReportFormat {
  PDF = 'pdf',
  WORD = 'word',
  EXCEL = 'excel'
}

// 报告类型枚举
export enum ReportType {
  INDIVIDUAL = 'individual',
  CLASS = 'class',
  COMPARISON = 'comparison'
}

// 报告状态枚举
export enum ReportStatus {
  PENDING = 'pending',
  GENERATING = 'generating',
  COMPLETED = 'completed',
  FAILED = 'failed'
}

// 报告信息
export interface ReportInfo {
  id: string
  title: string
  type: ReportType
  format: ReportFormat
  status: ReportStatus
  assignmentId: string
  studentId?: string
  classId?: string
  createdAt: Date
  completedAt?: Date
  downloadUrl?: string
  fileSize?: number
  errorMessage?: string
}

// 报告预览数据
export interface ReportPreview {
  title: string
  summary: string
  sections: ReportSection[]
  charts: ChartData[]
  tables: TableData[]
}

// 报告章节
export interface ReportSection {
  id: string
  title: string
  content: string
  order: number
  type: 'text' | 'chart' | 'table' | 'image'
}

// 图表数据
export interface ChartData {
  id: string
  title: string
  type: 'bar' | 'line' | 'pie' | 'scatter'
  data: any[]
  options?: any
}

// 表格数据
export interface TableData {
  id: string
  title: string
  headers: string[]
  rows: any[][]
}

// 报告生成参数
export interface GenerateReportParams {
  assignmentId: string
  type: ReportType
  format: ReportFormat
  studentIds?: string[]
  includeCharts?: boolean
  includeTables?: boolean
  includeAnalysis?: boolean
  customSections?: string[]
}

// 学情数据
export interface StudentLearningData {
  studentId: string
  studentName: string
  studentNumber: string
  className: string
  totalScore: number
  averageScore: number
  rank: number
  totalStudents: number
  completionRate: number
  timeSpent: number
  correctRate: number
  scores: {
    assignmentId: string
    assignmentName: string
    score: number
    totalScore: number
    completedAt: Date
  }[]
  weaknessAnalysis: {
    subject: string
    topic: string
    weaknessLevel: number // 1-5星
    errorRate: number
    improvement: string
  }[]
}

// 学情总结
export interface LearningSummary {
  overallPerformance: string
  strengths: string[]
  weaknesses: string[]
  progress: string
  recommendations: string[]
}

// 备考建议
export interface ExamPreparationAdvice {
  studyPlan: string
  keyPoints: string[]
  commonMistakes: string[]
  improvementStrategy: string
  timeline: string
}

// 考点分析
export interface ExamPointAnalysis {
  chapter: string
  knowledgePoint: string
  difficulty: number // 1-5星
  errorRate: number // 易错指数 0-100%
  importance: number // 重要性 1-5星
  masteryLevel: number // 掌握程度 0-100%
  commonErrors: string[]
  examples: {
    question: string
    answer: string
    explanation: string
  }[]
}

// 弱点训练题
export interface WeaknessTrainingQuestion {
  id: string
  type: 'multiple_choice' | 'fill_blank' | 'essay' | 'calculation'
  difficulty: number // 1-5星
  relatedWeakness: string[]
  question: string
  options?: string[]
  correctAnswer: string
  explanation: string
  similarQuestions: {
    id: string
    question: string
    difficulty: number
  }[]
}

// 完整报告数据
export interface CompleteReportData {
  basicInfo: {
    title: string
    studentName: string
    className: string
    reportType: ReportType
    generatedAt: Date
    assignmentName: string
  }
  learningData: StudentLearningData
  learningSummary: LearningSummary
  examAdvice: ExamPreparationAdvice
  examPointAnalysis: ExamPointAnalysis[]
  weaknessTraining: WeaknessTrainingQuestion[]
}