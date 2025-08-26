/**
 * HTTP请求封装工具
 */

import axios, { AxiosError } from 'axios'
import type { 
  AxiosInstance, 
  AxiosRequestConfig, 
  AxiosResponse
} from 'axios'
import { ElMessage } from 'element-plus'
import type { ApiResponse, AppError, ErrorCode } from '@/types'
import { debounce, throttle } from './common'
import { cache, requestBatcher } from './performance'

// 请求配置接口
interface RequestConfig extends AxiosRequestConfig {
  showError?: boolean
  showLoading?: boolean
  timeout?: number
  // 缓存配置
  cache?: boolean
  cacheTTL?: number
  cacheKey?: string
  // 防抖节流配置
  debounce?: number
  throttle?: number
  // 请求合并配置
  batch?: boolean
  batchKey?: string
  // 重试配置
  retry?: number
  retryDelay?: number
}

// HTTP客户端类
class HttpClient {
  private instance: AxiosInstance
  private loadingCount = 0

  constructor(baseURL?: string) {
    this.instance = axios.create({
      baseURL: baseURL || import.meta.env.VITE_API_BASE_URL || '/api',
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json'
      }
    })

    this.setupInterceptors()
  }

  private setupInterceptors() {
    // 请求拦截器
    this.instance.interceptors.request.use(
      (config) => {
        // 添加认证token
        const token = localStorage.getItem('token')
        if (token) {
          config.headers.Authorization = `Bearer ${token}`
        }

        // 显示加载状态
        if ((config as RequestConfig).showLoading !== false) {
          this.showLoading()
        }

        return config
      },
      (error) => {
        this.hideLoading()
        return Promise.reject(this.handleError(error))
      }
    )

    // 响应拦截器
    this.instance.interceptors.response.use(
      (response: AxiosResponse<ApiResponse>) => {
        this.hideLoading()
        
        const { data } = response
        
        // 检查业务状态码
        if (data.success === false) {
          const error = this.createAppError(
            data.code?.toString() || 'BUSINESS_ERROR',
            data.message || '业务处理失败'
          )
          
          if ((response.config as RequestConfig).showError !== false) {
            this.showError(error.message)
          }
          
          return Promise.reject(error)
        }

        return response
      },
      (error: AxiosError) => {
        this.hideLoading()
        const appError = this.handleError(error)
        
        if ((error.config as RequestConfig)?.showError !== false) {
          this.showError(appError.message)
        }
        
        return Promise.reject(appError)
      }
    )
  }

  private handleError(error: AxiosError): AppError {
    let code: string
    let message: string

    if (error.response) {
      // 服务器响应错误
      const status = error.response.status
      switch (status) {
        case 400:
          code = 'VALIDATION_ERROR'
          message = '请求参数错误'
          break
        case 401:
          code = 'PERMISSION_DENIED'
          message = '未授权访问'
          // 清除token并跳转到登录页
          localStorage.removeItem('token')
          window.location.href = '/login'
          break
        case 403:
          code = 'PERMISSION_DENIED'
          message = '权限不足'
          break
        case 404:
          code = 'NOT_FOUND'
          message = '请求的资源不存在'
          break
        case 500:
          code = 'SERVER_ERROR'
          message = '服务器内部错误'
          break
        default:
          code = 'SERVER_ERROR'
          message = `服务器错误 (${status})`
      }
    } else if (error.request) {
      // 网络错误
      code = 'NETWORK_ERROR'
      message = '网络连接失败，请检查网络设置'
    } else {
      // 其他错误
      code = 'UNKNOWN_ERROR'
      message = error.message || '未知错误'
    }

    return this.createAppError(code, message, error)
  }

  private createAppError(code: string, message: string, originalError?: any): AppError {
    return {
      code: code as ErrorCode,
      message,
      details: originalError,
      timestamp: new Date()
    }
  }

  private showLoading() {
    this.loadingCount++
    // 这里可以集成全局loading组件
  }

  private hideLoading() {
    this.loadingCount--
    if (this.loadingCount <= 0) {
      this.loadingCount = 0
      // 这里可以隐藏全局loading组件
    }
  }

  private showError(message: string) {
    ElMessage.error(message)
  }

  // GET请求
  async get<T = any>(url: string, config?: RequestConfig): Promise<T> {
    return this.request<T>('GET', url, undefined, config)
  }

  // POST请求
  async post<T = any>(url: string, data?: any, config?: RequestConfig): Promise<T> {
    return this.request<T>('POST', url, data, config)
  }

  // PUT请求
  async put<T = any>(url: string, data?: any, config?: RequestConfig): Promise<T> {
    return this.request<T>('PUT', url, data, config)
  }

  // DELETE请求
  async delete<T = any>(url: string, config?: RequestConfig): Promise<T> {
    return this.request<T>('DELETE', url, undefined, config)
  }

  // 统一请求方法
  private async request<T = any>(
    method: string,
    url: string,
    data?: any,
    config?: RequestConfig
  ): Promise<T> {
    const {
      cache: enableCache = false,
      cacheTTL = 5 * 60 * 1000,
      cacheKey,
      debounce: debounceTime,
      throttle: throttleTime,
      batch = false,
      batchKey,
      retry = 0,
      retryDelay = 1000,
      ...axiosConfig
    } = config || {}

    // 生成缓存键
    const finalCacheKey = cacheKey || this.generateCacheKey(method, url, data)

    // 检查缓存
    if (enableCache && method === 'GET') {
      const cachedData = cache.get<T>(finalCacheKey)
      if (cachedData !== null) {
        return cachedData
      }
    }

    // 创建请求函数
    const requestFn = async (): Promise<T> => {
      const response = await this.instance.request<ApiResponse<T>>({
        method,
        url,
        data,
        ...axiosConfig
      })
      return response.data.data
    }

    // 应用防抖
    if (debounceTime) {
      const debouncedRequest = debounce(requestFn, debounceTime)
      return new Promise<T>((resolve, reject) => {
        setTimeout(() => {
          requestFn().then(resolve).catch(reject)
        }, debounceTime)
      })
    }

    // 应用节流
    if (throttleTime) {
      const throttledRequest = throttle(requestFn, throttleTime)
      return new Promise<T>((resolve, reject) => {
        setTimeout(() => {
          requestFn().then(resolve).catch(reject)
        }, throttleTime)
      })
    }

    // 应用请求合并
    if (batch) {
      const finalBatchKey = batchKey || finalCacheKey
      return requestBatcher.batch(finalBatchKey, requestFn)
    }

    // 执行请求（带重试）
    let lastError: Error
    for (let attempt = 0; attempt <= retry; attempt++) {
      try {
        const result = await requestFn()
        
        // 缓存结果
        if (enableCache && method === 'GET') {
          cache.set(finalCacheKey, result, cacheTTL)
        }
        
        return result
      } catch (error) {
        lastError = error as Error
        
        // 如果不是最后一次尝试，等待后重试
        if (attempt < retry) {
          await this.sleep(retryDelay * (attempt + 1))
        }
      }
    }

    throw lastError!
  }

  // 生成缓存键
  private generateCacheKey(method: string, url: string, data?: any): string {
    const dataStr = data ? JSON.stringify(data) : ''
    return `${method}:${url}:${dataStr}`
  }

  // 休眠函数
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }

  // 文件上传
  async upload<T = any>(
    url: string, 
    file: File | FormData, 
    config?: RequestConfig & {
      onUploadProgress?: (progress: number) => void
    }
  ): Promise<T> {
    const formData = file instanceof FormData ? file : new FormData()
    if (file instanceof File) {
      formData.append('file', file)
    }

    const response = await this.instance.post<ApiResponse<T>>(url, formData, {
      ...config,
      headers: {
        'Content-Type': 'multipart/form-data',
        ...config?.headers
      },
      onUploadProgress: (progressEvent) => {
        if (progressEvent.total && config?.onUploadProgress) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          config.onUploadProgress(progress)
        }
      }
    })

    return response.data.data
  }

  // 文件下载
  async download(url: string, filename?: string, config?: RequestConfig): Promise<void> {
    const response = await this.instance.get(url, {
      ...config,
      responseType: 'blob'
    })

    const blob = new Blob([response.data])
    const downloadUrl = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = downloadUrl
    link.download = filename || 'download'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(downloadUrl)
  }

  // 清除缓存
  clearCache(pattern?: string): void {
    if (pattern) {
      // 清除匹配模式的缓存
      const keys = Array.from((cache as any).cache.keys()) as string[]
      keys.forEach(key => {
        if (key.includes(pattern)) {
          cache.delete(key)
        }
      })
    } else {
      // 清除所有缓存
      cache.clear()
    }
  }

  // 预加载数据
  async preload<T = any>(url: string, config?: RequestConfig): Promise<void> {
    try {
      await this.get<T>(url, { ...config, cache: true, showError: false, showLoading: false })
    } catch (error) {
      // 预加载失败不影响主流程
      console.warn('预加载失败:', url, error)
    }
  }

  // 批量预加载
  async preloadBatch(urls: string[], config?: RequestConfig): Promise<void> {
    const promises = urls.map(url => this.preload(url, config))
    await Promise.allSettled(promises)
  }

  // 取消所有待处理的请求
  cancelAllRequests(): void {
    requestBatcher.clear()
  }

  // 获取缓存统计
  getCacheStats(): { size: number; keys: string[] } {
    return {
      size: cache.size(),
      keys: Array.from((cache as any).cache.keys())
    }
  }
}

// 创建默认HTTP客户端实例
export const http = new HttpClient()

// 导出HTTP客户端类供自定义使用
export { HttpClient }
export type { RequestConfig }