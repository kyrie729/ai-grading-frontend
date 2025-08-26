/**
 * 分析数据模拟
 */

// 模拟班级数据
export const mockClasses = [
  { id: '1', name: '高一(1)班', studentCount: 45 },
  { id: '2', name: '高一(2)班', studentCount: 42 },
  { id: '3', name: '高一(3)班', studentCount: 44 },
  { id: '4', name: '高二(1)班', studentCount: 40 },
  { id: '5', name: '高二(2)班', studentCount: 38 },
]

// 模拟作业类型数据
export const mockAssignmentTypes = [
  { id: '1', name: '数学作业', count: 25 },
  { id: '2', name: '语文作业', count: 20 },
  { id: '3', name: '英语作业', count: 18 },
  { id: '4', name: '物理作业', count: 15 },
  { id: '5', name: '化学作业', count: 12 },
]

// 模拟分析数据
export const mockAnalyticsData = {
  classAverage: 78.5,
  totalAssignments: 90,
  totalStudents: 209,
  timeRange: {
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    end: new Date(),
  },
  scoreDistribution: [
    { range: '90-100', count: 45, percentage: 21.5 },
    { range: '80-89', count: 68, percentage: 32.5 },
    { range: '70-79', count: 52, percentage: 24.9 },
    { range: '60-69', count: 32, percentage: 15.3 },
    { range: '0-59', count: 12, percentage: 5.8 }
  ],
  knowledgePoints: [
    {
      id: '1',
      name: '函数与方程',
      category: '数学',
      masteryRate: 78.5,
      averageScore: 82.3,
      totalQuestions: 120,
      correctAnswers: 94
    },
    {
      id: '2',
      name: '古诗词鉴赏',
      category: '语文',
      masteryRate: 72.3,
      averageScore: 75.8,
      totalQuestions: 85,
      correctAnswers: 61
    },
    {
      id: '3',
      name: '时态语态',
      category: '英语',
      masteryRate: 82.1,
      averageScore: 85.2,
      totalQuestions: 95,
      correctAnswers: 78
    },
    {
      id: '4',
      name: '力学基础',
      category: '物理',
      masteryRate: 68.9,
      averageScore: 71.5,
      totalQuestions: 75,
      correctAnswers: 52
    },
    {
      id: '5',
      name: '化学反应',
      category: '化学',
      masteryRate: 65.4,
      averageScore: 69.8,
      totalQuestions: 60,
      correctAnswers: 39
    }
  ],
  errorAnalysis: [
    {
      questionId: '1',
      questionContent: '求解一元二次方程 x² + 5x + 6 = 0',
      errorCount: 15,
      errorRate: 12.5,
      commonErrors: ['计算错误', '公式应用错误'],
      knowledgePoints: ['函数与方程', '代数运算']
    },
    {
      questionId: '2',
      questionContent: '分析《静夜思》的意境和表现手法',
      errorCount: 18,
      errorRate: 21.2,
      commonErrors: ['理解偏差', '表达不准确'],
      knowledgePoints: ['古诗词鉴赏', '文学分析']
    },
    {
      questionId: '3',
      questionContent: '将句子改为被动语态：They built this house last year.',
      errorCount: 12,
      errorRate: 12.6,
      commonErrors: ['时态混用', '语态错误'],
      knowledgePoints: ['时态语态', '语法结构']
    },
    {
      questionId: '4',
      questionContent: '计算物体在斜面上的加速度',
      errorCount: 20,
      errorRate: 26.7,
      commonErrors: ['公式错误', '单位换算错误'],
      knowledgePoints: ['力学基础', '运动学']
    },
    {
      questionId: '5',
      questionContent: '写出氢氧化钠与盐酸反应的化学方程式',
      errorCount: 14,
      errorRate: 23.3,
      commonErrors: ['化学式错误', '配平错误'],
      knowledgePoints: ['化学反应', '化学方程式']
    }
  ],
  trends: [
    { date: '2025-07-24', value: 76.2, label: '平均分' },
    { date: '2025-07-25', value: 78.5, label: '平均分' },
    { date: '2025-07-26', value: 79.1, label: '平均分' },
    { date: '2025-07-27', value: 77.8, label: '平均分' },
    { date: '2025-07-28', value: 80.2, label: '平均分' },
    { date: '2025-07-29', value: 78.9, label: '平均分' },
    { date: '2025-07-30', value: 79.5, label: '平均分' }
  ]
}