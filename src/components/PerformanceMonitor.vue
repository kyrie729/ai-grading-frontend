<template>
  <div v-if="showMonitor" class="performance-monitor">
    <div class="monitor-header">
      <h4>性能监控</h4>
      <el-button 
        size="small" 
        text 
        @click="toggleMonitor"
        :icon="isExpanded ? 'ArrowUp' : 'ArrowDown'"
      />
    </div>
    
    <div v-show="isExpanded" class="monitor-content">
      <!-- 页面性能指标 -->
      <div class="metric-section">
        <h5>页面性能</h5>
        <div class="metrics-grid">
          <div class="metric-item">
            <span class="metric-label">FCP</span>
            <span class="metric-value" :class="getPerformanceClass(metrics.fcp)">
              {{ formatTime(metrics.fcp) }}
            </span>
          </div>
          <div class="metric-item">
            <span class="metric-label">LCP</span>
            <span class="metric-value" :class="getPerformanceClass(metrics.lcp)">
              {{ formatTime(metrics.lcp) }}
            </span>
          </div>
          <div class="metric-item">
            <span class="metric-label">FID</span>
            <span class="metric-value" :class="getPerformanceClass(metrics.fid, 'interaction')">
              {{ formatTime(metrics.fid) }}
            </span>
          </div>
          <div class="metric-item">
            <span class="metric-label">CLS</span>
            <span class="metric-value" :class="getPerformanceClass(metrics.cls, 'layout')">
              {{ metrics.cls.toFixed(3) }}
            </span>
          </div>
        </div>
      </div>

      <!-- 内存使用情况 -->
      <div class="metric-section" v-if="memoryInfo">
        <h5>内存使用</h5>
        <div class="memory-info">
          <div class="memory-bar">
            <div 
              class="memory-used" 
              :style="{ width: `${memoryUsagePercent}%` }"
            ></div>
          </div>
          <div class="memory-text">
            {{ formatBytes(memoryInfo.usedJSHeapSize) }} / 
            {{ formatBytes(memoryInfo.totalJSHeapSize) }}
            ({{ memoryUsagePercent.toFixed(1) }}%)
          </div>
        </div>
      </div>

      <!-- 网络状态 -->
      <div class="metric-section">
        <h5>网络状态</h5>
        <div class="network-info">
          <div class="network-item">
            <span class="network-label">连接类型:</span>
            <span class="network-value">{{ networkInfo.effectiveType || 'unknown' }}</span>
          </div>
          <div class="network-item">
            <span class="network-label">下行速度:</span>
            <span class="network-value">{{ networkInfo.downlink || 'unknown' }} Mbps</span>
          </div>
          <div class="network-item">
            <span class="network-label">RTT:</span>
            <span class="network-value">{{ networkInfo.rtt || 'unknown' }} ms</span>
          </div>
        </div>
      </div>

      <!-- 资源加载统计 -->
      <div class="metric-section">
        <h5>资源统计</h5>
        <div class="resource-stats">
          <div class="stat-item">
            <span class="stat-label">总请求:</span>
            <span class="stat-value">{{ resourceStats.total }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">成功:</span>
            <span class="stat-value success">{{ resourceStats.success }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">失败:</span>
            <span class="stat-value error">{{ resourceStats.failed }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">缓存命中:</span>
            <span class="stat-value">{{ resourceStats.cached }}</span>
          </div>
        </div>
      </div>

      <!-- 用户交互统计 -->
      <div class="metric-section">
        <h5>用户交互</h5>
        <div class="interaction-stats">
          <div class="interaction-item">
            <span class="interaction-label">点击次数:</span>
            <span class="interaction-value">{{ interactionStats.clicks }}</span>
          </div>
          <div class="interaction-item">
            <span class="interaction-label">滚动次数:</span>
            <span class="interaction-value">{{ interactionStats.scrolls }}</span>
          </div>
          <div class="interaction-item">
            <span class="interaction-label">按键次数:</span>
            <span class="interaction-value">{{ interactionStats.keystrokes }}</span>
          </div>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div class="monitor-actions">
        <el-button size="small" @click="exportReport">导出报告</el-button>
        <el-button size="small" @click="clearStats">清除统计</el-button>
        <el-button size="small" @click="refreshMetrics">刷新</el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'

interface Props {
  enabled?: boolean
  autoUpdate?: boolean
  updateInterval?: number
}

const props = withDefaults(defineProps<Props>(), {
  enabled: import.meta.env.DEV,
  autoUpdate: true,
  updateInterval: 5000
})

// 显示控制
const showMonitor = ref(props.enabled)
const isExpanded = ref(false)

// 性能指标
const metrics = ref({
  fcp: 0, // First Contentful Paint
  lcp: 0, // Largest Contentful Paint
  fid: 0, // First Input Delay
  cls: 0, // Cumulative Layout Shift
  ttfb: 0 // Time to First Byte
})

// 内存信息
const memoryInfo = ref<any>(null)

// 网络信息
const networkInfo = ref<any>({})

// 资源统计
const resourceStats = ref({
  total: 0,
  success: 0,
  failed: 0,
  cached: 0
})

// 用户交互统计
const interactionStats = ref({
  clicks: 0,
  scrolls: 0,
  keystrokes: 0
})

// 更新定时器
let updateTimer: number | null = null

// 计算内存使用百分比
const memoryUsagePercent = computed(() => {
  if (!memoryInfo.value) return 0
  return (memoryInfo.value.usedJSHeapSize / memoryInfo.value.totalJSHeapSize) * 100
})

// 获取性能等级样式类
const getPerformanceClass = (value: number, type: 'paint' | 'interaction' | 'layout' = 'paint') => {
  if (value === 0) return 'unknown'
  
  switch (type) {
    case 'paint':
      if (value < 1800) return 'good'
      if (value < 3000) return 'needs-improvement'
      return 'poor'
    case 'interaction':
      if (value < 100) return 'good'
      if (value < 300) return 'needs-improvement'
      return 'poor'
    case 'layout':
      if (value < 0.1) return 'good'
      if (value < 0.25) return 'needs-improvement'
      return 'poor'
    default:
      return 'unknown'
  }
}

// 格式化时间
const formatTime = (ms: number) => {
  if (ms === 0) return '-'
  if (ms < 1000) return `${Math.round(ms)}ms`
  return `${(ms / 1000).toFixed(2)}s`
}

// 格式化字节
const formatBytes = (bytes: number) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`
}

// 切换监控器显示
const toggleMonitor = () => {
  isExpanded.value = !isExpanded.value
}

// 收集性能指标
const collectMetrics = () => {
  // 收集Core Web Vitals
  if ('web-vital' in window) {
    // 这里可以集成web-vitals库
  }

  // 收集Navigation Timing API数据
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
  if (navigation) {
    metrics.value.ttfb = navigation.responseStart - navigation.requestStart
  }

  // 收集Paint Timing API数据
  const paintEntries = performance.getEntriesByType('paint')
  paintEntries.forEach(entry => {
    if (entry.name === 'first-contentful-paint') {
      metrics.value.fcp = entry.startTime
    }
  })

  // 收集内存信息
  if ('memory' in performance) {
    memoryInfo.value = (performance as any).memory
  }

  // 收集网络信息
  if ('connection' in navigator) {
    const connection = (navigator as any).connection
    networkInfo.value = {
      effectiveType: connection.effectiveType,
      downlink: connection.downlink,
      rtt: connection.rtt
    }
  }

  // 收集资源统计
  const resources = performance.getEntriesByType('resource')
  resourceStats.value = {
    total: resources.length,
    success: resources.filter(r => (r as any).transferSize > 0).length,
    failed: resources.filter(r => (r as any).transferSize === 0).length,
    cached: resources.filter(r => (r as any).transferSize === 0 && (r as any).decodedBodySize > 0).length
  }
}

// 监听用户交互
const trackInteractions = () => {
  document.addEventListener('click', () => {
    interactionStats.value.clicks++
  })

  document.addEventListener('scroll', () => {
    interactionStats.value.scrolls++
  }, { passive: true })

  document.addEventListener('keydown', () => {
    interactionStats.value.keystrokes++
  })
}

// 刷新指标
const refreshMetrics = () => {
  collectMetrics()
  ElMessage.success('性能指标已刷新')
}

// 清除统计
const clearStats = () => {
  interactionStats.value = {
    clicks: 0,
    scrolls: 0,
    keystrokes: 0
  }
  ElMessage.success('统计数据已清除')
}

// 导出报告
const exportReport = () => {
  const report = {
    timestamp: new Date().toISOString(),
    url: window.location.href,
    userAgent: navigator.userAgent,
    metrics: metrics.value,
    memory: memoryInfo.value,
    network: networkInfo.value,
    resources: resourceStats.value,
    interactions: interactionStats.value,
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

  ElMessage.success('性能报告已导出')
}

// 启动自动更新
const startAutoUpdate = () => {
  if (props.autoUpdate && updateTimer === null) {
    updateTimer = setInterval(collectMetrics, props.updateInterval)
  }
}

// 停止自动更新
const stopAutoUpdate = () => {
  if (updateTimer !== null) {
    clearInterval(updateTimer)
    updateTimer = null
  }
}

onMounted(() => {
  if (showMonitor.value) {
    collectMetrics()
    trackInteractions()
    startAutoUpdate()
  }
})

onUnmounted(() => {
  stopAutoUpdate()
})
</script>

<style scoped>
.performance-monitor {
  position: fixed;
  top: 20px;
  right: 20px;
  width: 320px;
  background: white;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  z-index: 9998;
  font-size: 12px;
}

.monitor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #ebeef5;
  background: #f5f7fa;
  border-radius: 8px 8px 0 0;
}

.monitor-header h4 {
  margin: 0;
  font-size: 14px;
  color: #303133;
}

.monitor-content {
  padding: 16px;
  max-height: 500px;
  overflow-y: auto;
}

.metric-section {
  margin-bottom: 16px;
}

.metric-section h5 {
  margin: 0 0 8px 0;
  font-size: 13px;
  color: #606266;
  font-weight: 600;
}

.metrics-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.metric-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 8px;
  background: #f8f9fa;
  border-radius: 4px;
}

.metric-label {
  font-weight: 500;
  color: #909399;
}

.metric-value {
  font-weight: 600;
  font-family: monospace;
}

.metric-value.good {
  color: #67c23a;
}

.metric-value.needs-improvement {
  color: #e6a23c;
}

.metric-value.poor {
  color: #f56c6c;
}

.metric-value.unknown {
  color: #909399;
}

.memory-info {
  padding: 8px;
  background: #f8f9fa;
  border-radius: 4px;
}

.memory-bar {
  width: 100%;
  height: 6px;
  background: #e4e7ed;
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: 6px;
}

.memory-used {
  height: 100%;
  background: linear-gradient(90deg, #67c23a, #e6a23c, #f56c6c);
  transition: width 0.3s ease;
}

.memory-text {
  font-size: 11px;
  color: #606266;
  text-align: center;
}

.network-info,
.resource-stats,
.interaction-stats {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.network-item,
.stat-item,
.interaction-item {
  display: flex;
  justify-content: space-between;
  padding: 4px 8px;
  background: #f8f9fa;
  border-radius: 4px;
}

.network-label,
.stat-label,
.interaction-label {
  color: #909399;
}

.network-value,
.stat-value,
.interaction-value {
  font-weight: 500;
  font-family: monospace;
}

.stat-value.success {
  color: #67c23a;
}

.stat-value.error {
  color: #f56c6c;
}

.monitor-actions {
  display: flex;
  gap: 8px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
}

.monitor-actions .el-button {
  flex: 1;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .performance-monitor {
    position: relative;
    top: auto;
    right: auto;
    width: 100%;
    margin: 16px;
    border-radius: 4px;
  }
  
  .metrics-grid {
    grid-template-columns: 1fr;
  }
  
  .monitor-actions {
    flex-direction: column;
  }
}

/* 暗色模式支持 */
@media (prefers-color-scheme: dark) {
  .performance-monitor {
    background: #1d1e1f;
    border-color: #4c4d4f;
  }
  
  .monitor-header {
    background: #2d2e2f;
    border-color: #4c4d4f;
  }
  
  .monitor-header h4 {
    color: #e5eaf3;
  }
  
  .metric-section h5 {
    color: #a3a6ad;
  }
  
  .metric-item,
  .memory-info,
  .network-item,
  .stat-item,
  .interaction-item {
    background: #2d2e2f;
  }
  
  .memory-bar {
    background: #4c4d4f;
  }
}
</style>