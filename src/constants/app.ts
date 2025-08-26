/**
 * 应用常量定义
 */

// 应用信息
export const APP_INFO = {
  NAME: 'AI批阅系统',
  VERSION: '1.0.0',
  DESCRIPTION: '智能作业批改平台',
  AUTHOR: 'AI Grading Team'
} as const

// 路由路径常量
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  UPLOAD: '/upload',
  GRADING: '/grading',
  REPORT: '/report',
  ANALYTICS: '/analytics',
  SUGGESTIONS: '/suggestions',
  SETTINGS: '/settings'
} as const

// 页面标题
export const PAGE_TITLES = {
  [ROUTES.HOME]: '首页',
  [ROUTES.LOGIN]: '登录',
  [ROUTES.UPLOAD]: '批量上传',
  [ROUTES.GRADING]: 'AI批改',
  [ROUTES.REPORT]: '报告导出',
  [ROUTES.ANALYTICS]: '数据分析',
  [ROUTES.SUGGESTIONS]: '智能建议',
  [ROUTES.SETTINGS]: '系统设置'
} as const

// 本地存储键名
export const STORAGE_KEYS = {
  TOKEN: 'ai_grading_token',
  USER_INFO: 'ai_grading_user_info',
  THEME: 'ai_grading_theme',
  LANGUAGE: 'ai_grading_language',
  SETTINGS: 'ai_grading_settings'
} as const

// 主题配置
export const THEMES = {
  LIGHT: 'light',
  DARK: 'dark',
  AUTO: 'auto'
} as const

// 语言配置
export const LANGUAGES = {
  ZH_CN: 'zh-cn',
  EN_US: 'en-us'
} as const

// 默认配置
export const DEFAULT_CONFIG = {
  THEME: THEMES.LIGHT,
  LANGUAGE: LANGUAGES.ZH_CN,
  PAGE_SIZE: 20,
  TIMEOUT: 30000
} as const