/**
 * 通用类型定义
 */

// API响应基础接口
export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
  success: boolean
  timestamp: string
}

// 分页参数
export interface PaginationParams {
  page: number
  pageSize: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

// 分页响应
export interface PaginationResponse<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

// 文件信息
export interface FileInfo {
  id: string
  name: string
  size: number
  type: string
  url: string
  uploadedAt: Date
  checksum?: string
}

// 上传进度信息
export interface UploadProgress {
  fileId: string
  fileName: string
  progress: number
  status: 'pending' | 'uploading' | 'completed' | 'failed'
  speed?: number
  remainingTime?: number
  errorMessage?: string
}

// 进度信息（兼容性别名）
export interface ProgressInfo {
  current: number
  total: number
  percentage: number
  status: 'pending' | 'uploading' | 'completed' | 'failed'
}

// 错误信息
export interface AppError {
  code: string
  message: string
  details?: any
  timestamp: Date
  stack?: string
}

// 错误代码枚举
export enum ErrorCode {
  NETWORK_ERROR = 'NETWORK_ERROR',
  UPLOAD_FAILED = 'UPLOAD_FAILED',
  GRADING_FAILED = 'GRADING_FAILED',
  EXPORT_FAILED = 'EXPORT_FAILED',
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  PERMISSION_DENIED = 'PERMISSION_DENIED',
  NOT_FOUND = 'NOT_FOUND',
  SERVER_ERROR = 'SERVER_ERROR'
}

// 操作状态
export interface OperationStatus {
  isLoading: boolean
  error: AppError | null
  lastUpdated?: Date
}

// 选项接口
export interface SelectOption {
  label: string
  value: string | number
  disabled?: boolean
  children?: SelectOption[]
}

// 表单验证规则
export interface ValidationRule {
  required?: boolean
  min?: number
  max?: number
  pattern?: RegExp
  validator?: (value: any) => boolean | string
  message?: string
}

// 用户信息
export interface UserInfo {
  id: string
  username: string
  name: string
  email: string
  avatar?: string
  role: 'teacher' | 'admin'
  permissions: string[]
  createdAt: Date
  lastLoginAt?: Date
}