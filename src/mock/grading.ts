/**
 * 批改模块模拟数据
 */

import { 
  AnnotationType,
  GraderType
} from '@/types/grading'
import type { 
  GradingStandard, 
  GradingResult, 
  GradingProgress, 
  GradingStats,
  GradingCriterion
} from '@/types/grading'

// 模拟批改标准
export const mockGradingStandards: GradingStandard[] = [
  {
    id: '1',
    name: '数学作业批改标准',
    description: '适用于数学类作业的批改标准',
    criteria: [
      {
        id: '1-1',
        name: '计算准确性',
        weight: 0.4,
        maxScore: 40,
        description: '计算过程和结果是否正确'
      },
      {
        id: '1-2',
        name: '解题思路',
        weight: 0.3,
        maxScore: 30,
        description: '解题思路是否清晰合理'
      },
      {
        id: '1-3',
        name: '书写规范',
        weight: 0.2,
        maxScore: 20,
        description: '书写是否工整规范'
      },
      {
        id: '1-4',
        name: '时间控制',
        weight: 0.1,
        maxScore: 10,
        description: '是否在规定时间内完成'
      }
    ],
    assignmentType: '数学',
    grade: '高一',
    createdAt: new Date('2025-01-15'),
    updatedAt: new Date('2025-07-30')
  },
  {
    id: '2',
    name: '语文作文批改标准',
    description: '适用于语文作文的批改标准',
    criteria: [
      {
        id: '2-1',
        name: '内容充实',
        weight: 0.35,
        maxScore: 35,
        description: '文章内容是否充实有深度'
      },
      {
        id: '2-2',
        name: '语言表达',
        weight: 0.25,
        maxScore: 25,
        description: '语言表达是否准确生动'
      },
      {
        id: '2-3',
        name: '结构完整',
        weight: 0.2,
        maxScore: 20,
        description: '文章结构是否完整合理'
      },
      {
        id: '2-4',
        name: '书写规范',
        weight: 0.1,
        maxScore: 10,
        description: '书写是否工整规范'
      },
      {
        id: '2-5',
        name: '创新思维',
        weight: 0.1,
        maxScore: 10,
        description: '是否有创新思维和独到见解'
      }
    ],
    assignmentType: '语文',
    grade: '高一',
    createdAt: new Date('2025-01-20'),
    updatedAt: new Date('2025-07-30')
  },
  {
    id: '3',
    name: '英语作业批改标准',
    description: '适用于英语类作业的批改标准',
    criteria: [
      {
        id: '3-1',
        name: '语法正确性',
        weight: 0.4,
        maxScore: 40,
        description: '语法使用是否正确'
      },
      {
        id: '3-2',
        name: '词汇运用',
        weight: 0.25,
        maxScore: 25,
        description: '词汇运用是否恰当丰富'
      },
      {
        id: '3-3',
        name: '表达流畅性',
        weight: 0.2,
        maxScore: 20,
        description: '表达是否流畅自然'
      },
      {
        id: '3-4',
        name: '内容完整性',
        weight: 0.15,
        maxScore: 15,
        description: '内容是否完整充实'
      }
    ],
    assignmentType: '英语',
    grade: '高一',
    createdAt: new Date('2025-02-01'),
    updatedAt: new Date('2025-07-30')
  }
]

// 模拟批改结果
export const mockGradingResults: GradingResult[] = [
  {
    id: '1',
    assignmentId: 'assignment-1',
    studentId: 'student-1',
    studentName: '张三',
    score: 85,
    totalScore: 100,
    feedback: '计算过程基本正确，但在最后一步计算有误。建议仔细检查计算过程。',
    annotations: [
      {
        id: 'ann-1',
        x: 150,
        y: 200,
        width: 100,
        height: 50,
        content: '这里计算错误',
        type: AnnotationType.INCORRECT,
        color: '#ff4444'
      },
      {
        id: 'ann-2',
        x: 300,
        y: 250,
        width: 100,
        height: 50,
        content: '解题思路很好',
        type: AnnotationType.COMMENT,
        color: '#44ff44'
      }
    ],
    criteria: [
      { name: '计算准确性', score: 32, maxScore: 40 },
      { name: '解题思路', score: 24, maxScore: 30 },
      { name: '书写规范', score: 18, maxScore: 20 },
      { name: '时间控制', score: 8, maxScore: 10 }
    ],
    status: 'completed',
    gradedBy: GraderType.AI,
    gradedAt: new Date('2025-07-30T10:30:00'),
    createdAt: new Date('2025-07-30T09:00:00'),
    updatedAt: new Date('2025-07-30T10:30:00')
  },
  {
    id: '2',
    assignmentId: 'assignment-1',
    studentId: 'student-2',
    studentName: '李四',
    score: 92,
    totalScore: 100,
    feedback: '整体表现优秀，计算准确，思路清晰。继续保持！',
    annotations: [
      {
        id: 'ann-3',
        x: 200,
        y: 180,
        width: 100,
        height: 50,
        content: '计算完全正确',
        type: AnnotationType.COMMENT,
        color: '#44ff44'
      },
      {
        id: 'ann-4',
        x: 350,
        y: 220,
        width: 100,
        height: 50,
        content: '解题方法很巧妙',
        type: AnnotationType.COMMENT,
        color: '#44ff44'
      }
    ],
    criteria: [
      { name: '计算准确性', score: 38, maxScore: 40 },
      { name: '解题思路', score: 28, maxScore: 30 },
      { name: '书写规范', score: 19, maxScore: 20 },
      { name: '时间控制', score: 9, maxScore: 10 }
    ],
    status: 'completed',
    gradedBy: GraderType.AI,
    gradedAt: new Date('2025-07-30T10:35:00'),
    createdAt: new Date('2025-07-30T09:00:00'),
    updatedAt: new Date('2025-07-30T10:35:00')
  },
  {
    id: '3',
    assignmentId: 'assignment-1',
    studentId: 'student-3',
    studentName: '王五',
    score: 78,
    totalScore: 100,
    feedback: '基本掌握了知识点，但在细节处理上还需要加强。',
    annotations: [
      {
        id: 'ann-5',
        x: 120,
        y: 190,
        width: 100,
        height: 50,
        content: '概念理解有偏差',
        type: AnnotationType.INCORRECT,
        color: '#ff4444'
      },
      {
        id: 'ann-6',
        x: 280,
        y: 240,
        width: 100,
        height: 50,
        content: '书写需要更工整',
        type: AnnotationType.COMMENT,
        color: '#4444ff'
      }
    ],
    criteria: [
      { name: '计算准确性', score: 30, maxScore: 40 },
      { name: '解题思路', score: 22, maxScore: 30 },
      { name: '书写规范', score: 16, maxScore: 20 },
      { name: '时间控制', score: 8, maxScore: 10 }
    ],
    status: 'completed',
    gradedBy: GraderType.AI,
    gradedAt: new Date('2025-07-30T10:40:00'),
    createdAt: new Date('2025-07-30T09:00:00'),
    updatedAt: new Date('2025-07-30T10:40:00')
  }
]

// 模拟批改进度
export const mockGradingProgress: GradingProgress = {
  assignmentId: 'assignment-1',
  totalCount: 45,
  completedCount: 42,
  failedCount: 1,
  progress: 93.3,
  status: 'processing',
  startedAt: new Date('2025-07-30T09:00:00')
}

// 模拟批改统计
export const mockGradingStats: GradingStats = {
  totalStudents: 45,
  gradedStudents: 42,
  averageScore: 83.2,
  highestScore: 98,
  lowestScore: 65,
  passRate: 91.1
} 