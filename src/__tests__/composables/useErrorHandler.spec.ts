import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useErrorHandler } from '@/composables/useErrorHandler'
import { ElMessage, ElNotification } from 'element-plus'

// Mock Element Plus
vi.mock('element-plus', () => ({
  ElMessage: {
    error: vi.fn(),
    warning: vi.fn(),
    success: vi.fn()
  },
  ElNotification: {
    error: vi.fn(),
    warning: vi.fn(),
    success: vi.fn()
  }
}))

describe('useErrorHandler', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('handleError', () => {
    it('handles string errors', () => {
      const { handleError } = useErrorHandler()
      
      handleError('Simple error message')
      
      expect(ElMessage.error).toHaveBeenCalledWith('Simple error message')
    })

    it('handles Error objects', () => {
      const { handleError } = useErrorHandler()
      
      const error = new Error('Test error')
      handleError(error)
      
      expect(ElMessage.error).toHaveBeenCalledWith('Test error')
    })

    it('handles axios errors with response', () => {
      const { handleError } = useErrorHandler()
      
      const axiosError = {
        response: {
          status: 400,
          data: {
            message: 'Validation failed'
          }
        },
        isAxiosError: true
      }
      
      handleError(axiosError)
      
      expect(ElMessage.error).toHaveBeenCalledWith('Validation failed')
    })

    it('handles axios errors without response data message', () => {
      const { handleError } = useErrorHandler()
      
      const axiosError = {
        response: {
          status: 500,
          data: {}
        },
        isAxiosError: true
      }
      
      handleError(axiosError)
      
      expect(ElMessage.error).toHaveBeenCalledWith('服务器错误 (500)')
    })

    it('handles network errors', () => {
      const { handleError } = useErrorHandler()
      
      const networkError = {
        code: 'NETWORK_ERROR',
        message: 'Network Error',
        isAxiosError: true
      }
      
      handleError(networkError)
      
      expect(ElMessage.error).toHaveBeenCalledWith('网络连接失败，请检查网络设置')
    })

    it('handles timeout errors', () => {
      const { handleError } = useErrorHandler()
      
      const timeoutError = {
        code: 'ECONNABORTED',
        message: 'timeout of 5000ms exceeded',
        isAxiosError: true
      }
      
      handleError(timeoutError)
      
      expect(ElMessage.error).toHaveBeenCalledWith('请求超时，请稍后重试')
    })

    it('handles unknown errors', () => {
      const { handleError } = useErrorHandler()
      
      handleError(null)
      
      expect(ElMessage.error).toHaveBeenCalledWith('发生未知错误')
    })

    it('uses custom message when provided', () => {
      const { handleError } = useErrorHandler()
      
      handleError('Original error', 'Custom error message')
      
      expect(ElMessage.error).toHaveBeenCalledWith('Custom error message')
    })
  })

  describe('handleApiError', () => {
    it('handles 401 unauthorized errors', () => {
      const { handleApiError } = useErrorHandler()
      
      const error = {
        response: {
          status: 401,
          data: { message: 'Unauthorized' }
        }
      }
      
      handleApiError(error)
      
      expect(ElMessage.error).toHaveBeenCalledWith('登录已过期，请重新登录')
    })

    it('handles 403 forbidden errors', () => {
      const { handleApiError } = useErrorHandler()
      
      const error = {
        response: {
          status: 403,
          data: { message: 'Forbidden' }
        }
      }
      
      handleApiError(error)
      
      expect(ElMessage.error).toHaveBeenCalledWith('没有权限执行此操作')
    })

    it('handles 404 not found errors', () => {
      const { handleApiError } = useErrorHandler()
      
      const error = {
        response: {
          status: 404,
          data: { message: 'Not Found' }
        }
      }
      
      handleApiError(error)
      
      expect(ElMessage.error).toHaveBeenCalledWith('请求的资源不存在')
    })

    it('handles 422 validation errors', () => {
      const { handleApiError } = useErrorHandler()
      
      const error = {
        response: {
          status: 422,
          data: { 
            message: 'Validation failed',
            errors: {
              name: ['Name is required'],
              email: ['Email format is invalid']
            }
          }
        }
      }
      
      handleApiError(error)
      
      expect(ElMessage.error).toHaveBeenCalledWith('数据验证失败')
    })

    it('handles 500 server errors', () => {
      const { handleApiError } = useErrorHandler()
      
      const error = {
        response: {
          status: 500,
          data: { message: 'Internal Server Error' }
        }
      }
      
      handleApiError(error)
      
      expect(ElMessage.error).toHaveBeenCalledWith('服务器内部错误，请稍后重试')
    })

    it('returns validation errors for 422 status', () => {
      const { handleApiError } = useErrorHandler()
      
      const error = {
        response: {
          status: 422,
          data: { 
            errors: {
              name: ['Name is required'],
              email: ['Email format is invalid']
            }
          }
        }
      }
      
      const result = handleApiError(error)
      
      expect(result).toEqual({
        name: ['Name is required'],
        email: ['Email format is invalid']
      })
    })
  })

  describe('showSuccess', () => {
    it('shows success message', () => {
      const { showSuccess } = useErrorHandler()
      
      showSuccess('Operation successful')
      
      expect(ElMessage.success).toHaveBeenCalledWith('Operation successful')
    })
  })

  describe('showWarning', () => {
    it('shows warning message', () => {
      const { showWarning } = useErrorHandler()
      
      showWarning('Warning message')
      
      expect(ElMessage.warning).toHaveBeenCalledWith('Warning message')
    })
  })

  describe('showNotification', () => {
    it('shows error notification', () => {
      const { showNotification } = useErrorHandler()
      
      showNotification('Error title', 'Error message', 'error')
      
      expect(ElNotification.error).toHaveBeenCalledWith({
        title: 'Error title',
        message: 'Error message'
      })
    })

    it('shows success notification', () => {
      const { showNotification } = useErrorHandler()
      
      showNotification('Success title', 'Success message', 'success')
      
      expect(ElNotification.success).toHaveBeenCalledWith({
        title: 'Success title',
        message: 'Success message'
      })
    })

    it('shows warning notification', () => {
      const { showNotification } = useErrorHandler()
      
      showNotification('Warning title', 'Warning message', 'warning')
      
      expect(ElNotification.warning).toHaveBeenCalledWith({
        title: 'Warning title',
        message: 'Warning message'
      })
    })
  })

  describe('createErrorHandler', () => {
    it('creates error handler with context', () => {
      const { createErrorHandler } = useErrorHandler()
      
      const handler = createErrorHandler('Upload')
      handler('Upload failed')
      
      expect(ElMessage.error).toHaveBeenCalledWith('[Upload] Upload failed')
    })

    it('creates error handler with custom options', () => {
      const { createErrorHandler } = useErrorHandler()
      
      const handler = createErrorHandler('Upload', {
        showNotification: true,
        notificationTitle: 'Upload Error'
      })
      
      handler('Upload failed')
      
      expect(ElNotification.error).toHaveBeenCalledWith({
        title: 'Upload Error',
        message: '[Upload] Upload failed'
      })
    })
  })

  describe('retry mechanism', () => {
    it('retries failed operations', async () => {
      const { retryOperation } = useErrorHandler()
      
      let attempts = 0
      const operation = vi.fn().mockImplementation(() => {
        attempts++
        if (attempts < 3) {
          throw new Error('Operation failed')
        }
        return 'Success'
      })
      
      const result = await retryOperation(operation, 3, 100)
      
      expect(result).toBe('Success')
      expect(operation).toHaveBeenCalledTimes(3)
    })

    it('fails after max retries', async () => {
      const { retryOperation } = useErrorHandler()
      
      const operation = vi.fn().mockRejectedValue(new Error('Always fails'))
      
      await expect(retryOperation(operation, 2, 100)).rejects.toThrow('Always fails')
      expect(operation).toHaveBeenCalledTimes(2)
    })

    it('waits between retries', async () => {
      const { retryOperation } = useErrorHandler()
      
      const startTime = Date.now()
      let attempts = 0
      
      const operation = vi.fn().mockImplementation(() => {
        attempts++
        if (attempts < 2) {
          throw new Error('Operation failed')
        }
        return 'Success'
      })
      
      await retryOperation(operation, 2, 100)
      
      const endTime = Date.now()
      expect(endTime - startTime).toBeGreaterThanOrEqual(100)
    })
  })

  describe('error logging', () => {
    it('logs errors to console in development', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
      
      const { handleError } = useErrorHandler()
      
      const error = new Error('Test error')
      handleError(error)
      
      expect(consoleSpy).toHaveBeenCalledWith('[Error Handler]', error)
      
      consoleSpy.mockRestore()
    })
  })
})