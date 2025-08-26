/**
 * API接口常量定义
 */

// API基础配置
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL || '/api',
  TIMEOUT: 30000,
  RETRY_COUNT: 3,
  RETRY_DELAY: 1000
} as const

// API端点
export const API_ENDPOINTS = {
  // 认证相关
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    PROFILE: '/auth/profile'
  },
  
  // 用户管理
  USERS: {
    LIST: '/users',
    CREATE: '/users',
    UPDATE: (id: string) => `/users/${id}`,
    DELETE: (id: string) => `/users/${id}`,
    DETAIL: (id: string) => `/users/${id}`
  },
  
  // 学生管理
  STUDENTS: {
    LIST: '/students',
    CREATE: '/students',
    UPDATE: (id: string) => `/students/${id}`,
    DELETE: (id: string) => `/students/${id}`,
    DETAIL: (id: string) => `/students/${id}`,
    BY_CLASS: (classId: string) => `/students/class/${classId}`
  },
  
  // 班级管理
  CLASSES: {
    LIST: '/classes',
    CREATE: '/classes',
    UPDATE: (id: string) => `/classes/${id}`,
    DELETE: (id: string) => `/classes/${id}`,
    DETAIL: (id: string) => `/classes/${id}`
  },
  
  // 作业管理
  ASSIGNMENTS: {
    LIST: '/assignments',
    CREATE: '/assignments',
    UPDATE: (id: string) => `/assignments/${id}`,
    DELETE: (id: string) => `/assignments/${id}`,
    DETAIL: (id: string) => `/assignments/${id}`,
    UPLOAD_FILES: (id: string) => `/assignments/${id}/files`,
    UPLOAD_STANDARD: (id: string) => `/assignments/${id}/standard`
  },
  
  // 文件上传
  UPLOAD: {
    SINGLE: '/upload/single',
    MULTIPLE: '/upload/multiple',
    CHUNK: '/upload/chunk',
    MERGE: '/upload/merge'
  },
  
  // 批改相关
  GRADING: {
    START: (assignmentId: string) => `/grading/${assignmentId}/start`,
    RESULTS: (assignmentId: string) => `/grading/${assignmentId}/results`,
    RESULT_DETAIL: (resultId: string) => `/grading/results/${resultId}`,
    UPDATE_RESULT: (resultId: string) => `/grading/results/${resultId}`,
    PROGRESS: (assignmentId: string) => `/grading/${assignmentId}/progress`,
    STANDARDS: '/grading/standards'
  },
  
  // 报告相关
  REPORTS: {
    GENERATE: '/reports/generate',
    LIST: '/reports',
    DETAIL: (id: string) => `/reports/${id}`,
    DOWNLOAD: (id: string) => `/reports/${id}/download`,
    PREVIEW: (id: string) => `/reports/${id}/preview`,
    DELETE: (id: string) => `/reports/${id}`
  },
  
  // 数据分析
  ANALYTICS: {
    OVERVIEW: '/analytics/overview',
    SCORE_DISTRIBUTION: '/analytics/score-distribution',
    KNOWLEDGE_POINTS: '/analytics/knowledge-points',
    ERROR_ANALYSIS: '/analytics/error-analysis',
    TRENDS: '/analytics/trends',
    COMPARISON: '/analytics/comparison',
    EXPORT: '/analytics/export'
  },
  
  // 智能建议
  SUGGESTIONS: {
    LEARNING: (assignmentId: string) => `/suggestions/${assignmentId}/learning`,
    TEACHING: (assignmentId: string) => `/suggestions/${assignmentId}/teaching`,
    PERSONALIZED: (studentId: string) => `/suggestions/student/${studentId}`,
    PARENT_REPORT: (studentId: string) => `/suggestions/parent/${studentId}`
  }
} as const

// HTTP状态码
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503
} as const

// 业务状态码
export const BUSINESS_CODE = {
  SUCCESS: 0,
  PARAM_ERROR: 1001,
  AUTH_ERROR: 1002,
  PERMISSION_ERROR: 1003,
  RESOURCE_NOT_FOUND: 1004,
  BUSINESS_ERROR: 2001,
  SYSTEM_ERROR: 5001
} as const