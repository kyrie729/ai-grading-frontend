/**
 * 性能监控组合式函数
 */

import { ref, onMounted, onUnmounted } from 'vue'
import { performanceMonitor, getMemoryUsage, getNetworkInfo, getPageMetrics } from '@/utils/performance'

export function usePerformance() {
  const isMonitoring = ref(false)
  const performanceData = ref<Record<string, any>>({})
  const memoryUsage = ref<Record<string, number> | null>(null)
  const networkInfo = ref<Record<string, any>>({})

  let monitoringInterval: number | null = null

  /**
   * 开始性能监控
   */
  const startMonitoring = (interval: number = 5000) => {
    if (isMonitoring.value) return

    isMonitoring.value = true
    
    // 初始数据收集
    collectPerformanceData()

    // 定期收集数据
    monitoringInterval = setInterval(() => {
      collectPerformanceData()
    }, interval)
  }

  /**
   * 停止性能监控
   */
  const stopMonitoring = () => {
    if (!isMonitoring.value) return

    isMonitoring.value = false
    
    if (monitoringInterval) {
      clearInterval(monitoringInterval)
      monitoringInterval = null
    }
  }

  /**
   * 收集性能数据
   */
  const collectPerformanceData = () => {
    // 收集页面性能指标
    performanceData.value = {
      ...performanceData.value,
      pageMetrics: getPageMetrics(),
      measures: performanceMonitor.getMetrics(),
      timestamp: new Date().toISOString()
    }

    // 收集内存使用情况
    const memory = getMemoryUsage()
    memoryUsage.value = memory ? {
      usedJSHeapSize: memory.usedJSHeapSize,
      totalJSHeapSize: memory.totalJSHeapSize,
      jsHeapSizeLimit: memory.jsHeapSizeLimit
    } : null

    // 收集网络信息
    networkInfo.value = getNetworkInfo()
  }

  /**
   * 标记性能时间点
   */
  const mark = (name: string) => {
    performance.mark(name)
  }

  /**
   * 测量性能时间间隔
   */
  const measure = (name: string, startMark: string, endMark?: string) => {
    return performance.measure(name, startMark, endMark)
  }

  /**
   * 获取性能测量结果
   */
  const getMeasure = (name: string) => {
    return performance.getEntriesByName(name)
  }

  /**
   * 清除性能数据
   */
  const clearPerformanceData = () => {
    performance.clearMarks()
    performance.clearMeasures()
    performanceData.value = {}
    memoryUsage.value = null
    networkInfo.value = {}
  }

  /**
   * 导出性能报告
   */
  const exportPerformanceReport = () => {
    const report = {
      timestamp: new Date().toISOString(),
      url: window.location.href,
      userAgent: navigator.userAgent,
      performanceData: performanceData.value,
      memoryUsage: memoryUsage.value,
      networkInfo: networkInfo.value,
      viewport: {
        width: window.innerWidth,
        height: window.innerHeight
      }
    }

    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: 'application/json'
    })
    
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `performance-report-${Date.now()}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  // 组件挂载时开始监控
  onMounted(() => {
    collectPerformanceData()
  })

  // 组件卸载时停止监控
  onUnmounted(() => {
    stopMonitoring()
  })

  return {
    isMonitoring,
    performanceData,
    memoryUsage,
    networkInfo,
    startMonitoring,
    stopMonitoring,
    collectPerformanceData,
    mark,
    measure,
    getMeasure,
    clearPerformanceData,
    exportPerformanceReport
  }
}

/**
 * 页面加载性能监控
 */
export function usePageLoadPerformance() {
  const loadMetrics = ref<Record<string, number>>({})
  const isLoading = ref(true)

  onMounted(() => {
    // 标记页面开始加载
    performance.mark('page-start')

    // 监听页面加载完成
    if (document.readyState === 'complete') {
      measurePageLoad()
    } else {
      window.addEventListener('load', measurePageLoad)
    }

    // 监听DOM内容加载完成
    if (document.readyState !== 'loading') {
      measureDOMReady()
    } else {
      document.addEventListener('DOMContentLoaded', measureDOMReady)
    }
  })

  const measurePageLoad = () => {
    performance.mark('page-loaded')
    const loadTime = performance.measure('page-load-time', 'page-start', 'page-loaded')
    
    loadMetrics.value = {
      ...loadMetrics.value,
      pageLoadTime: loadTime.duration,
      ...getPageMetrics()
    }
    
    isLoading.value = false
  }

  const measureDOMReady = () => {
    performance.mark('dom-ready')
    const domReadyTime = performance.measure('dom-ready-time', 'page-start', 'dom-ready')
    
    loadMetrics.value = {
      ...loadMetrics.value,
      domReadyTime: domReadyTime.duration
    }
  }

  return {
    loadMetrics,
    isLoading
  }
}

/**
 * 组件渲染性能监控
 */
export function useComponentPerformance(componentName: string) {
  const renderMetrics = ref<Record<string, number>>({})

  onMounted(() => {
    performance.mark(`${componentName}-mount-start`)
    
    // 使用nextTick确保DOM更新完成后测量
    import('vue').then(({ nextTick }) => {
      nextTick(() => {
        performance.mark(`${componentName}-mount-end`)
        const mountTime = performance.measure(
          `${componentName}-mount-time`,
          `${componentName}-mount-start`,
          `${componentName}-mount-end`
        )
        
        renderMetrics.value = {
          ...renderMetrics.value,
          mountTime: mountTime.duration
        }
      })
    })
  })

  const measureUpdate = (updateName: string) => {
    const startMark = `${componentName}-${updateName}-start`
    const endMark = `${componentName}-${updateName}-end`
    
    performance.mark(startMark)
    
    return () => {
      performance.mark(endMark)
      const updateTime = performance.measure(
        `${componentName}-${updateName}-time`,
        startMark,
        endMark
      )
      
      renderMetrics.value = {
        ...renderMetrics.value,
        [`${updateName}Time`]: updateTime.duration
      }
    }
  }

  return {
    renderMetrics,
    measureUpdate
  }
}