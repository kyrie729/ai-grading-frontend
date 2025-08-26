export const UPLOAD_CONFIG = {
  MAX_SIZE: Number(import.meta.env.VITE_UPLOAD_MAX_SIZE) || 50 * 1024 * 1024, // 50MB
  SUPPORTED_FORMATS: (import.meta.env.VITE_SUPPORTED_FORMATS || 'jpg,jpeg,png,pdf,doc,docx').split(
    ',',
  ),
  CHUNK_SIZE: 1024 * 1024, // 1MB
}

// 作业类型
export const ASSIGNMENT_TYPES = {
  HOMEWORK: 'homework',
  TEST: 'test',
  EXAM: 'exam',
  ESSAY: 'essay',
} as const

// 批改状态
export const GRADING_STATUS = {
  UPLOADING: 'uploading',
  UPLOADED: 'uploaded',
  GRADING: 'grading',
  COMPLETED: 'completed',
} as const

// 批注类型
export const ANNOTATION_TYPES = {
  CORRECT: 'correct',
  INCORRECT: 'incorrect',
  COMMENT: 'comment',
} as const

// 路由路径
export const ROUTES = {
  HOME: '/',
  UPLOAD: '/upload',
  SCAN: '/scan',
  GRADING: '/grading',
  REPORT: '/report',
  ANALYTICS: '/analytics',
  SUGGESTIONS: '/suggestions',
  ASSIGNMENT: '/assignment',

} as const