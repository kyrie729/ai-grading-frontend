/**
 * 文件相关常量定义
 */

// 文件大小限制
export const FILE_SIZE = {
  MAX_SIZE: Number(import.meta.env.VITE_UPLOAD_MAX_SIZE) || 50 * 1024 * 1024, // 50MB
  MAX_IMAGE_SIZE: 10 * 1024 * 1024, // 10MB
  MAX_DOCUMENT_SIZE: 50 * 1024 * 1024, // 50MB
  CHUNK_SIZE: 2 * 1024 * 1024 // 2MB 分片大小
} as const

// 支持的文件类型
export const FILE_TYPES = {
  IMAGES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  DOCUMENTS: [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ],
  get ALL() {
    return [...this.IMAGES, ...this.DOCUMENTS]
  }
} as const

// 文件扩展名
export const FILE_EXTENSIONS = {
  IMAGES: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
  DOCUMENTS: ['pdf', 'doc', 'docx'],
  get ALL() {
    return [...this.IMAGES, ...this.DOCUMENTS]
  }
} as const

// 文件类型映射
export const MIME_TYPE_MAP = {
  'jpg': 'image/jpeg',
  'jpeg': 'image/jpeg',
  'png': 'image/png',
  'gif': 'image/gif',
  'webp': 'image/webp',
  'pdf': 'application/pdf',
  'doc': 'application/msword',
  'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
} as const

// 文件图标映射
export const FILE_ICON_MAP = {
  'image/jpeg': 'picture',
  'image/png': 'picture',
  'image/gif': 'picture',
  'image/webp': 'picture',
  'application/pdf': 'document',
  'application/msword': 'document',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'document'
} as const

// 上传状态
export const UPLOAD_STATUS = {
  PENDING: 'pending',
  UPLOADING: 'uploading',
  SUCCESS: 'success',
  ERROR: 'error',
  CANCELLED: 'cancelled'
} as const

// 文件处理配置
export const FILE_CONFIG = {
  // 图片压缩配置
  IMAGE_COMPRESS: {
    MAX_WIDTH: 1920,
    MAX_HEIGHT: 1080,
    QUALITY: 0.8
  },
  
  // 预览配置
  PREVIEW: {
    MAX_PREVIEW_SIZE: 5 * 1024 * 1024, // 5MB
    THUMBNAIL_SIZE: 200
  },
  
  // 批量上传配置
  BATCH_UPLOAD: {
    MAX_FILES: 100,
    CONCURRENT_UPLOADS: 3
  }
} as const