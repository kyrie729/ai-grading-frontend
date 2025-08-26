<template>
  <div class="progress-bar" :class="{ 'is-small': size === 'small' }">
    <!-- 进度条标题和状态 -->
    <div class="progress-header" v-if="showHeader">
      <div class="progress-title">
        <span class="title-text">{{ title }}</span>
        <span class="progress-status" :class="`status-${status}`">
          {{ statusText }}
        </span>
      </div>
      <div class="progress-info">
        <span class="percentage">{{ percentage }}%</span>
        <span class="progress-detail" v-if="showDetail">
          {{ current }} / {{ total }}
        </span>
      </div>
    </div>

    <!-- 进度条主体 -->
    <div 
      class="progress-track" 
      :style="{ height: trackHeight }"
      role="progressbar"
      :aria-valuenow="ariaValueNow"
      :aria-valuemin="0"
      :aria-valuemax="100"
      :aria-valuetext="ariaValueText"
      :aria-label="title || '进度'"
    >
      <div
        class="progress-fill"
        :class="`fill-${status}`"
        :style="{
          width: `${percentage}%`,
          transition: animated ? 'width 0.3s ease' : 'none'
        }"
      >
        <div class="progress-stripe" v-if="striped && status === 'active'"></div>
      </div>
    </div>

    <!-- 详细信息 -->
    <div class="progress-footer" v-if="showFooter">
      <div class="progress-meta">
        <span v-if="speed && speed > 0" class="speed">
          {{ formatSpeed(speed) }}
        </span>
        <span v-if="remainingTime && remainingTime > 0" class="remaining-time">
          剩余时间: {{ formatTime(remainingTime) }}
        </span>
        <span v-if="elapsedTime && elapsedTime > 0" class="elapsed-time">
          已用时间: {{ formatTime(elapsedTime) }}
        </span>
      </div>
      <div class="error-message" v-if="status === 'error' && errorMessage">
        <el-icon><WarningFilled /></el-icon>
        {{ errorMessage }}
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="progress-actions" v-if="showActions">
      <el-button
        v-if="status === 'active' && pausable"
        size="small"
        @click="handlePause"
      >
        暂停
      </el-button>
      <el-button
        v-if="status === 'paused' && resumable"
        size="small"
        type="primary"
        @click="handleResume"
      >
        继续
      </el-button>
      <el-button
        v-if="(status === 'active' || status === 'paused') && cancelable"
        size="small"
        @click="handleCancel"
      >
        取消
      </el-button>
      <el-button
        v-if="status === 'error' && retryable"
        size="small"
        type="primary"
        @click="handleRetry"
      >
        重试
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'
import { WarningFilled } from '@element-plus/icons-vue'

type ProgressStatus = 'pending' | 'active' | 'success' | 'error' | 'paused'
type ProgressSize = 'default' | 'small'

interface Props {
  // 当前进度值
  current?: number
  // 总数值
  total?: number
  // 百分比（0-100）
  percentage?: number
  // 进度状态
  status?: ProgressStatus
  // 进度条标题
  title?: string
  // 尺寸
  size?: ProgressSize
  // 是否显示条纹动画
  striped?: boolean
  // 是否启用动画
  animated?: boolean
  // 是否显示头部信息
  showHeader?: boolean
  // 是否显示底部信息
  showFooter?: boolean
  // 是否显示详细数字
  showDetail?: boolean
  // 是否显示操作按钮
  showActions?: boolean
  // 传输速度（字节/秒）
  speed?: number
  // 剩余时间（秒）
  remainingTime?: number
  // 已用时间（秒）
  elapsedTime?: number
  // 错误信息
  errorMessage?: string
  // 是否可暂停
  pausable?: boolean
  // 是否可恢复
  resumable?: boolean
  // 是否可取消
  cancelable?: boolean
  // 是否可重试
  retryable?: boolean
}

interface Emits {
  (e: 'pause'): void
  (e: 'resume'): void
  (e: 'cancel'): void
  (e: 'retry'): void
  (e: 'complete'): void
  (e: 'change', value: number): void
}

const props = withDefaults(defineProps<Props>(), {
  current: 0,
  total: 100,
  percentage: 0,
  status: 'pending',
  title: '',
  size: 'default',
  striped: false,
  animated: true,
  showHeader: true,
  showFooter: false,
  showDetail: false,
  showActions: false,
  speed: 0,
  remainingTime: 0,
  elapsedTime: 0,
  errorMessage: '',
  pausable: false,
  resumable: false,
  cancelable: false,
  retryable: false
})

const emit = defineEmits<Emits>()

// 计算属性
const percentage = computed(() => {
  if (props.percentage !== undefined && props.percentage >= 0) {
    return Math.min(Math.max(props.percentage, 0), 100)
  }
  if (props.total > 0) {
    return Math.min(Math.max((props.current / props.total) * 100, 0), 100)
  }
  return 0
})

// 添加无障碍属性
const ariaValueNow = computed(() => Math.round(percentage.value))
const ariaValueText = computed(() => `${ariaValueNow.value}% 完成`)

// 添加完成事件监听
watch(percentage, (newVal, oldVal) => {
  if (newVal === 100 && oldVal < 100) {
    emit('complete')
  }
  if (newVal !== oldVal) {
    emit('change', newVal)
  }
})

const statusText = computed(() => {
  const statusMap = {
    pending: '等待中',
    active: '进行中',
    success: '已完成',
    error: '失败',
    paused: '已暂停'
  }
  return statusMap[props.status] || '未知'
})

const trackHeight = computed(() => {
  return props.size === 'small' ? '6px' : '8px'
})

// 事件处理
function handlePause() {
  emit('pause')
}

function handleResume() {
  emit('resume')
}

function handleCancel() {
  emit('cancel')
}

function handleRetry() {
  emit('retry')
}

// 工具函数
function formatSpeed(bytesPerSecond: number): string {
  if (bytesPerSecond === 0) return '0 B/s'
  
  const units = ['B/s', 'KB/s', 'MB/s', 'GB/s']
  const k = 1024
  const i = Math.floor(Math.log(bytesPerSecond) / Math.log(k))
  const value = bytesPerSecond / Math.pow(k, i)
  
  return `${value.toFixed(1)} ${units[i]}`
}

function formatTime(seconds: number): string {
  if (seconds < 60) {
    return `${Math.round(seconds)}秒`
  } else if (seconds < 3600) {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = Math.round(seconds % 60)
    return `${minutes}分${remainingSeconds}秒`
  } else {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    return `${hours}小时${minutes}分钟`
  }
}
</script>

<style scoped>
.progress-bar {
  width: 100%;
}

.progress-bar.is-small .progress-header {
  margin-bottom: 6px;
}

.progress-bar.is-small .progress-footer {
  margin-top: 6px;
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-size: 14px;
}

.progress-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.title-text {
  color: #303133;
  font-weight: 500;
}

.progress-status {
  font-size: 12px;
  padding: 2px 6px;
  border-radius: 3px;
  font-weight: normal;
}

.status-pending {
  background-color: #f4f4f5;
  color: #909399;
}

.status-active {
  background-color: #e1f3ff;
  color: #409eff;
}

.status-success {
  background-color: #f0f9ff;
  color: #67c23a;
}

.status-error {
  background-color: #fef0f0;
  color: #f56c6c;
}

.status-paused {
  background-color: #fdf6ec;
  color: #e6a23c;
}

.progress-info {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #606266;
}

.percentage {
  font-weight: 600;
  min-width: 40px;
  text-align: right;
}

.progress-detail {
  font-size: 12px;
  color: #909399;
}

.progress-track {
  width: 100%;
  background-color: #f5f7fa;
  border-radius: 4px;
  overflow: hidden;
  position: relative;
}

.progress-fill {
  height: 100%;
  border-radius: 4px;
  position: relative;
  overflow: hidden;
}

.fill-pending {
  background-color: #e4e7ed;
}

.fill-active {
  background-color: #409eff;
}

.fill-success {
  background-color: #67c23a;
}

.fill-error {
  background-color: #f56c6c;
}

.fill-paused {
  background-color: #e6a23c;
}

.progress-stripe {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: linear-gradient(
    45deg,
    rgba(255, 255, 255, 0.15) 25%,
    transparent 25%,
    transparent 50%,
    rgba(255, 255, 255, 0.15) 50%,
    rgba(255, 255, 255, 0.15) 75%,
    transparent 75%,
    transparent
  );
  background-size: 16px 16px;
  animation: progress-stripe 1s linear infinite;
}

@keyframes progress-stripe {
  0% {
    background-position: 0 0;
  }
  100% {
    background-position: 16px 0;
  }
}

.progress-footer {
  margin-top: 8px;
}

.progress-meta {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #909399;
  margin-bottom: 4px;
}

.error-message {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #f56c6c;
  margin-top: 4px;
}

.progress-actions {
  display: flex;
  gap: 8px;
  margin-top: 12px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .progress-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
  
  .progress-meta {
    flex-direction: column;
    gap: 4px;
  }
  
  .progress-actions {
    flex-wrap: wrap;
  }
}
</style>