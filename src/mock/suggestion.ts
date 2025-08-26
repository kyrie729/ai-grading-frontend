/**
 * 建议模块模拟数据
 */

import {
  SuggestionType,
  Priority,
  TargetAudience,
} from '@/types/suggestion'
import type {
  Suggestion,
  SuggestionGenerationRequest,
  SuggestionGenerationResponse,
  SuggestionEditRequest,
  SuggestionFilter,
  ParentCommunicationReport,
} from '@/types/suggestion'

// 模拟建议列表
export const mockSuggestions: Suggestion[] = [
  {
    id: '1',
    title: '加强计算能力训练',
    content: '建议针对计算错误较多的学生，开展专项计算能力训练，提高计算准确性。',
    type: SuggestionType.LEARNING,
    priority: Priority.HIGH,
    targetAudience: TargetAudience.STUDENT,
    tags: ['计算能力', '数学', '基础训练'],
    createdAt: new Date('2025-07-30T09:00:00').toISOString(),
    updatedAt: new Date('2025-07-30T10:00:00').toISOString(),
    isCustom: false,
    studentId: 'student-1',
    subjectArea: '数学',
    knowledgePoints: ['四则运算', '分数计算', '小数运算'],
    difficulty: 'medium',
    estimatedTime: 30
  },
  {
    id: '2',
    title: '提高阅读理解能力',
    content: '针对语文阅读理解能力较弱的学生，建议增加阅读训练，提高理解能力。',
    type: SuggestionType.LEARNING,
    priority: Priority.MEDIUM,
    targetAudience: TargetAudience.STUDENT,
    tags: ['阅读理解', '语文', '能力提升'],
    createdAt: new Date('2025-07-30T09:30:00').toISOString(),
    updatedAt: new Date('2025-07-30T10:30:00').toISOString(),
    isCustom: false,
    studentId: 'student-2',
    subjectArea: '语文',
    knowledgePoints: ['现代文阅读', '古文理解', '阅读技巧'],
    difficulty: 'easy',
    estimatedTime: 45
  },
  {
    id: '3',
    title: '优化教学方法',
    content: '建议采用更多互动式教学方法，提高学生参与度和学习兴趣。',
    type: SuggestionType.TEACHING,
    priority: Priority.HIGH,
    targetAudience: TargetAudience.TEACHER,
    tags: ['教学方法', '互动教学', '教学优化'],
    createdAt: new Date('2025-07-30T10:00:00').toISOString(),
    updatedAt: new Date('2025-07-30T11:00:00').toISOString(),
    isCustom: false
  },
  {
    id: '4',
    title: '加强家校沟通',
    content: '建议定期与家长沟通学生的学习情况，共同关注学生成长。',
    type: SuggestionType.PARENT_COMMUNICATION,
    priority: Priority.MEDIUM,
    targetAudience: TargetAudience.PARENT,
    tags: ['家校沟通', '家长参与', '学生成长'],
    createdAt: new Date('2025-07-30T10:30:00').toISOString(),
    updatedAt: new Date('2025-07-30T11:30:00').toISOString(),
    isCustom: false
  },
  {
    id: '5',
    title: '个性化学习计划',
    content: '为学习进度较慢的学生制定个性化学习计划，提供针对性辅导。',
    type: SuggestionType.PERSONALIZED,
    priority: Priority.HIGH,
    targetAudience: TargetAudience.STUDENT,
    tags: ['个性化', '学习计划', '针对性辅导'],
    createdAt: new Date('2025-07-30T11:00:00').toISOString(),
    updatedAt: new Date('2025-07-30T12:00:00').toISOString(),
    isCustom: false
  }
]

// 模拟家长沟通报告
export const mockParentReports: ParentCommunicationReport[] = [
  {
    id: 'report-1',
    studentId: 'student-1',
    studentName: '张三',
    reportPeriod: {
      startDate: '2025-07-01',
      endDate: '2025-07-31'
    },
    overallPerformance: {
      score: 85,
      trend: 'improving',
      summary: '整体表现良好，数学和英语有明显进步'
    },
    subjectAnalysis: [
      {
        subject: '数学',
        currentScore: 88,
        previousScore: 82,
        strengths: ['计算能力', '逻辑思维'],
        weaknesses: ['应用题理解'],
        knowledgePointsMastery: [
          {
            knowledgePoint: '代数运算',
            masteryLevel: 90,
            practiceCount: 15,
            errorRate: 0.1
          }
        ]
      }
    ],
    suggestions: [
      {
        category: 'home_support',
        title: '家庭作业辅导',
        description: '建议家长在家庭作业时间提供安静的学习环境',
        actionItems: ['设定固定作业时间', '减少干扰因素'],
        expectedOutcome: '提高作业完成质量和效率'
      }
    ],
    nextSteps: ['继续加强数学基础训练', '增加英语阅读练习'],
    teacherComments: '学生态度积极，建议继续保持当前学习节奏',
    generatedAt: new Date('2025-07-30T14:00:00').toISOString()
  },
  {
    id: 'report-2',
    studentId: 'student-2',
    studentName: '李四',
    reportPeriod: {
      startDate: '2025-07-01',
      endDate: '2025-07-31'
    },
    overallPerformance: {
      score: 78,
      trend: 'stable',
      summary: '成绩稳定，需要加强薄弱科目'
    },
    subjectAnalysis: [
      {
        subject: '语文',
        currentScore: 75,
        previousScore: 76,
        strengths: ['写作能力'],
        weaknesses: ['阅读理解'],
        knowledgePointsMastery: [
          {
            knowledgePoint: '现代文阅读',
            masteryLevel: 65,
            practiceCount: 8,
            errorRate: 0.35
          }
        ]
      }
    ],
    suggestions: [
      {
        category: 'resources',
        title: '阅读材料推荐',
        description: '建议提供更多适合的阅读材料',
        actionItems: ['购买推荐书籍', '订阅学习杂志'],
        expectedOutcome: '提高阅读理解能力'
      }
    ],
    nextSteps: ['加强阅读理解训练', '增加课外阅读'],
    teacherComments: '学生有潜力，需要更多阅读练习',
    generatedAt: new Date('2025-07-30T14:30:00').toISOString()
  }
]

// 模拟建议标签
export const mockSuggestionTags = [
  '数学', '语文', '英语', '物理', '化学', '生物',
  '计算能力', '阅读理解', '写作能力', '实验技能',
  '教学方法', '互动教学', '个性化学习', '家校沟通',
  '基础训练', '能力提升', '教学优化', '家长参与'
]

// 模拟建议统计
export const mockSuggestionStats = {
  totalCount: 5,
  typeDistribution: {
    learning: 2,
    teaching: 1,
    personalized: 1,
    parent_communication: 1
  },
  priorityDistribution: {
    high: 3,
    medium: 2,
    low: 0
  },
  recentActivity: [
    { date: '2025-07-30', count: 5 },
    { date: '2025-07-29', count: 3 },
    { date: '2025-07-28', count: 2 }
  ]
}

// 模拟建议生成响应
export const mockSuggestionGenerationResponse: SuggestionGenerationResponse = {
  suggestions: mockSuggestions,
  parentReports: mockParentReports,
  generatedAt: new Date().toISOString(),
  totalCount: mockSuggestions.length
} 