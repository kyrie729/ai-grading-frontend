/**
 * 报告模块模拟数据
 */

import { 
  ReportFormat,
  ReportType,
  ReportStatus
} from '@/types/report'
import type { 
  ReportInfo, 
  ReportPreview, 
  GenerateReportParams,
  CompleteReportData,
  StudentLearningData,
  LearningSummary,
  ExamPreparationAdvice,
  ExamPointAnalysis,
  WeaknessTrainingQuestion
} from '@/types/report'

// 模拟报告列表
export const mockReports: ReportInfo[] = [
  {
    id: 'report-1',
    assignmentId: 'assignment-1',
    title: '数学作业 - 函数与方程',
    type: ReportType.INDIVIDUAL,
    format: ReportFormat.PDF,
    status: ReportStatus.COMPLETED,
    fileSize: 2048576, // 2MB
    downloadUrl: '/api/reports/report-1/download',
    createdAt: new Date('2025-07-30T10:30:00'),
    completedAt: new Date('2025-07-30T10:35:00'),
    generatedBy: 'AI系统',
    metadata: {
      totalStudents: 45,
      averageScore: 83.2,
      passRate: 91.1,
      generationTime: 5.2
    }
  },
  {
    id: 'report-2',
    assignmentId: 'assignment-1',
    title: '数学作业 - 函数与方程',
    type: ReportType.CLASS,
    format: ReportFormat.WORD,
    status: ReportStatus.COMPLETED,
    fileSize: 1536000, // 1.5MB
    downloadUrl: '/api/reports/report-2/download',
    createdAt: new Date('2025-07-30T10:40:00'),
    completedAt: new Date('2025-07-30T10:45:00'),
    generatedBy: 'AI系统',
    metadata: {
      totalStudents: 45,
      averageScore: 83.2,
      passRate: 91.1,
      generationTime: 4.8
    }
  },
  {
    id: 'report-3',
    assignmentId: 'assignment-2',
    title: '语文作文 - 记叙文写作',
    type: ReportType.INDIVIDUAL,
    format: ReportFormat.PDF,
    status: ReportStatus.GENERATING,
    progress: 65,
    createdAt: new Date('2025-07-30T11:00:00'),
    generatedBy: 'AI系统',
    metadata: {
      totalStudents: 42,
      averageScore: 0,
      passRate: 0,
      generationTime: 0
    }
  },
  {
    id: 'report-4',
    assignmentId: 'assignment-3',
    title: '英语作业 - 时态练习',
    type: ReportType.INDIVIDUAL,
    format: ReportFormat.PDF,
    status: ReportStatus.FAILED,
    errorMessage: '生成报告时发生错误，请重试',
    createdAt: new Date('2025-07-30T11:15:00'),
    generatedBy: 'AI系统',
    metadata: {
      totalStudents: 38,
      averageScore: 0,
      passRate: 0,
      generationTime: 0
    }
  },
  {
    id: 'report-5',
    assignmentId: 'assignment-1',
    title: '数学作业 - 函数与方程',
    type: ReportType.INDIVIDUAL,
    format: ReportFormat.PDF,
    status: ReportStatus.COMPLETED,
    fileSize: 1843200, // 1.8MB
    downloadUrl: '/api/reports/report-5/download',
    createdAt: new Date('2025-07-30T11:30:00'),
    completedAt: new Date('2025-07-30T11:35:00'),
    generatedBy: 'AI系统',
    metadata: {
      totalStudents: 45,
      averageScore: 83.2,
      passRate: 91.1,
      generationTime: 5.0
    }
  }
]

// 模拟报告预览
export const mockReportPreview: ReportPreview = {
  title: '学生成绩报告',
  summary: '本次作业共有45名学生参与，平均分83.2分，及格率91.1%，优秀率35.6%。',
  sections: [
    {
      id: 'section-1',
      title: '成绩概览',
      content: '本次作业共有45名学生参与，平均分83.2分，及格率91.1%，优秀率35.6%。',
      order: 1,
      type: 'text'
    },
    {
      id: 'section-2',
      title: '成绩分布',
      content: '90-100分：16人（35.6%）；80-89分：18人（40.0%）；70-79分：8人（17.8%）；60-69分：2人（4.4%）；0-59分：1人（2.2%）',
      order: 2,
      type: 'text'
    },
    {
      id: 'section-3',
      title: '常见错误分析',
      content: '1. 计算错误：12人（26.7%）；2. 概念理解错误：8人（17.8%）；3. 书写不规范：6人（13.3%）',
      order: 3,
      type: 'text'
    },
    {
      id: 'section-4',
      title: '改进建议',
      content: '建议加强计算能力的训练，提高概念理解的准确性，规范书写习惯。',
      order: 4,
      type: 'text'
    }
  ],
  charts: [
    {
      id: 'chart-1',
      title: '成绩分布',
      type: 'pie',
      data: [
        { name: '90-100分', value: 16 },
        { name: '80-89分', value: 18 },
        { name: '70-79分', value: 8 },
        { name: '60-69分', value: 2 },
        { name: '0-59分', value: 1 }
      ]
    },
    {
      id: 'chart-2',
      title: '常见错误统计',
      type: 'bar',
      data: [
        { name: '计算错误', value: 12 },
        { name: '概念理解错误', value: 8 },
        { name: '书写不规范', value: 6 }
      ]
    }
  ],
  tables: []
}

// 模拟完整报告数据
export const mockCompleteReportData: CompleteReportData = {
  basicInfo: {
    title: '班级学情分析报告',
    studentName: '张三',
    className: '三年级一班',
    reportType: ReportType.INDIVIDUAL,
    generatedAt: new Date(),
    assignmentName: '数学第一单元测试'
  },
  learningData: {
    studentId: 'student-1',
    studentName: '张三',
    studentNumber: '001',
    className: '三年级一班',
    totalScore: 85,
    averageScore: 82.3,
    rank: 8,
    totalStudents: 45,
    completionRate: 95.5,
    timeSpent: 120,
    correctRate: 85.2,
    scores: [
      {
        assignmentId: 'assignment-1',
        assignmentName: '数学第一单元测试',
        score: 85,
        totalScore: 100,
        completedAt: new Date()
      },
      {
        assignmentId: 'assignment-2',
        assignmentName: '数学第二单元测试',
        score: 78,
        totalScore: 100,
        completedAt: new Date()
      }
    ],
    weaknessAnalysis: [
      {
        subject: '数学',
        topic: '分数运算',
        weaknessLevel: 4,
        errorRate: 35.2,
        improvement: '加强分数基本概念的理解，多练习分数四则运算'
      },
      {
        subject: '数学',
        topic: '几何图形',
        weaknessLevel: 3,
        errorRate: 22.8,
        improvement: '掌握几何图形的性质和公式，提高空间想象能力'
      },
      {
        subject: '数学',
        topic: '应用题',
        weaknessLevel: 2,
        errorRate: 18.5,
        improvement: '提高分析问题和解决问题的能力，加强建模训练'
      }
    ]
  },
  learningSummary: {
    overallPerformance: '张三同学在本单元的学习中表现良好，总分为85分，高于班级平均分。在代数运算方面表现优秀，但在几何应用方面还有提升空间。',
    strengths: [
      '计算能力强，基础运算准确率高',
      '代数概念理解清晰，公式运用熟练',
      '学习态度积极，作业完成质量高'
    ],
    weaknesses: [
      '几何图形的空间想象能力有待提高',
      '应用题的解题思路不够清晰',
      '复杂问题的分析能力需要加强'
    ],
    progress: '相比上个月，在代数运算方面有显著进步，正确率从75%提升到88%。几何应用题的正确率从60%提升到72%，但仍需继续努力。',
    recommendations: [
      '建议加强几何图形的识别和性质记忆',
      '多做应用题，培养分析问题的能力',
      '建立错题本，定期复习巩固'
    ]
  },
  examAdvice: {
    studyPlan: '制定每日学习计划，重点复习几何知识点，每天保证30分钟的几何练习时间。周末进行综合应用题训练。',
    keyPoints: [
      '分数的四则运算',
      '几何图形的面积和周长计算',
      '一元一次方程的应用',
      '统计图表的分析'
    ],
    commonMistakes: [
      '计算过程中的符号错误',
      '单位换算不准确',
      '几何公式记忆错误',
      '应用题的理解偏差'
    ],
    improvementStrategy: '针对薄弱环节进行专项训练，建立系统的知识框架，培养良好的解题习惯。',
    timeline: '考前4周：重点突破几何知识点；考前2周：综合应用题训练；考前1周：模拟测试和错题复习'
  },
  examPointAnalysis: [
    {
      chapter: '第一章：分数',
      knowledgePoint: '分数的基本性质',
      difficulty: 2,
      errorRate: 15.2,
      importance: 5,
      masteryLevel: 88,
      commonErrors: [
        '分数的基本概念理解不清',
        '约分和通分运算错误',
        '分数大小比较方法错误'
      ],
      examples: [
        {
          question: '将分数 12/18 化为最简分数',
          answer: '2/3',
          explanation: '分子分母同时除以最大公约数6，得到最简分数2/3'
        }
      ]
    },
    {
      chapter: '第二章：几何图形',
      knowledgePoint: '三角形的面积计算',
      difficulty: 3,
      errorRate: 28.5,
      importance: 4,
      masteryLevel: 72,
      commonErrors: [
        '底边和高的对应关系错误',
        '公式记忆不准确',
        '单位换算错误'
      ],
      examples: [
        {
          question: '一个三角形的底边长为6cm，高为4cm，求其面积',
          answer: '12平方厘米',
          explanation: '三角形面积 = 底边 × 高 ÷ 2 = 6 × 4 ÷ 2 = 12平方厘米'
        }
      ]
    },
    {
      chapter: '第三章：方程',
      knowledgePoint: '一元一次方程的应用',
      difficulty: 4,
      errorRate: 32.8,
      importance: 5,
      masteryLevel: 65,
      commonErrors: [
        '等量关系建立错误',
        '移项变号错误',
        '解的检验不完整'
      ],
      examples: [
        {
          question: '一个数的3倍减去5等于16，求这个数',
          answer: '7',
          explanation: '设这个数为x，则3x - 5 = 16，解得x = 7'
        }
      ]
    }
  ],
  weaknessTraining: [
    {
      id: 'question-1',
      type: 'multiple_choice',
      difficulty: 3,
      relatedWeakness: ['分数运算'],
      question: '计算 2/3 + 3/4 = ?',
      options: ['5/7', '5/12', '17/12', '6/7'],
      correctAnswer: '17/12',
      explanation: '通分后计算：2/3 = 8/12，3/4 = 9/12，8/12 + 9/12 = 17/12',
      similarQuestions: [
        {
          id: 'similar-1',
          question: '计算 3/5 - 1/3 = ?',
          difficulty: 3
        }
      ]
    },
    {
      id: 'question-2',
      type: 'calculation',
      difficulty: 4,
      relatedWeakness: ['几何图形'],
      question: '一个平行四边形的底边长为8cm，高为5cm，求其面积',
      correctAnswer: '40平方厘米',
      explanation: '平行四边形面积 = 底边 × 高 = 8 × 5 = 40平方厘米',
      similarQuestions: [
        {
          id: 'similar-2',
          question: '一个梯形的上底为6cm，下底为10cm，高为4cm，求其面积',
          difficulty: 4
        }
      ]
    },
    {
      id: 'question-3',
      type: 'fill_blank',
      difficulty: 2,
      relatedWeakness: ['应用题'],
      question: '小明有苹果15个，吃了3个，又买了8个，现在有苹果____个',
      correctAnswer: '20',
      explanation: '15 - 3 + 8 = 20个',
      similarQuestions: [
        {
          id: 'similar-3',
          question: '一本书有120页，第一天看了30页，第二天看了25页，还剩多少页没看？',
          difficulty: 2
        }
      ]
    }
  ]
}

// 模拟报告生成参数
export const mockGenerateReportParams: GenerateReportParams = {
  assignmentId: 'assignment-1',
  type: ReportType.INDIVIDUAL,
  format: ReportFormat.PDF,
  includeCharts: true,
  includeTables: true,
  includeAnalysis: true,
  studentIds: ['student-1', 'student-2', 'student-3']
} 