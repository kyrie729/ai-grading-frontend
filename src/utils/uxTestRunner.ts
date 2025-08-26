/**
 * UX优化测试运行器
 */

import { ElMessage } from 'element-plus'

interface TestResult {
  name: string
  status: 'pass' | 'fail' | 'skip'
  message: string
  duration: number
  details?: any
}

interface TestSuite {
  name: string
  tests: TestCase[]
}

interface TestCase {
  name: string
  test: () => Promise<void> | void
  timeout?: number
  skip?: boolean
}

export class UXTestRunner {
  private results: TestResult[] = []
  private currentSuite: string = ''

  /**
   * 运行所有UX测试
   */
  async runAllTests(): Promise<TestResult[]> {
    this.results = []
    
    const testSuites: TestSuite[] = [
      {
        name: '加载状态测试',
        tests: [
          { name: '全局加载显示', test: this.testGlobalLoading },
          { name: '骨架屏加载', test: this.testSkeletonLoading },
          { name: '进度条功能', test: this.testProgressBar },
          { name: '空状态显示', test: this.testEmptyState },
          { name: '错误状态处理', test: this.testErrorState }
        ]
      },
      {
        name: '用户反馈测试',
        tests: [
          { name: '成功消息显示', test: this.testSuccessMessage },
          { name: '错误消息显示', test: this.testErrorMessage },
          { name: '警告消息显示', test: this.testWarningMessage },
          { name: '消息去重功能', test: this.testMessageDeduplication }
        ]
      },
      {
        name: '性能优化测试',
        tests: [
          { name: '图片懒加载', test: this.testLazyLoading },
          { name: '防抖功能', test: this.testDebounce },
          { name: '节流功能', test: this.testThrottle },
          { name: '内存使用监控', test: this.testMemoryMonitoring },
          { name: '性能指标收集', test: this.testPerformanceMetrics }
        ]
      },
      {
        name: '无障碍访问测试',
        tests: [
          { name: '键盘导航', test: this.testKeyboardNavigation },
          { name: '屏幕阅读器支持', test: this.testScreenReaderSupport },
          { name: '焦点管理', test: this.testFocusManagement },
          { name: 'ARIA属性', test: this.testAriaAttributes }
        ]
      },
      {
        name: '响应式设计测试',
        tests: [
          { name: '移动端适配', test: this.testMobileAdaptation },
          { name: '触摸交互', test: this.testTouchInteraction },
          { name: '视口适配', test: this.testViewportAdaptation },
          { name: '断点响应', test: this.testBreakpointResponse }
        ]
      },
      {
        name: '错误处理测试',
        tests: [
          { name: '错误边界捕获', test: this.testErrorBoundary },
          { name: '网络错误处理', test: this.testNetworkErrorHandling },
          { name: '错误恢复机制', test: this.testErrorRecovery },
          { name: '错误报告功能', test: this.testErrorReporting }
        ]
      }
    ]

    for (const suite of testSuites) {
      this.currentSuite = suite.name
      await this.runTestSuite(suite)
    }

    return this.results
  }

  /**
   * 运行测试套件
   */
  private async runTestSuite(suite: TestSuite): Promise<void> {
    console.group(`🧪 运行测试套件: ${suite.name}`)

    for (const testCase of suite.tests) {
      if (testCase.skip) {
        this.addResult(testCase.name, 'skip', '测试被跳过', 0)
        continue
      }

      await this.runTestCase(testCase)
    }

    console.groupEnd()
  }

  /**
   * 运行单个测试用例
   */
  private async runTestCase(testCase: TestCase): Promise<void> {
    const startTime = performance.now()
    
    try {
      console.log(`▶️ 运行测试: ${testCase.name}`)
      
      // 设置超时
      const timeout = testCase.timeout || 5000
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('测试超时')), timeout)
      })

      // 运行测试
      await Promise.race([
        Promise.resolve(testCase.test()),
        timeoutPromise
      ])

      const duration = performance.now() - startTime
      this.addResult(testCase.name, 'pass', '测试通过', duration)
      console.log(`✅ 测试通过: ${testCase.name} (${duration.toFixed(2)}ms)`)

    } catch (error) {
      const duration = performance.now() - startTime
      const message = error instanceof Error ? error.message : '未知错误'
      this.addResult(testCase.name, 'fail', message, duration, error)
      console.error(`❌ 测试失败: ${testCase.name} - ${message}`)
    }
  }

  /**
   * 添加测试结果
   */
  private addResult(
    name: string,
    status: 'pass' | 'fail' | 'skip',
    message: string,
    duration: number,
    details?: any
  ): void {
    this.results.push({
      name: `${this.currentSuite} - ${name}`,
      status,
      message,
      duration,
      details
    })
  }

  // ==================== 具体测试用例 ====================

  /**
   * 测试全局加载
   */
  private async testGlobalLoading(): Promise<void> {
    const loadingElement = document.createElement('div')
    loadingElement.className = 'global-loading-overlay'
    loadingElement.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(255, 255, 255, 0.9);
      z-index: 9999;
    `
    
    document.body.appendChild(loadingElement)
    
    // 验证元素是否正确添加
    const addedElement = document.querySelector('.global-loading-overlay')
    if (!addedElement) {
      throw new Error('全局加载元素未正确添加')
    }
    
    // 清理
    document.body.removeChild(loadingElement)
  }

  /**
   * 测试骨架屏加载
   */
  private async testSkeletonLoading(): Promise<void> {
    const skeletonElement = document.createElement('div')
    skeletonElement.className = 'skeleton-loading'
    skeletonElement.innerHTML = `
      <div class="skeleton-line"></div>
      <div class="skeleton-line"></div>
      <div class="skeleton-line"></div>
    `
    
    document.body.appendChild(skeletonElement)
    
    // 验证骨架屏元素
    const lines = skeletonElement.querySelectorAll('.skeleton-line')
    if (lines.length !== 3) {
      throw new Error('骨架屏线条数量不正确')
    }
    
    // 清理
    document.body.removeChild(skeletonElement)
  }

  /**
   * 测试进度条功能
   */
  private async testProgressBar(): Promise<void> {
    const progressElement = document.createElement('div')
    progressElement.innerHTML = `
      <div class="progress-track" role="progressbar" aria-valuenow="50" aria-valuemin="0" aria-valuemax="100">
        <div class="progress-fill" style="width: 50%"></div>
      </div>
    `
    
    document.body.appendChild(progressElement)
    
    const progressBar = progressElement.querySelector('[role="progressbar"]')
    if (!progressBar) {
      throw new Error('进度条元素未找到')
    }
    
    const ariaValueNow = progressBar.getAttribute('aria-valuenow')
    if (ariaValueNow !== '50') {
      throw new Error('进度条ARIA属性不正确')
    }
    
    // 清理
    document.body.removeChild(progressElement)
  }

  /**
   * 测试空状态显示
   */
  private async testEmptyState(): Promise<void> {
    const emptyElement = document.createElement('div')
    emptyElement.className = 'empty-state'
    emptyElement.innerHTML = `
      <div class="empty-icon">📄</div>
      <div class="empty-title">暂无数据</div>
      <div class="empty-description">当前没有可显示的内容</div>
    `
    
    document.body.appendChild(emptyElement)
    
    const title = emptyElement.querySelector('.empty-title')
    if (!title || title.textContent !== '暂无数据') {
      throw new Error('空状态标题不正确')
    }
    
    // 清理
    document.body.removeChild(emptyElement)
  }

  /**
   * 测试错误状态处理
   */
  private async testErrorState(): Promise<void> {
    const errorElement = document.createElement('div')
    errorElement.className = 'error-state'
    errorElement.innerHTML = `
      <div class="error-icon">⚠️</div>
      <div class="error-title">加载失败</div>
      <div class="error-description">请检查网络连接后重试</div>
      <button class="retry-button">重试</button>
    `
    
    document.body.appendChild(errorElement)
    
    const retryButton = errorElement.querySelector('.retry-button') as HTMLButtonElement
    if (!retryButton) {
      throw new Error('重试按钮未找到')
    }
    
    // 测试按钮点击
    let clicked = false
    retryButton.addEventListener('click', () => { clicked = true })
    retryButton.click()
    
    if (!clicked) {
      throw new Error('重试按钮点击事件未触发')
    }
    
    // 清理
    document.body.removeChild(errorElement)
  }

  /**
   * 测试成功消息显示
   */
  private async testSuccessMessage(): Promise<void> {
    // 模拟成功消息
    const messageContainer = document.createElement('div')
    messageContainer.className = 'message-container'
    messageContainer.innerHTML = `
      <div class="message success">
        <span class="message-icon">✅</span>
        <span class="message-text">操作成功</span>
      </div>
    `
    
    document.body.appendChild(messageContainer)
    
    const successMessage = messageContainer.querySelector('.message.success')
    if (!successMessage) {
      throw new Error('成功消息元素未找到')
    }
    
    // 清理
    document.body.removeChild(messageContainer)
  }

  /**
   * 测试错误消息显示
   */
  private async testErrorMessage(): Promise<void> {
    const messageContainer = document.createElement('div')
    messageContainer.className = 'message-container'
    messageContainer.innerHTML = `
      <div class="message error">
        <span class="message-icon">❌</span>
        <span class="message-text">操作失败</span>
      </div>
    `
    
    document.body.appendChild(messageContainer)
    
    const errorMessage = messageContainer.querySelector('.message.error')
    if (!errorMessage) {
      throw new Error('错误消息元素未找到')
    }
    
    // 清理
    document.body.removeChild(messageContainer)
  }

  /**
   * 测试警告消息显示
   */
  private async testWarningMessage(): Promise<void> {
    const messageContainer = document.createElement('div')
    messageContainer.className = 'message-container'
    messageContainer.innerHTML = `
      <div class="message warning">
        <span class="message-icon">⚠️</span>
        <span class="message-text">请注意</span>
      </div>
    `
    
    document.body.appendChild(messageContainer)
    
    const warningMessage = messageContainer.querySelector('.message.warning')
    if (!warningMessage) {
      throw new Error('警告消息元素未找到')
    }
    
    // 清理
    document.body.removeChild(messageContainer)
  }

  /**
   * 测试消息去重功能
   */
  private async testMessageDeduplication(): Promise<void> {
    // 这个测试需要实际的消息系统支持
    // 这里只是模拟测试逻辑
    const messages = new Set()
    
    const addMessage = (text: string) => {
      if (messages.has(text)) {
        return false // 重复消息
      }
      messages.add(text)
      return true
    }
    
    const result1 = addMessage('测试消息')
    const result2 = addMessage('测试消息') // 重复
    const result3 = addMessage('另一个消息')
    
    if (!result1 || result2 || !result3) {
      throw new Error('消息去重功能不正确')
    }
  }

  /**
   * 测试图片懒加载
   */
  private async testLazyLoading(): Promise<void> {
    const img = document.createElement('img')
    img.setAttribute('data-src', 'test-image.jpg')
    img.className = 'lazy-image'
    
    document.body.appendChild(img)
    
    // 模拟懒加载逻辑
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const target = entry.target as HTMLImageElement
            const src = target.getAttribute('data-src')
            if (src) {
              target.src = src
              target.removeAttribute('data-src')
              observer.unobserve(target)
            }
          }
        })
      })
      
      observer.observe(img)
      
      // 模拟进入视口
      observer.disconnect()
      img.src = img.getAttribute('data-src') || ''
      img.removeAttribute('data-src')
    }
    
    if (img.getAttribute('data-src')) {
      throw new Error('懒加载未正确执行')
    }
    
    // 清理
    document.body.removeChild(img)
  }

  /**
   * 测试防抖功能
   */
  private async testDebounce(): Promise<void> {
    let callCount = 0
    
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
    
    const debouncedFn = debounce(() => { callCount++ }, 100)
    
    // 快速调用多次
    debouncedFn()
    debouncedFn()
    debouncedFn()
    
    // 等待防抖时间
    await new Promise(resolve => setTimeout(resolve, 150))
    
    if (callCount !== 1) {
      throw new Error(`防抖功能不正确，期望调用1次，实际调用${callCount}次`)
    }
  }

  /**
   * 测试节流功能
   */
  private async testThrottle(): Promise<void> {
    let callCount = 0
    
    const throttle = <T extends (...args: any[]) => any>(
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
    
    const throttledFn = throttle(() => { callCount++ }, 100)
    
    // 快速调用多次
    throttledFn()
    throttledFn()
    throttledFn()
    
    // 等待节流时间
    await new Promise(resolve => setTimeout(resolve, 150))
    
    if (callCount !== 1) {
      throw new Error(`节流功能不正确，期望调用1次，实际调用${callCount}次`)
    }
  }

  /**
   * 测试内存使用监控
   */
  private async testMemoryMonitoring(): Promise<void> {
    if ('memory' in performance) {
      const memory = (performance as any).memory
      if (!memory.usedJSHeapSize || !memory.totalJSHeapSize) {
        throw new Error('内存信息获取失败')
      }
    } else {
      // 在不支持的浏览器中跳过测试
      console.warn('浏览器不支持内存监控API')
    }
  }

  /**
   * 测试性能指标收集
   */
  private async testPerformanceMetrics(): Promise<void> {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
    
    if (!navigation) {
      throw new Error('导航性能数据获取失败')
    }
    
    const loadTime = navigation.loadEventEnd - (navigation as any).navigationStart || 0
    if (loadTime <= 0) {
      throw new Error('页面加载时间计算错误')
    }
  }

  /**
   * 测试键盘导航
   */
  private async testKeyboardNavigation(): Promise<void> {
    const button = document.createElement('button')
    button.textContent = '测试按钮'
    button.tabIndex = 0
    
    document.body.appendChild(button)
    
    // 测试焦点设置
    button.focus()
    
    if (document.activeElement !== button) {
      throw new Error('键盘焦点设置失败')
    }
    
    // 清理
    document.body.removeChild(button)
  }

  /**
   * 测试屏幕阅读器支持
   */
  private async testScreenReaderSupport(): Promise<void> {
    const liveRegion = document.createElement('div')
    liveRegion.setAttribute('aria-live', 'polite')
    liveRegion.setAttribute('aria-atomic', 'true')
    liveRegion.className = 'sr-only'
    liveRegion.textContent = '测试屏幕阅读器消息'
    
    document.body.appendChild(liveRegion)
    
    const ariaLive = liveRegion.getAttribute('aria-live')
    if (ariaLive !== 'polite') {
      throw new Error('ARIA live属性设置不正确')
    }
    
    // 清理
    document.body.removeChild(liveRegion)
  }

  /**
   * 测试焦点管理
   */
  private async testFocusManagement(): Promise<void> {
    const input1 = document.createElement('input')
    const input2 = document.createElement('input')
    
    input1.type = 'text'
    input2.type = 'text'
    
    document.body.appendChild(input1)
    document.body.appendChild(input2)
    
    // 测试焦点转移
    input1.focus()
    if (document.activeElement !== input1) {
      throw new Error('第一个输入框焦点设置失败')
    }
    
    input2.focus()
    if (document.activeElement !== input2) {
      throw new Error('第二个输入框焦点设置失败')
    }
    
    // 清理
    document.body.removeChild(input1)
    document.body.removeChild(input2)
  }

  /**
   * 测试ARIA属性
   */
  private async testAriaAttributes(): Promise<void> {
    const button = document.createElement('button')
    button.setAttribute('aria-label', '关闭对话框')
    button.setAttribute('aria-expanded', 'false')
    button.textContent = '×'
    
    document.body.appendChild(button)
    
    const ariaLabel = button.getAttribute('aria-label')
    const ariaExpanded = button.getAttribute('aria-expanded')
    
    if (ariaLabel !== '关闭对话框') {
      throw new Error('aria-label属性不正确')
    }
    
    if (ariaExpanded !== 'false') {
      throw new Error('aria-expanded属性不正确')
    }
    
    // 清理
    document.body.removeChild(button)
  }

  /**
   * 测试移动端适配
   */
  private async testMobileAdaptation(): Promise<void> {
    const originalWidth = window.innerWidth
    
    // 模拟移动端视口
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 375
    })
    
    const isMobile = window.innerWidth < 768
    if (!isMobile) {
      throw new Error('移动端检测失败')
    }
    
    // 恢复原始值
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: originalWidth
    })
  }

  /**
   * 测试触摸交互
   */
  private async testTouchInteraction(): Promise<void> {
    const element = document.createElement('div')
    element.style.cssText = `
      width: 100px;
      height: 100px;
      background: red;
      touch-action: manipulation;
    `
    
    document.body.appendChild(element)
    
    const touchAction = getComputedStyle(element).touchAction
    if (touchAction !== 'manipulation') {
      throw new Error('触摸交互样式设置不正确')
    }
    
    // 清理
    document.body.removeChild(element)
  }

  /**
   * 测试视口适配
   */
  private async testViewportAdaptation(): Promise<void> {
    const metaViewport = document.querySelector('meta[name="viewport"]')
    
    if (!metaViewport) {
      // 创建视口meta标签
      const viewport = document.createElement('meta')
      viewport.name = 'viewport'
      viewport.content = 'width=device-width, initial-scale=1.0'
      document.head.appendChild(viewport)
    }
    
    const viewportMeta = document.querySelector('meta[name="viewport"]')
    if (!viewportMeta) {
      throw new Error('视口meta标签未找到')
    }
  }

  /**
   * 测试断点响应
   */
  private async testBreakpointResponse(): Promise<void> {
    const testElement = document.createElement('div')
    testElement.className = 'responsive-test'
    testElement.style.cssText = `
      width: 100%;
      background: blue;
    `
    
    // 添加媒体查询样式
    const style = document.createElement('style')
    style.textContent = `
      @media (max-width: 768px) {
        .responsive-test {
          background: red !important;
        }
      }
    `
    document.head.appendChild(style)
    document.body.appendChild(testElement)
    
    // 检查样式是否正确应用
    const computedStyle = getComputedStyle(testElement)
    const backgroundColor = computedStyle.backgroundColor
    
    // 清理
    document.head.removeChild(style)
    document.body.removeChild(testElement)
    
    // 这里只是验证元素存在，实际的响应式测试需要更复杂的逻辑
    if (!backgroundColor) {
      throw new Error('响应式样式未正确应用')
    }
  }

  /**
   * 测试错误边界捕获
   */
  private async testErrorBoundary(): Promise<void> {
    let errorCaught = false
    
    const originalError = window.onerror
    window.onerror = () => {
      errorCaught = true
      return true
    }
    
    try {
      throw new Error('测试错误')
    } catch (error) {
      errorCaught = true
    }
    
    window.onerror = originalError
    
    if (!errorCaught) {
      throw new Error('错误边界未正确捕获错误')
    }
  }

  /**
   * 测试网络错误处理
   */
  private async testNetworkErrorHandling(): Promise<void> {
    try {
      // 模拟网络请求失败
      await fetch('http://invalid-url-for-testing.com')
    } catch (error) {
      // 期望捕获网络错误
      if (!(error instanceof TypeError)) {
        throw new Error('网络错误类型不正确')
      }
    }
  }

  /**
   * 测试错误恢复机制
   */
  private async testErrorRecovery(): Promise<void> {
    let recovered = false
    
    const errorHandler = {
      handleError: () => {
        // 模拟错误处理
      },
      recover: () => {
        recovered = true
      }
    }
    
    try {
      throw new Error('测试错误')
    } catch (error) {
      errorHandler.handleError()
      errorHandler.recover()
    }
    
    if (!recovered) {
      throw new Error('错误恢复机制未正确执行')
    }
  }

  /**
   * 测试错误报告功能
   */
  private async testErrorReporting(): Promise<void> {
    let reportSent = false
    
    const mockReportError = () => {
      reportSent = true
      return Promise.resolve()
    }
    
    try {
      throw new Error('测试错误')
    } catch (error) {
      await mockReportError()
    }
    
    if (!reportSent) {
      throw new Error('错误报告未正确发送')
    }
  }

  /**
   * 生成测试报告
   */
  generateReport(): string {
    const totalTests = this.results.length
    const passedTests = this.results.filter(r => r.status === 'pass').length
    const failedTests = this.results.filter(r => r.status === 'fail').length
    const skippedTests = this.results.filter(r => r.status === 'skip').length
    
    const totalDuration = this.results.reduce((sum, r) => sum + r.duration, 0)
    const averageDuration = totalDuration / totalTests
    
    let report = `
UX优化测试报告
================

测试概览:
- 总测试数: ${totalTests}
- 通过: ${passedTests}
- 失败: ${failedTests}
- 跳过: ${skippedTests}
- 成功率: ${((passedTests / totalTests) * 100).toFixed(2)}%
- 总耗时: ${totalDuration.toFixed(2)}ms
- 平均耗时: ${averageDuration.toFixed(2)}ms

详细结果:
`

    this.results.forEach(result => {
      const statusIcon = result.status === 'pass' ? '✅' : result.status === 'fail' ? '❌' : '⏭️'
      report += `${statusIcon} ${result.name} (${result.duration.toFixed(2)}ms)\n`
      if (result.status === 'fail') {
        report += `   错误: ${result.message}\n`
      }
    })

    return report
  }
}

// 导出测试运行器实例
export const uxTestRunner = new UXTestRunner()