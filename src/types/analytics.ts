/**
 * 数据分析相关类型定义
 */

// 时间范围
export interface TimeRange {
  start: Date
  end: Date
}

// 分数分布
export interface ScoreDistribution {
  range: string
  count: number
  percentage: number
}

// 知识点掌握情况
export interface KnowledgePoint {
  id: string
  name: string
  category: string
  masteryRate: number
  averageScore: number
  totalQuestions: number
  correctAnswers: number
}

// 错题分析
export interface ErrorAnalysis {
  questionId: string
  questionContent: string
  errorCount: number
  errorRate: number
  commonErrors: string[]
  knowledgePoints: string[]
}

// 趋势数据
export interface TrendData {
  date: string
  value: number
  label?: string
}

// 分析数据
export interface AnalyticsData {
  classAverage: number
  scoreDistribution: ScoreDistribution[]
  knowledgePoints: KnowledgePoint[]
  errorAnalysis: ErrorAnalysis[]
  trends: TrendData[]
  timeRange: TimeRange
  totalAssignments: number
  totalStudents: number
}

// 分析参数
export interface AnalyticsParams {
  classId?: string
  studentId?: string
  assignmentType?: string
  timeRange: TimeRange
  includeKnowledgePoints?: boolean
  includeErrorAnalysis?: boolean
  includeTrends?: boolean
}

// 对比分析数据
export interface ComparisonData {
  current: AnalyticsData
  previous: AnalyticsData
  improvement: {
    averageScore: number
    passRate: number
    masteryRate: number
  }
}