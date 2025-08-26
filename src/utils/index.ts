/**
 * 工具函数统一导出
 */

// HTTP请求工具
export * from './http'

// 文件处理工具
export * from './file'

// 日期处理工具
export * from './date'

// 数据验证工具
export * from './validation'

// 通用工具函数
export * from './common'

// 性能优化工具（排除重复的函数）
export {
  getMemoryUsage,
  getNetworkInfo,
  getPageMetrics,
  dynamicImport,
  VirtualScroller,
  MemoryLeakDetector,
  PerformanceBudget,
  PerformanceMonitor,
  SimpleCache,
  RequestBatcher
} from './performance'

// 错误处理工具
export * from './errorHandler'