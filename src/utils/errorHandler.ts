/**
 * 全局错误处理机制
 */

import { ElMessage, ElNotification } from 'element-plus'
import type { AppError, ErrorCode } from '@/types'

// 错误类型映射
const ERROR_MESSAGES: Record<string, string> = {
  // 网络错误
  NETWORK_ERROR: '网络连接失败，请检查网络设置',
  TIMEOUT_ERROR: '请求超时，请稍后重试',
  
  // 上传错误
  UPLOAD_FAILED: '文件上传失败',
  UPLOAD_SIZE_EXCEEDED: '文件大小超出限制',
  UPLOAD_TYPE_NOT_SUPPORTED: '不支持的文件类型',
  
  // 批改错误
  GRADING_FAILED: 'AI批改失败，请稍后重试',
  GRADING_TIMEOUT: '批改超时，请稍后重试',
  
  // 导出错误
  EXPORT_FAILED: '报告导出失败',
  EXPORT_TIMEOUT: '导出超时，请稍后重试',
  
  // 验证错误
  VALIDATION_ERROR: '数据验证失败',
  REQUIRED_FIELD_MISSING: '必填字段不能为空',
  INVALID_FORMAT: '数据格式不正确',
  
  // 权限错误
  PERMISSION_DENIED: '权限不足，请联系管理员',
  UNAUTHORIZED: '未授权访问，请重新登录',
  
  // 服务器错误
  SERVER_ERROR: '服务器内部错误，请稍后重试',
  SERVICE_UNAVAILABLE: '服务暂时不可用，请稍后重试',
  
  // 业务错误
  BUSINESS_ERROR: '业务处理失败',
  DATA_NOT_FOUND: '数据不存在',
  OPERATION_NOT_ALLOWED: '操作不被允许',
  
  // 默认错误
  UNKNOWN_ERROR: '未知错误，请稍后重试'
}

// 错误级别
export enum ErrorLevel {
  INFO = 'info',
  WARNING = 'warning',
  ERROR = 'error',
  CRITICAL = 'critical'
}

// 错误处理选项
export interface ErrorHandlerOptions {
  // 是否显示错误消息
  showMessage?: boolean
  // 是否显示通知
  showNotification?: boolean
  // 是否记录错误日志
  logError?: boolean
  // 是否上报错误
  reportError?: boolean
  // 错误级别
  level?: ErrorLevel
  // 自定义错误消息
  customMessage?: string
  // 错误处理回调
  onError?: (error: AppError) => void
}

// 错误统计
interface ErrorStats {
  count: number
  lastOccurred: Date
  frequency: number
}

class ErrorHandler {
  private errorStats = new Map<string, ErrorStats>()
  private errorQueue: AppError[] = []
  private maxQueueSize = 100
  private reportInterval = 30000 // 30秒上报一次

  constructor() {
    this.initGlobalErrorHandlers()
    this.startErrorReporting()
  }

  /**
   * 初始化全局错误处理器
   */
  private initGlobalErrorHandlers(): void {
    // 处理未捕获的JavaScript错误
    window.addEventListener('error', (event) => {
      const error = this.createAppError(
        'JAVASCRIPT_ERROR',
        event.message,
        {
          filename: event.filename,
          lineno: event.lineno,
          colno: event.colno,
          stack: event.error?.stack
        }
      )
      this.handleError(error, { level: ErrorLevel.ERROR })
    })

    // 处理未捕获的Promise拒绝
    window.addEventListener('unhandledrejection', (event) => {
      const error = this.createAppError(
        'UNHANDLED_PROMISE_REJECTION',
        event.reason?.message || '未处理的Promise拒绝',
        event.reason
      )
      this.handleError(error, { level: ErrorLevel.ERROR })
    })

    // 处理资源加载错误
    window.addEventListener('error', (event) => {
      if (event.target !== window) {
        const target = event.target as HTMLElement
        const error = this.createAppError(
          'RESOURCE_LOAD_ERROR',
          `资源加载失败: ${target.tagName}`,
          {
            src: (target as any).src || (target as any).href,
            tagName: target.tagName
          }
        )
        this.handleError(error, { level: ErrorLevel.WARNING })
      }
    }, true)
  }

  /**
   * 创建应用错误对象
   */
  private createAppError(
    code: string,
    message: string,
    details?: any
  ): AppError {
    return {
      code: code as ErrorCode,
      message,
      details,
      timestamp: new Date(),
      stack: new Error().stack
    }
  }

  /**
   * 处理错误
   */
  handleError(error: AppError | Error, options: ErrorHandlerOptions = {}): void {
    const {
      showMessage = true,
      showNotification = false,
      logError = true,
      reportError = true,
      level = ErrorLevel.ERROR,
      customMessage,
      onError
    } = options

    // 转换为AppError
    const appError = this.normalizeError(error)

    // 更新错误统计
    this.updateErrorStats(appError)

    // 记录错误日志
    if (logError) {
      this.logError(appError, level)
    }

    // 显示错误消息
    if (showMessage) {
      this.showErrorMessage(appError, customMessage)
    }

    // 显示错误通知
    if (showNotification) {
      this.showErrorNotification(appError, customMessage)
    }

    // 上报错误
    if (reportError) {
      this.queueErrorForReporting(appError)
    }

    // 执行自定义错误处理
    if (onError) {
      try {
        onError(appError)
      } catch (callbackError) {
        console.error('错误处理回调执行失败:', callbackError)
      }
    }
  }

  /**
   * 标准化错误对象
   */
  private normalizeError(error: AppError | Error): AppError {
    if ('code' in error && 'timestamp' in error) {
      return error as AppError
    }

    return this.createAppError(
      'UNKNOWN_ERROR',
      error.message || '未知错误',
      {
        name: error.name,
        stack: error.stack
      }
    )
  }

  /**
   * 更新错误统计
   */
  private updateErrorStats(error: AppError): void {
    const key = error.code
    const stats = this.errorStats.get(key) || {
      count: 0,
      lastOccurred: new Date(),
      frequency: 0
    }

    stats.count++
    stats.lastOccurred = new Date()
    stats.frequency = this.calculateFrequency(stats)

    this.errorStats.set(key, stats)
  }

  /**
   * 计算错误频率
   */
  private calculateFrequency(stats: ErrorStats): number {
    const now = Date.now()
    const lastOccurred = stats.lastOccurred.getTime()
    const timeDiff = now - lastOccurred
    
    // 计算每小时的错误频率
    return stats.count / (timeDiff / (1000 * 60 * 60))
  }

  /**
   * 记录错误日志
   */
  private logError(error: AppError, level: ErrorLevel): void {
    const logData = {
      timestamp: error.timestamp.toISOString(),
      level,
      code: error.code,
      message: error.message,
      details: error.details,
      stack: error.stack,
      userAgent: navigator.userAgent,
      url: window.location.href
    }

    switch (level) {
      case ErrorLevel.INFO:
        console.info('错误信息:', logData)
        break
      case ErrorLevel.WARNING:
        console.warn('错误警告:', logData)
        break
      case ErrorLevel.ERROR:
        console.error('错误:', logData)
        break
      case ErrorLevel.CRITICAL:
        console.error('严重错误:', logData)
        break
    }
  }

  /**
   * 显示错误消息
   */
  private showErrorMessage(error: AppError, customMessage?: string): void {
    const message = customMessage || ERROR_MESSAGES[error.code] || error.message

    // 根据错误类型选择不同的消息类型
    if (error.code.includes('WARNING') || error.code.includes('VALIDATION')) {
      ElMessage.warning(message)
    } else {
      ElMessage.error(message)
    }
  }

  /**
   * 显示错误通知
   */
  private showErrorNotification(error: AppError, customMessage?: string): void {
    const message = customMessage || ERROR_MESSAGES[error.code] || error.message

    ElNotification({
      title: '错误提示',
      message,
      type: 'error',
      duration: 5000,
      showClose: true
    })
  }

  /**
   * 将错误加入上报队列
   */
  private queueErrorForReporting(error: AppError): void {
    this.errorQueue.push(error)

    // 限制队列大小
    if (this.errorQueue.length > this.maxQueueSize) {
      this.errorQueue.shift()
    }
  }

  /**
   * 开始错误上报
   */
  private startErrorReporting(): void {
    setInterval(() => {
      if (this.errorQueue.length > 0) {
        this.reportErrors([...this.errorQueue])
        this.errorQueue.length = 0
      }
    }, this.reportInterval)
  }

  /**
   * 上报错误到服务器
   */
  private async reportErrors(errors: AppError[]): Promise<void> {
    try {
      // 这里应该调用实际的错误上报API
      const reportData = {
        errors: errors.map(error => ({
          code: error.code,
          message: error.message,
          timestamp: error.timestamp.toISOString(),
          details: error.details,
          stack: error.stack,
          userAgent: navigator.userAgent,
          url: window.location.href
        })),
        sessionId: this.getSessionId(),
        userId: this.getUserId()
      }

      // 发送到错误收集服务
      if (import.meta.env.PROD) {
        await fetch('/api/errors/report', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(reportData)
        })
      } else {
        // 开发环境下只记录到控制台
        console.log('错误报告 (开发环境):', reportData)
      }
    } catch (error) {
      console.error('错误上报失败:', error)
    }
  }

  /**
   * 获取会话ID
   */
  private getSessionId(): string {
    return sessionStorage.getItem('sessionId') || 'unknown'
  }

  /**
   * 获取用户ID
   */
  private getUserId(): string {
    return localStorage.getItem('userId') || 'anonymous'
  }

  /**
   * 获取错误统计
   */
  getErrorStats(): Map<string, ErrorStats> {
    return new Map(this.errorStats)
  }

  /**
   * 清除错误统计
   */
  clearErrorStats(): void {
    this.errorStats.clear()
  }

  /**
   * 检查错误频率是否过高
   */
  isErrorFrequencyHigh(errorCode: string, threshold: number = 10): boolean {
    const stats = this.errorStats.get(errorCode)
    return stats ? stats.frequency > threshold : false
  }

  /**
   * 创建错误边界处理器
   */
  createErrorBoundary(fallbackComponent?: any) {
    return {
      errorCaptured: (error: Error, instance: any, info: string) => {
        const appError = this.createAppError(
          'VUE_ERROR_BOUNDARY',
          error.message,
          {
            componentName: instance?.$options.name || 'Unknown',
            errorInfo: info,
            stack: error.stack
          }
        )

        this.handleError(appError, {
          level: ErrorLevel.ERROR,
          showNotification: true
        })

        // 返回false阻止错误继续传播
        return false
      }
    }
  }
}

// 创建全局错误处理器实例
export const errorHandler = new ErrorHandler()

// 便捷方法
export const handleError = (error: AppError | Error, options?: ErrorHandlerOptions) => {
  errorHandler.handleError(error, options)
}

export const createAppError = (code: string, message: string, details?: any): AppError => {
  return {
    code: code as ErrorCode,
    message,
    details,
    timestamp: new Date()
  }
}

// 错误处理装饰器
export function withErrorHandling<T extends (...args: any[]) => any>(
  fn: T,
  options?: ErrorHandlerOptions
): T {
  return ((...args: Parameters<T>) => {
    try {
      const result = fn(...args)
      
      // 如果返回Promise，处理异步错误
      if (result instanceof Promise) {
        return result.catch((error) => {
          handleError(error, options)
          throw error
        })
      }
      
      return result
    } catch (error) {
      handleError(error as Error, options)
      throw error
    }
  }) as T
}

// 异步错误处理装饰器
export function withAsyncErrorHandling<T extends (...args: any[]) => Promise<any>>(
  fn: T,
  options?: ErrorHandlerOptions
): T {
  return (async (...args: Parameters<T>) => {
    try {
      return await fn(...args)
    } catch (error) {
      handleError(error as Error, options)
      throw error
    }
  }) as T
}

