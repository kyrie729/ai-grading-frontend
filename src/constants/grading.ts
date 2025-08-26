/**
 * 批改相关常量定义
 */

// 作业类型
export const ASSIGNMENT_TYPES = {
  HOMEWORK: 'homework',
  TEST: 'test',
  EXAM: 'exam',
  ESSAY: 'essay'
} as const

// 作业类型标签
export const ASSIGNMENT_TYPE_LABELS = {
  [ASSIGNMENT_TYPES.HOMEWORK]: '日常作业',
  [ASSIGNMENT_TYPES.TEST]: '单元测试',
  [ASSIGNMENT_TYPES.EXAM]: '期中期末',
  [ASSIGNMENT_TYPES.ESSAY]: '作文写作'
} as const

// 作业状态
export const ASSIGNMENT_STATUS = {
  UPLOADING: 'uploading',
  UPLOADED: 'uploaded',
  GRADING: 'grading',
  COMPLETED: 'completed',
  FAILED: 'failed'
} as const

// 作业状态标签
export const ASSIGNMENT_STATUS_LABELS = {
  [ASSIGNMENT_STATUS.UPLOADING]: '上传中',
  [ASSIGNMENT_STATUS.UPLOADED]: '已上传',
  [ASSIGNMENT_STATUS.GRADING]: '批改中',
  [ASSIGNMENT_STATUS.COMPLETED]: '已完成',
  [ASSIGNMENT_STATUS.FAILED]: '批改失败'
} as const

// 批改状态颜色
export const ASSIGNMENT_STATUS_COLORS = {
  [ASSIGNMENT_STATUS.UPLOADING]: '#409eff',
  [ASSIGNMENT_STATUS.UPLOADED]: '#909399',
  [ASSIGNMENT_STATUS.GRADING]: '#e6a23c',
  [ASSIGNMENT_STATUS.COMPLETED]: '#67c23a',
  [ASSIGNMENT_STATUS.FAILED]: '#f56c6c'
} as const

// 批注类型
export const ANNOTATION_TYPES = {
  CORRECT: 'correct',
  INCORRECT: 'incorrect',
  COMMENT: 'comment',
  HIGHLIGHT: 'highlight'
} as const

// 批注类型标签
export const ANNOTATION_TYPE_LABELS = {
  [ANNOTATION_TYPES.CORRECT]: '正确',
  [ANNOTATION_TYPES.INCORRECT]: '错误',
  [ANNOTATION_TYPES.COMMENT]: '评论',
  [ANNOTATION_TYPES.HIGHLIGHT]: '高亮'
} as const

// 批注颜色
export const ANNOTATION_COLORS = {
  [ANNOTATION_TYPES.CORRECT]: '#67c23a',
  [ANNOTATION_TYPES.INCORRECT]: '#f56c6c',
  [ANNOTATION_TYPES.COMMENT]: '#409eff',
  [ANNOTATION_TYPES.HIGHLIGHT]: '#e6a23c'
} as const

// 批改者类型
export const GRADER_TYPES = {
  AI: 'ai',
  TEACHER: 'teacher'
} as const

// 批改者类型标签
export const GRADER_TYPE_LABELS = {
  [GRADER_TYPES.AI]: 'AI批改',
  [GRADER_TYPES.TEACHER]: '教师批改'
} as const

// 分数等级
export const SCORE_GRADES = {
  EXCELLENT: { min: 90, max: 100, label: '优秀', color: '#67c23a' },
  GOOD: { min: 80, max: 89, label: '良好', color: '#409eff' },
  AVERAGE: { min: 70, max: 79, label: '中等', color: '#e6a23c' },
  POOR: { min: 60, max: 69, label: '及格', color: '#f56c6c' },
  FAIL: { min: 0, max: 59, label: '不及格', color: '#909399' }
} as const

// 批改配置
export const GRADING_CONFIG = {
  // 默认满分
  DEFAULT_MAX_SCORE: 100,
  
  // 批改超时时间（毫秒）
  GRADING_TIMEOUT: 5 * 60 * 1000, // 5分钟
  
  // 进度更新间隔（毫秒）
  PROGRESS_UPDATE_INTERVAL: 2000, // 2秒
  
  // 批改重试次数
  MAX_RETRY_COUNT: 3,
  
  // 批改标准权重
  CRITERIA_WEIGHTS: {
    CONTENT: 0.4,      // 内容 40%
    ACCURACY: 0.3,     // 准确性 30%
    EXPRESSION: 0.2,   // 表达 20%
    STRUCTURE: 0.1     // 结构 10%
  }
} as const

// 知识点分类
export const KNOWLEDGE_CATEGORIES = {
  MATH: 'math',
  CHINESE: 'chinese',
  ENGLISH: 'english',
  SCIENCE: 'science',
  HISTORY: 'history',
  GEOGRAPHY: 'geography'
} as const

// 知识点分类标签
export const KNOWLEDGE_CATEGORY_LABELS = {
  [KNOWLEDGE_CATEGORIES.MATH]: '数学',
  [KNOWLEDGE_CATEGORIES.CHINESE]: '语文',
  [KNOWLEDGE_CATEGORIES.ENGLISH]: '英语',
  [KNOWLEDGE_CATEGORIES.SCIENCE]: '科学',
  [KNOWLEDGE_CATEGORIES.HISTORY]: '历史',
  [KNOWLEDGE_CATEGORIES.GEOGRAPHY]: '地理'
} as const