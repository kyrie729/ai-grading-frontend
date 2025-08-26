/**
 * UI相关常量定义
 */

// 断点配置
export const BREAKPOINTS = {
  XS: 480,
  SM: 768,
  MD: 992,
  LG: 1200,
  XL: 1920
} as const

// 组件尺寸
export const COMPONENT_SIZES = {
  LARGE: 'large',
  DEFAULT: 'default',
  SMALL: 'small'
} as const

// 颜色配置
export const COLORS = {
  PRIMARY: '#409eff',
  SUCCESS: '#67c23a',
  WARNING: '#e6a23c',
  DANGER: '#f56c6c',
  INFO: '#909399',
  
  // 文本颜色
  TEXT_PRIMARY: '#303133',
  TEXT_REGULAR: '#606266',
  TEXT_SECONDARY: '#909399',
  TEXT_PLACEHOLDER: '#c0c4cc',
  
  // 边框颜色
  BORDER_BASE: '#dcdfe6',
  BORDER_LIGHT: '#e4e7ed',
  BORDER_LIGHTER: '#ebeef5',
  BORDER_EXTRA_LIGHT: '#f2f6fc',
  
  // 背景颜色
  BG_WHITE: '#ffffff',
  BG_PAGE: '#f2f3f5',
  BG_BASE: '#f5f7fa'
} as const

// 动画配置
export const ANIMATIONS = {
  DURATION: {
    FAST: 200,
    NORMAL: 300,
    SLOW: 500
  },
  
  EASING: {
    EASE_IN_OUT: 'cubic-bezier(0.4, 0, 0.2, 1)',
    EASE_OUT: 'cubic-bezier(0, 0, 0.2, 1)',
    EASE_IN: 'cubic-bezier(0.4, 0, 1, 1)'
  }
} as const

// 层级配置
export const Z_INDEX = {
  DROPDOWN: 1000,
  STICKY: 1010,
  FIXED: 1020,
  MODAL_BACKDROP: 1040,
  MODAL: 1050,
  POPOVER: 1060,
  TOOLTIP: 1070,
  NOTIFICATION: 2000
} as const

// 间距配置
export const SPACING = {
  XS: 4,
  SM: 8,
  MD: 16,
  LG: 24,
  XL: 32,
  XXL: 48
} as const

// 圆角配置
export const BORDER_RADIUS = {
  SMALL: 2,
  BASE: 4,
  LARGE: 6,
  ROUND: 20,
  CIRCLE: '50%'
} as const

// 阴影配置
export const SHADOWS = {
  BASE: '0 2px 4px rgba(0, 0, 0, 0.12), 0 0 6px rgba(0, 0, 0, 0.04)',
  LIGHT: '0 2px 12px 0 rgba(0, 0, 0, 0.1)',
  DARK: '0 4px 12px rgba(0, 0, 0, 0.15)'
} as const

// 字体配置
export const FONTS = {
  SIZE: {
    EXTRA_SMALL: 12,
    SMALL: 13,
    BASE: 14,
    MEDIUM: 16,
    LARGE: 18,
    EXTRA_LARGE: 20
  },
  
  WEIGHT: {
    NORMAL: 400,
    MEDIUM: 500,
    BOLD: 700
  },
  
  FAMILY: {
    BASE: '"Helvetica Neue", Helvetica, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "微软雅黑", Arial, sans-serif',
    MONO: 'Consolas, "Liberation Mono", Menlo, Courier, monospace'
  }
} as const

// 图标尺寸
export const ICON_SIZES = {
  SMALL: 16,
  MEDIUM: 20,
  LARGE: 24,
  EXTRA_LARGE: 32
} as const

// 表格配置
export const TABLE_CONFIG = {
  DEFAULT_PAGE_SIZE: 20,
  PAGE_SIZE_OPTIONS: [10, 20, 50, 100],
  ROW_HEIGHT: 48,
  HEADER_HEIGHT: 56
} as const

// 表单配置
export const FORM_CONFIG = {
  LABEL_WIDTH: 120,
  INPUT_HEIGHT: 40,
  TEXTAREA_ROWS: 4
} as const

// 加载状态文本
export const LOADING_TEXTS = {
  DEFAULT: '加载中...',
  UPLOADING: '上传中...',
  PROCESSING: '处理中...',
  GENERATING: '生成中...',
  ANALYZING: '分析中...'
} as const

// 空状态文本
export const EMPTY_TEXTS = {
  NO_DATA: '暂无数据',
  NO_RESULTS: '暂无搜索结果',
  NO_FILES: '暂无文件',
  NO_ASSIGNMENTS: '暂无作业',
  NO_STUDENTS: '暂无学生'
} as const