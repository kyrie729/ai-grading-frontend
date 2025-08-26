/**
 * 错误处理组合式函数
 */

import { ref, onErrorCaptured } from 'vue'
import { errorHandler, createAppError, ErrorLevel, type ErrorHandlerOptions } from '@/utils/errorHandler'
import type { AppError } from '@/types'

export function useErrorHandler(options: ErrorHandlerOptions = {}) {
  const error = ref<AppError | null>(null)
  const hasError = ref(false)
  const isRetrying = ref(false)

  /**
   * 处理错误
   */
  const handleError = (err: Error | AppError, customOptions?: ErrorHandlerOptions) => {
    const appError = 'code' in err ? err : createAppError('COMPONENT_ERROR', err.message, err)
    
    error.value = appError
    hasError.value = true
    
    errorHandler.handleError(appError, { ...options, ...customOptions })
  }

  /**
   * 清除错误
   */
  const clearError = () => {
    error.value = null
    hasError.value = false
    isRetrying.value = false
  }

  /**
   * 重试操作
   */
  const retry = async (retryFn?: () => Promise<void> | void) => {
    if (isRetrying.value) return

    isRetrying.value = true
    clearError()

    try {
      if (retryFn) {
        await retryFn()
      }
    } catch (err) {
      handleError(err as Error)
    } finally {
      isRetrying.value = false
    }
  }

  /**
   * 安全执行函数
   */
  const safeExecute = async <T>(
    fn: () => Promise<T> | T,
    fallback?: T,
    customOptions?: ErrorHandlerOptions
  ): Promise<T | undefined> => {
    try {
      return await fn()
    } catch (err) {
      handleError(err as Error, customOptions)
      return fallback
    }
  }

  /**
   * 捕获组件错误
   */
  onErrorCaptured((err: Error, instance, info) => {
    const appError = createAppError(
      'VUE_COMPONENT_ERROR',
      err.message,
      {
        componentName: instance?.$?.type?.name || 'Unknown',
        errorInfo: info,
        stack: err.stack
      }
    )
    
    handleError(appError)
    
    // 返回false阻止错误继续传播
    return false
  })

  return {
    error,
    hasError,
    isRetrying,
    handleError,
    clearError,
    retry,
    safeExecute
  }
}

/**
 * 异步操作错误处理
 */
export function useAsyncError() {
  const loading = ref(false)
  const error = ref<AppError | null>(null)

  /**
   * 执行异步操作
   */
  const execute = async <T>(
    asyncFn: () => Promise<T>,
    options: ErrorHandlerOptions = {}
  ): Promise<T | null> => {
    loading.value = true
    error.value = null

    try {
      const result = await asyncFn()
      return result
    } catch (err) {
      const appError = createAppError('ASYNC_ERROR', (err as Error).message, err)
      error.value = appError
      
      errorHandler.handleError(appError, options)
      return null
    } finally {
      loading.value = false
    }
  }

  /**
   * 重试异步操作
   */
  const retry = async <T>(
    asyncFn: () => Promise<T>,
    maxRetries: number = 3,
    delay: number = 1000
  ): Promise<T | null> => {
    let lastError: Error

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await execute(asyncFn, { showMessage: attempt === maxRetries })
      } catch (err) {
        lastError = err as Error
        
        if (attempt < maxRetries) {
          await new Promise(resolve => setTimeout(resolve, delay * attempt))
        }
      }
    }

    return null
  }

  return {
    loading,
    error,
    execute,
    retry
  }
}

/**
 * 表单验证错误处理
 */
export function useFormError() {
  const errors = ref<Record<string, string>>({})
  const hasErrors = ref(false)

  /**
   * 设置字段错误
   */
  const setFieldError = (field: string, message: string) => {
    errors.value[field] = message
    hasErrors.value = Object.keys(errors.value).length > 0
  }

  /**
   * 清除字段错误
   */
  const clearFieldError = (field: string) => {
    delete errors.value[field]
    hasErrors.value = Object.keys(errors.value).length > 0
  }

  /**
   * 清除所有错误
   */
  const clearAllErrors = () => {
    errors.value = {}
    hasErrors.value = false
  }

  /**
   * 获取字段错误
   */
  const getFieldError = (field: string): string | undefined => {
    return errors.value[field]
  }

  /**
   * 验证表单
   */
  const validateForm = (
    data: Record<string, any>,
    rules: Record<string, (value: any) => string | null>
  ): boolean => {
    clearAllErrors()

    for (const [field, rule] of Object.entries(rules)) {
      const error = rule(data[field])
      if (error) {
        setFieldError(field, error)
      }
    }

    return !hasErrors.value
  }

  return {
    errors,
    hasErrors,
    setFieldError,
    clearFieldError,
    clearAllErrors,
    getFieldError,
    validateForm
  }
}

/**
 * 网络错误处理
 */
export function useNetworkError() {
  const isOnline = ref(navigator.onLine)
  const networkError = ref<AppError | null>(null)

  // 监听网络状态变化
  const handleOnline = () => {
    isOnline.value = true
    networkError.value = null
  }

  const handleOffline = () => {
    isOnline.value = false
    networkError.value = createAppError(
      'NETWORK_OFFLINE',
      '网络连接已断开，请检查网络设置',
      { timestamp: new Date() }
    )
    
    errorHandler.handleError(networkError.value, {
      showNotification: true,
      level: ErrorLevel.WARNING
    })
  }

  // 添加事件监听器
  window.addEventListener('online', handleOnline)
  window.addEventListener('offline', handleOffline)

  /**
   * 检查网络连接
   */
  const checkConnection = async (): Promise<boolean> => {
    try {
      const response = await fetch('/api/health', {
        method: 'HEAD',
        cache: 'no-cache'
      })
      return response.ok
    } catch {
      return false
    }
  }

  /**
   * 等待网络恢复
   */
  const waitForConnection = (): Promise<void> => {
    return new Promise((resolve) => {
      if (isOnline.value) {
        resolve()
        return
      }

      const handleReconnect = () => {
        window.removeEventListener('online', handleReconnect)
        resolve()
      }

      window.addEventListener('online', handleReconnect)
    })
  }

  return {
    isOnline,
    networkError,
    checkConnection,
    waitForConnection
  }
}