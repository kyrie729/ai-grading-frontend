/**
 * 性能监控和优化工具
 */

interface PerformanceMetrics {
  fcp: number // First Contentful Paint
  lcp: number // Largest Contentful Paint
  fid: number // First Input Delay
  cls: number // Cumulative Layout Shift
  ttfb: number // Time to First Byte
}

interface PageMetrics {
  loadTime: number
  domReadyTime: number
  resourceCount: number
  totalSize: number
}

interface MemoryUsage {
  usedJSHeapSize: number
  totalJSHeapSize: number
  jsHeapSizeLimit: number
}

interface NetworkInfo {
  effectiveType: string
  downlink: number
  rtt: number
  saveData: boolean
}

// 性能优化工具函数
export const getMemoryUsage = (): MemoryUsage | null => {
  if ('memory' in performance) {
    return (performance as any).memory
  }
  return null
}

export const getNetworkInfo = (): Partial<NetworkInfo> => {
  if ('connection' in navigator) {
    const connection = (navigator as any).connection
    return {
      effectiveType: connection.effectiveType,
      downlink: connection.downlink,
      rtt: connection.rtt,
      saveData: connection.saveData
    }
  }
  return {}
}

export const getPageMetrics = (): Partial<PageMetrics> => {
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
  const resources = performance.getEntriesByType('resource')
  
  if (!navigation) return {}
  
  return {
    loadTime: navigation.loadEventEnd - (navigation as any).navigationStart || 0,
    domReadyTime: navigation.domContentLoadedEventEnd - (navigation as any).navigationStart || 0,
    resourceCount: resources.length,
    totalSize: resources.reduce((total, resource) => {
      return total + ((resource as any).transferSize || 0)
    }, 0)
  }
}

// 防抖函数
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number,
  immediate?: boolean
): ((...args: Parameters<T>) => void) => {
  let timeout: number | null = null
  
  return (...args: Parameters<T>) => {
    const later = () => {
      timeout = null
      if (!immediate) func.apply(null, args)
    }
    
    const callNow = immediate && !timeout
    
    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(later, wait)
    
    if (callNow) func.apply(null, args)
  }
}

// 节流函数
export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean = false
  
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func.apply(null, args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

// 图片懒加载
export const lazyLoadImages = (selector: string = 'img[data-src]') => {
  const images = document.querySelectorAll(selector)
  
  if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target as HTMLImageElement
          const src = img.getAttribute('data-src')
          if (src) {
            img.src = src
            img.removeAttribute('data-src')
            img.classList.add('loaded')
            imageObserver.unobserve(img)
          }
        }
      })
    }, {
      rootMargin: '50px 0px',
      threshold: 0.01
    })
    
    images.forEach(img => imageObserver.observe(img))
  } else {
    // 降级处理
    images.forEach(img => {
      const src = img.getAttribute('data-src')
      if (src) {
        (img as HTMLImageElement).src = src
        img.removeAttribute('data-src')
      }
    })
  }
}

// 预加载关键资源
export const preloadResources = (urls: string[]) => {
  urls.forEach(url => {
    const link = document.createElement('link')
    link.rel = 'preload'
    link.href = url
    
    if (url.endsWith('.js')) {
      link.as = 'script'
    } else if (url.endsWith('.css')) {
      link.as = 'style'
    } else if (url.match(/\.(jpg|jpeg|png|webp|svg)$/)) {
      link.as = 'image'
    } else if (url.match(/\.(woff|woff2|ttf|otf)$/)) {
      link.as = 'font'
      link.crossOrigin = 'anonymous'
    }
    
    document.head.appendChild(link)
  })
}

// 代码分割和动态导入
export const dynamicImport = async <T = any>(
  importFn: () => Promise<T>,
  fallback?: T
): Promise<T> => {
  try {
    return await importFn()
  } catch (error) {
    console.error('Dynamic import failed:', error)
    if (fallback !== undefined) {
      return fallback
    }
    throw error
  }
}

// 虚拟滚动优化
export class VirtualScroller {
  private container: HTMLElement
  private items: any[]
  private itemHeight: number
  private visibleCount: number
  private startIndex: number = 0
  private endIndex: number = 0
  
  constructor(
    container: HTMLElement,
    items: any[],
    itemHeight: number,
    visibleCount: number
  ) {
    this.container = container
    this.items = items
    this.itemHeight = itemHeight
    this.visibleCount = visibleCount
    
    this.init()
  }
  
  private init() {
    this.container.style.height = `${this.items.length * this.itemHeight}px`
    this.container.style.position = 'relative'
    this.container.style.overflow = 'auto'
    
    this.updateVisibleItems()
    this.container.addEventListener('scroll', this.handleScroll.bind(this))
  }
  
  private handleScroll() {
    const scrollTop = this.container.scrollTop
    this.startIndex = Math.floor(scrollTop / this.itemHeight)
    this.endIndex = Math.min(
      this.startIndex + this.visibleCount,
      this.items.length - 1
    )
    
    this.updateVisibleItems()
  }
  
  private updateVisibleItems() {
    // 这里应该更新可见项的渲染
    // 具体实现取决于使用的框架
  }
  
  public updateItems(newItems: any[]) {
    this.items = newItems
    this.container.style.height = `${this.items.length * this.itemHeight}px`
    this.updateVisibleItems()
  }
}

// 内存泄漏检测
export class MemoryLeakDetector {
  private initialMemory: number = 0
  private checkInterval: number | null = null
  private threshold: number = 50 * 1024 * 1024 // 50MB
  
  start(intervalMs: number = 30000) {
    const memory = getMemoryUsage()
    if (memory) {
      this.initialMemory = memory.usedJSHeapSize
      
      this.checkInterval = setInterval(() => {
        this.checkMemoryUsage()
      }, intervalMs)
    }
  }
  
  stop() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval)
      this.checkInterval = null
    }
  }
  
  private checkMemoryUsage() {
    const memory = getMemoryUsage()
    if (memory) {
      const currentUsage = memory.usedJSHeapSize
      const increase = currentUsage - this.initialMemory
      
      if (increase > this.threshold) {
        console.warn(`Potential memory leak detected. Memory increased by ${increase / 1024 / 1024}MB`)
        
        // 触发垃圾回收（如果可用）
        if ('gc' in window) {
          (window as any).gc()
        }
      }
    }
  }
}

// 性能预算监控
export class PerformanceBudget {
  private budgets: Map<string, number> = new Map()
  
  setBudget(metric: string, limit: number) {
    this.budgets.set(metric, limit)
  }
  
  checkBudget(metric: string, value: number): boolean {
    const limit = this.budgets.get(metric)
    if (limit === undefined) return true
    
    const isWithinBudget = value <= limit
    if (!isWithinBudget) {
      console.warn(`Performance budget exceeded for ${metric}: ${value} > ${limit}`)
    }
    
    return isWithinBudget
  }
  
  checkAllBudgets(metrics: Record<string, number>): boolean {
    let allWithinBudget = true
    
    for (const [metric, value] of Object.entries(metrics)) {
      if (!this.checkBudget(metric, value)) {
        allWithinBudget = false
      }
    }
    
    return allWithinBudget
  }
}

/**
 * 性能监控类
 */
export class PerformanceMonitor {
  private metrics: Partial<PerformanceMetrics> = {}
  private isEnabled: boolean

  constructor() {
    this.isEnabled = import.meta.env.VITE_ENABLE_PERFORMANCE_MONITORING === 'true'
    
    if (this.isEnabled && typeof window !== 'undefined') {
      this.initMonitoring()
    }
  }

  /**
   * 初始化性能监控
   */
  private initMonitoring(): void {
    // 监控页面加载性能
    this.observePageLoad()
    
    // 监控用户交互性能
    this.observeUserInteraction()
    
    // 监控资源加载性能
    this.observeResourceLoad()
  }

  /**
   * 监控页面加载性能
   */
  private observePageLoad(): void {
    // First Contentful Paint
    this.observePerformanceEntry('first-contentful-paint', (entry) => {
      this.metrics.fcp = entry.startTime
      this.reportMetric('fcp', entry.startTime)
    })

    // Largest Contentful Paint
    this.observePerformanceEntry('largest-contentful-paint', (entry) => {
      this.metrics.lcp = entry.startTime
      this.reportMetric('lcp', entry.startTime)
    })

    // Time to First Byte
    window.addEventListener('load', () => {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
      if (navigation) {
        this.metrics.ttfb = navigation.responseStart - navigation.requestStart
        this.reportMetric('ttfb', this.metrics.ttfb)
      }
    })
  }

  /**
   * 监控用户交互性能
   */
  private observeUserInteraction(): void {
    // First Input Delay
    this.observePerformanceEntry('first-input', (entry) => {
      const fid = (entry as any).processingStart - entry.startTime
      this.metrics.fid = fid
      this.reportMetric('fid', fid)
    })

    // Cumulative Layout Shift
    let clsValue = 0
    this.observePerformanceEntry('layout-shift', (entry) => {
      if (!(entry as any).hadRecentInput) {
        clsValue += (entry as any).value
        this.metrics.cls = clsValue
        this.reportMetric('cls', clsValue)
      }
    })
  }

  /**
   * 监控资源加载性能
   */
  private observeResourceLoad(): void {
    const observer = new PerformanceObserver((list) => {
      list.getEntries().forEach((entry) => {
        if (entry.entryType === 'resource') {
          const resource = entry as PerformanceResourceTiming
          
          // 监控慢资源
          if (resource.duration > 1000) {
            this.reportSlowResource(resource)
          }
          
          // 监控失败的资源
          if (resource.transferSize === 0 && resource.decodedBodySize === 0) {
            this.reportFailedResource(resource)
          }
        }
      })
    })

    observer.observe({ entryTypes: ['resource'] })
  }

  /**
   * 观察性能条目
   */
  private observePerformanceEntry(
    entryType: string,
    callback: (entry: PerformanceEntry) => void
  ): void {
    try {
      const observer = new PerformanceObserver((list) => {
        list.getEntries().forEach(callback)
      })

      observer.observe({ entryTypes: [entryType] })
    } catch (error) {
      console.warn(`Performance observer for ${entryType} not supported:`, error)
    }
  }

  /**
   * 报告性能指标
   */
  private reportMetric(name: string, value: number): void {
    if (!this.isEnabled) return

    console.log(`Performance metric - ${name}:`, value)

    // 发送到分析服务
    this.sendToAnalytics('performance', {
      metric: name,
      value,
      timestamp: Date.now(),
      url: window.location.href,
      userAgent: navigator.userAgent
    })
  }

  /**
   * 报告慢资源
   */
  private reportSlowResource(resource: PerformanceResourceTiming): void {
    console.warn('Slow resource detected:', {
      name: resource.name,
      duration: resource.duration,
      size: resource.transferSize
    })

    this.sendToAnalytics('slow_resource', {
      url: resource.name,
      duration: resource.duration,
      size: resource.transferSize,
      timestamp: Date.now()
    })
  }

  /**
   * 报告失败的资源
   */
  private reportFailedResource(resource: PerformanceResourceTiming): void {
    console.error('Failed resource detected:', resource.name)

    this.sendToAnalytics('failed_resource', {
      url: resource.name,
      timestamp: Date.now()
    })
  }

  /**
   * 发送数据到分析服务
   */
  private sendToAnalytics(event: string, data: any): void {
    // 这里可以集成具体的分析服务
    // 例如: Google Analytics, Sentry, DataDog等
    
    if (import.meta.env.DEV) {
      console.log(`Analytics event - ${event}:`, data)
      return
    }

    // 示例: 发送到自定义分析端点
    try {
      fetch('/api/analytics/performance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          event,
          data,
          sessionId: this.getSessionId(),
          userId: this.getUserId()
        })
      }).catch(error => {
        console.warn('Failed to send analytics:', error)
      })
    } catch (error) {
      console.warn('Analytics error:', error)
    }
  }

  /**
   * 获取会话ID
   */
  private getSessionId(): string {
    let sessionId = sessionStorage.getItem('sessionId')
    if (!sessionId) {
      sessionId = Math.random().toString(36).substring(2, 15)
      sessionStorage.setItem('sessionId', sessionId)
    }
    return sessionId
  }

  /**
   * 获取用户ID
   */
  private getUserId(): string {
    // 这里应该从用户认证系统获取
    return localStorage.getItem('userId') || 'anonymous'
  }

  /**
   * 手动记录自定义性能指标
   */
  public recordCustomMetric(name: string, value: number, tags?: Record<string, string>): void {
    if (!this.isEnabled) return

    this.sendToAnalytics('custom_metric', {
      name,
      value,
      tags,
      timestamp: Date.now()
    })
  }

  /**
   * 记录页面加载时间
   */
  public recordPageLoadTime(pageName: string): void {
    if (!this.isEnabled) return

    const loadTime = performance.now()
    this.recordCustomMetric('page_load_time', loadTime, { page: pageName })
  }

  /**
   * 记录API请求性能
   */
  public recordApiPerformance(url: string, duration: number, status: number): void {
    if (!this.isEnabled) return

    this.sendToAnalytics('api_performance', {
      url,
      duration,
      status,
      timestamp: Date.now()
    })
  }

  /**
   * 获取当前性能指标
   */
  public getMetrics(): Partial<PerformanceMetrics> {
    return { ...this.metrics }
  }
}

// 简单缓存实现
export class SimpleCache {
  private cache = new Map<string, { data: any; expiry: number }>()

  set(key: string, data: any, ttl: number = 5 * 60 * 1000): void {
    const expiry = Date.now() + ttl
    this.cache.set(key, { data, expiry })
  }

  get<T = any>(key: string): T | null {
    const item = this.cache.get(key)
    if (!item) return null
    
    if (Date.now() > item.expiry) {
      this.cache.delete(key)
      return null
    }
    
    return item.data
  }

  delete(key: string): boolean {
    return this.cache.delete(key)
  }

  clear(): void {
    this.cache.clear()
  }

  size(): number {
    return this.cache.size
  }
}

// 请求批处理器
export class RequestBatcher {
  private batches = new Map<string, Promise<any>>()

  async batch<T>(key: string, requestFn: () => Promise<T>): Promise<T> {
    if (this.batches.has(key)) {
      return this.batches.get(key) as Promise<T>
    }

    const promise = requestFn().finally(() => {
      this.batches.delete(key)
    })

    this.batches.set(key, promise)
    return promise
  }

  clear(): void {
    this.batches.clear()
  }
}

// 创建全局实例
export const performanceMonitor = new PerformanceMonitor()
export const cache = new SimpleCache()
export const requestBatcher = new RequestBatcher()