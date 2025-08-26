// 建议类型定义
// 建议类型定义
export interface Suggestion {
  id: string
  type: SuggestionType
  title: string
  content: string
  priority: Priority
  targetAudience: TargetAudience
  createdAt: string
  updatedAt: string
  isCustom: boolean
  tags: string[]
}

// 建议类型
export enum SuggestionType {
  LEARNING = 'learning', // 学习内容推荐
  TEACHING = 'teaching', // 易错题推荐
  PERSONALIZED = 'personalized', // 错题本
  PARENT_COMMUNICATION = 'parent_communication', // 家长沟通
}

// 优先级
export enum Priority {
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low',
}

// 目标受众
export enum TargetAudience {
  STUDENT = 'student',
  TEACHER = 'teacher',
  PARENT = 'parent',
}

// 学习建议
export interface LearningSuggestion extends Suggestion {
  type: SuggestionType.LEARNING
  studentId: string
  subjectArea: string
  knowledgePoints: string[]
  difficulty: 'easy' | 'medium' | 'hard'
  estimatedTime: number // 预计学习时间（分钟）
}

// 教学建议
export interface TeachingSuggestion extends Suggestion {
  type: SuggestionType.TEACHING
  classId: string
  subjectArea: string
  teachingMethod: string
  resources: TeachingResource[]
  applicableScenarios: string[]
}

// 个性化推荐
export interface PersonalizedSuggestion extends Suggestion {
  type: SuggestionType.PERSONALIZED
  studentId: string
  recommendationType: 'exercise' | 'reading' | 'practice' | 'review'
  customizationLevel: number // 1-5 个性化程度
  adaptiveFactors: string[] // 适应性因素
}

// 家长沟通报告
export interface ParentCommunicationReport {
  id: string
  studentId: string
  studentName: string
  reportPeriod: {
    startDate: string
    endDate: string
  }
  overallPerformance: {
    score: number
    trend: 'improving' | 'stable' | 'declining'
    summary: string
  }
  subjectAnalysis: SubjectAnalysis[]
  suggestions: ParentSuggestion[]
  nextSteps: string[]
  teacherComments: string
  generatedAt: string
}

// 学科分析
export interface SubjectAnalysis {
  subject: string
  currentScore: number
  previousScore?: number
  strengths: string[]
  weaknesses: string[]
  knowledgePointsMastery: KnowledgePointMastery[]
}

// 知识点掌握情况
export interface KnowledgePointMastery {
  knowledgePoint: string
  masteryLevel: number // 0-100
  practiceCount: number
}

// 教学资源
export interface TeachingResource {
  title: string
  type: 'video' | 'document' | 'exercise' | 'presentation'
  description?: string
  url?: string
  duration?: number // 分钟
}

// 家长建议
export interface ParentSuggestion {
  content: string
  priority: Priority
}

// 建议筛选条件
export interface SuggestionFilter {
  type?: SuggestionType
  priority?: Priority
  targetAudience?: TargetAudience
  tags?: string[]
  searchKeyword?: string
  dateRange?: {
    startDate: string
    endDate: string
  }
}

// 建议统计数据
export interface SuggestionStats {
  totalCount: number
  typeDistribution: Record<SuggestionType, number>
  priorityDistribution: Record<Priority, number>
}

// 建议生成请求
export interface SuggestionGenerationRequest {
  analysisType: 'individual' | 'class'
  studentIds?: string[]
  classId?: string
  subjectArea?: string
  timeRange: {
    startDate: string
    endDate: string
  }
  includeTypes?: SuggestionType[]
}

// 获取建议类型标签
export const getSuggestionTypeLabel = (type: SuggestionType): string => {
  const labels: Record<SuggestionType, string> = {
    [SuggestionType.LEARNING]: '学习内容推荐',
    [SuggestionType.TEACHING]: '易错题推荐',
    [SuggestionType.PERSONALIZED]: '错题本',
    [SuggestionType.PARENT_COMMUNICATION]: '家长沟通',
  }
  return labels[type] || type
}