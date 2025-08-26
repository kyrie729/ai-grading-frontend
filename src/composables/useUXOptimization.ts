/**
 * 用户体验优化组合式函数
 */

import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { ElLoading, ElMessage } from 'element-plus'
import type { LoadingInstance } from 'element-plus/es/components/loading/src/loading'

// 加载状态管理
export function useLoadingState() {
  const isLoading = ref(false)
  const loadingText = ref('加载中...')
  const loadingInstance = ref<LoadingInstance | null>(null)

  /**
   * 显示全局加载
   */
  const showGlobalLoading = (text: string = '加载中...') => {
    loadingText.value = text
    isLoading.value = true
    
    loadingInstance.value = ElLoading.service({
      lock: true,
      text: text,
      background: 'rgba(0, 0, 0, 0.7)',
      spinner: 'el-icon-loading',
      customClass: 'global-loading'
    })
  }

  /**
   * 隐藏全局加载
   */
  const hideGlobalLoading = () => {
    if (loadingInstance.value) {
      loadingInstance.value.close()
      loadingInstance.value = null
    }
    isLoading.value = false
  }

  /**
   * 异步操作包装器
   */
  const withLoading = async <T>(
    operation: () => Promise<T>,
    text: string = '处理中...'
  ): Promise<T> => {
    showGlobalLoading(text)
    try {
      const result = await operation()
      return result
    } finally {
      hideGlobalLoading()
    }
  }

  // 组件卸载时清理
  onUnmounted(() => {
    hideGlobalLoading()
  })

  return {
    isLoading,
    loadingText,
    showGlobalLoading,
    hideGlobalLoading,
    withLoading
  }
}

// 用户反馈优化
export function useUserFeedback() {
  const feedbackQueue = ref<Array<{
    id: string
    type: 'success' | 'warning' | 'error' | 'info'
    message: string
    timestamp: number
  }>>([])

  /**
   * 显示成功消息
   */
  const showSuccess = (message: string, duration: number = 3000) => {
    const id = Date.now().toString()
    feedbackQueue.value.push({
      id,
      type: 'success',
      message,
      timestamp: Date.now()
    })

    ElMessage.success({
      message,
      duration,
      showClose: true,
      grouping: true
    })
  }

  /**
   * 显示警告消息
   */
  const showWarning = (message: string, duration: number = 4000) => {
    const id = Date.now().toString()
    feedbackQueue.value.push({
      id,
      type: 'warning',
      message,
      timestamp: Date.now()
    })

    ElMessage.warning({
      message,
      duration,
      showClose: true,
      grouping: true
    })
  }

  /**
   * 显示错误消息
   */
  const showError = (message: string, duration: number = 5000) => {
    const id = Date.now().toString()
    feedbackQueue.value.push({
      id,
      type: 'error',
      message,
      timestamp: Date.now()
    })

    ElMessage.error({
      message,
      duration,
      showClose: true,
      grouping: true
    })
  }

  /**
   * 显示信息消息
   */
  const showInfo = (message: string, duration: number = 3000) => {
    const id = Date.now().toString()
    feedbackQueue.value.push({
      id,
      type: 'info',
      message,
      timestamp: Date.now()
    })

    ElMessage.info({
      message,
      duration,
      showClose: true,
      grouping: true
    })
  }

  /**
   * 清理过期的反馈记录
   */
  const cleanupFeedback = () => {
    const now = Date.now()
    feedbackQueue.value = feedbackQueue.value.filter(
      item => now - item.timestamp < 30000 // 保留30秒内的记录
    )
  }

  // 定期清理反馈记录
  const cleanupInterval = setInterval(cleanupFeedback, 10000)

  onUnmounted(() => {
    clearInterval(cleanupInterval)
  })

  return {
    feedbackQueue,
    showSuccess,
    showWarning,
    showError,
    showInfo,
    cleanupFeedback
  }
}

// 页面性能优化
export function usePageOptimization() {
  const isPageVisible = ref(true)
  const pageLoadTime = ref(0)
  const interactionMetrics = ref({
    clicks: 0,
    scrolls: 0,
    keystrokes: 0
  })

  /**
   * 监听页面可见性变化
   */
  const handleVisibilityChange = () => {
    isPageVisible.value = !document.hidden
    
    if (isPageVisible.value) {
      // 页面变为可见时，可以恢复一些操作
      console.log('页面变为可见')
    } else {
      // 页面变为隐藏时，可以暂停一些操作
      console.log('页面变为隐藏')
    }
  }

  /**
   * 记录用户交互
   */
  const recordInteraction = (type: 'click' | 'scroll' | 'keystroke') => {
    interactionMetrics.value[type === 'keystroke' ? 'keystrokes' : type === 'scroll' ? 'scrolls' : 'clicks']++
  }

  /**
   * 优化图片加载
   */
  const optimizeImages = () => {
    const images = document.querySelectorAll('img[data-src]')
    
    const imageObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target as HTMLImageElement
          const src = img.getAttribute('data-src')
          if (src) {
            img.src = src
            img.removeAttribute('data-src')
            imageObserver.unobserve(img)
          }
        }
      })
    })

    images.forEach(img => imageObserver.observe(img))
  }

  /**
   * 预加载关键资源
   */
  const preloadCriticalResources = (urls: string[]) => {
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
      }
      
      document.head.appendChild(link)
    })
  }

  /**
   * 防抖函数
   */
  const debounce = <T extends (...args: any[]) => any>(
    func: T,
    wait: number
  ): ((...args: Parameters<T>) => void) => {
    let timeout: number
    return (...args: Parameters<T>) => {
      clearTimeout(timeout)
      timeout = setTimeout(() => func.apply(null, args), wait)
    }
  }

  /**
   * 节流函数
   */
  const throttle = <T extends (...args: any[]) => any>(
    func: T,
    limit: number
  ): ((...args: Parameters<T>) => void) => {
    let inThrottle: boolean
    return (...args: Parameters<T>) => {
      if (!inThrottle) {
        func.apply(null, args)
        inThrottle = true
        setTimeout(() => inThrottle = false, limit)
      }
    }
  }

  onMounted(() => {
    // 记录页面加载时间
    pageLoadTime.value = performance.now()
    
    // 监听页面可见性
    document.addEventListener('visibilitychange', handleVisibilityChange)
    
    // 监听用户交互
    document.addEventListener('click', () => recordInteraction('click'))
    document.addEventListener('scroll', throttle(() => recordInteraction('scroll'), 100))
    document.addEventListener('keydown', () => recordInteraction('keystroke'))
    
    // 优化图片加载
    nextTick(() => {
      optimizeImages()
    })
  })

  onUnmounted(() => {
    document.removeEventListener('visibilitychange', handleVisibilityChange)
  })

  return {
    isPageVisible,
    pageLoadTime,
    interactionMetrics,
    optimizeImages,
    preloadCriticalResources,
    debounce,
    throttle,
    recordInteraction
  }
}

// 无障碍访问优化
export function useAccessibility() {
  const focusedElement = ref<HTMLElement | null>(null)
  const announcements = ref<string[]>([])

  /**
   * 设置焦点
   */
  const setFocus = (element: HTMLElement | string) => {
    nextTick(() => {
      let targetElement: HTMLElement | null = null
      
      if (typeof element === 'string') {
        targetElement = document.querySelector(element)
      } else {
        targetElement = element
      }
      
      if (targetElement) {
        targetElement.focus()
        focusedElement.value = targetElement
      }
    })
  }

  /**
   * 屏幕阅读器公告
   */
  const announce = (message: string, priority: 'polite' | 'assertive' = 'polite') => {
    announcements.value.push(message)
    
    // 创建临时的aria-live区域
    const liveRegion = document.createElement('div')
    liveRegion.setAttribute('aria-live', priority)
    liveRegion.setAttribute('aria-atomic', 'true')
    liveRegion.className = 'sr-only'
    liveRegion.textContent = message
    
    document.body.appendChild(liveRegion)
    
    // 2秒后移除
    setTimeout(() => {
      document.body.removeChild(liveRegion)
    }, 2000)
  }

  /**
   * 键盘导航支持
   */
  const handleKeyboardNavigation = (event: KeyboardEvent) => {
    // ESC键关闭模态框
    if (event.key === 'Escape') {
      const modal = document.querySelector('.el-dialog__wrapper')
      if (modal) {
        const closeBtn = modal.querySelector('.el-dialog__close') as HTMLElement
        closeBtn?.click()
      }
    }
    
    // Tab键焦点管理
    if (event.key === 'Tab') {
      const focusableElements = document.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      )
      
      if (focusableElements.length > 0) {
        const firstElement = focusableElements[0] as HTMLElement
        const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement
        
        if (event.shiftKey && document.activeElement === firstElement) {
          event.preventDefault()
          lastElement.focus()
        } else if (!event.shiftKey && document.activeElement === lastElement) {
          event.preventDefault()
          firstElement.focus()
        }
      }
    }
  }

  /**
   * 添加跳转链接
   */
  const addSkipLinks = () => {
    const skipLink = document.createElement('a')
    skipLink.href = '#main-content'
    skipLink.textContent = '跳转到主要内容'
    skipLink.className = 'skip-link'
    skipLink.style.cssText = `
      position: absolute;
      top: -40px;
      left: 6px;
      background: #000;
      color: #fff;
      padding: 8px;
      text-decoration: none;
      z-index: 9999;
      transition: top 0.3s;
    `
    
    skipLink.addEventListener('focus', () => {
      skipLink.style.top = '6px'
    })
    
    skipLink.addEventListener('blur', () => {
      skipLink.style.top = '-40px'
    })
    
    document.body.insertBefore(skipLink, document.body.firstChild)
  }

  onMounted(() => {
    document.addEventListener('keydown', handleKeyboardNavigation)
    addSkipLinks()
  })

  onUnmounted(() => {
    document.removeEventListener('keydown', handleKeyboardNavigation)
  })

  return {
    focusedElement,
    announcements,
    setFocus,
    announce,
    handleKeyboardNavigation
  }
}

// 综合UX优化
export function useUXOptimization() {
  const loading = useLoadingState()
  const feedback = useUserFeedback()
  const performance = usePageOptimization()
  const accessibility = useAccessibility()

  /**
   * 优化用户操作流程
   */
  const optimizeUserFlow = async <T>(
    operation: () => Promise<T>,
    options: {
      loadingText?: string
      successMessage?: string
      errorMessage?: string
      announceResult?: boolean
    } = {}
  ): Promise<T | null> => {
    const {
      loadingText = '处理中...',
      successMessage = '操作成功',
      errorMessage = '操作失败',
      announceResult = true
    } = options

    try {
      const result = await loading.withLoading(operation, loadingText)
      
      feedback.showSuccess(successMessage)
      
      if (announceResult) {
        accessibility.announce(successMessage)
      }
      
      return result
    } catch (error) {
      const message = error instanceof Error ? error.message : errorMessage
      feedback.showError(message)
      
      if (announceResult) {
        accessibility.announce(message, 'assertive')
      }
      
      return null
    }
  }

  /**
   * 批量操作优化
   */
  const optimizeBatchOperation = async <T>(
    items: T[],
    operation: (item: T, index: number) => Promise<void>,
    options: {
      batchSize?: number
      delay?: number
      onProgress?: (completed: number, total: number) => void
      onBatchComplete?: (batchIndex: number, totalBatches: number) => void
    } = {}
  ) => {
    const {
      batchSize = 5,
      delay = 100,
      onProgress,
      onBatchComplete
    } = options

    const totalBatches = Math.ceil(items.length / batchSize)
    let completed = 0

    for (let i = 0; i < totalBatches; i++) {
      const batch = items.slice(i * batchSize, (i + 1) * batchSize)
      
      await Promise.all(
        batch.map(async (item, index) => {
          await operation(item, i * batchSize + index)
          completed++
          onProgress?.(completed, items.length)
        })
      )
      
      onBatchComplete?.(i + 1, totalBatches)
      
      // 批次间延迟，避免阻塞UI
      if (i < totalBatches - 1 && delay > 0) {
        await new Promise(resolve => setTimeout(resolve, delay))
      }
    }
  }

  return {
    ...loading,
    ...feedback,
    ...performance,
    ...accessibility,
    optimizeUserFlow,
    optimizeBatchOperation
  }
}