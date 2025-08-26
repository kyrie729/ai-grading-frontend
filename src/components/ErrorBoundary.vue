<template>
  <div v-if="hasError" class="error-boundary">
    <div class="error-boundary-content">
      <!-- 错误图标 -->
      <div class="error-boundary-icon">
        <el-icon size="64" color="var(--el-color-danger)">
          <WarningFilled />
        </el-icon>
      </div>

      <!-- 错误标题 -->
      <h2 class="error-boundary-title">
        {{ errorTitle }}
      </h2>

      <!-- 错误描述 -->
      <p class="error-boundary-description">
        {{ errorDescription }}
      </p>

      <!-- 错误详情（开发环境显示） -->
      <div
        v-if="showDetails && errorDetails"
        class="error-boundary-details"
      >
        <el-collapse>
          <el-collapse-item title="错误详情" name="details">
            <div class="error-details-content">
              <div class="error-detail-item">
                <strong>错误代码:</strong>
                <code>{{ errorDetails.code }}</code>
              </div>
              <div class="error-detail-item">
                <strong>错误消息:</strong>
                <code>{{ errorDetails.message }}</code>
              </div>
              <div class="error-detail-item">
                <strong>发生时间:</strong>
                <code>{{ formatTime(errorDetails.timestamp) }}</code>
              </div>
              <div v-if="errorDetails.stack" class="error-detail-item">
                <strong>错误堆栈:</strong>
                <pre class="error-stack">{{ errorDetails.stack }}</pre>
              </div>
              <div v-if="errorDetails.details" class="error-detail-item">
                <strong>附加信息:</strong>
                <pre class="error-details-json">{{ JSON.stringify(errorDetails.details, null, 2) }}</pre>
              </div>
            </div>
          </el-collapse-item>
        </el-collapse>
      </div>

      <!-- 操作按钮 -->
      <div class="error-boundary-actions">
        <el-button
          type="primary"
          @click="retry"
        >
          <el-icon><Refresh /></el-icon>
          重试
        </el-button>
        
        <el-button
          @click="goHome"
        >
          <el-icon><HomeFilled /></el-icon>
          返回首页
        </el-button>

        <el-button
          v-if="showReportButton"
          @click="reportError"
        >
          <el-icon><Warning /></el-icon>
          报告问题
        </el-button>

        <el-button
          v-if="showDetails"
          @click="copyErrorInfo"
        >
          <el-icon><CopyDocument /></el-icon>
          复制错误信息
        </el-button>
      </div>

      <!-- 建议操作 -->
      <div class="error-boundary-suggestions">
        <h4>您可以尝试以下操作:</h4>
        <ul>
          <li>刷新页面重新加载</li>
          <li>检查网络连接是否正常</li>
          <li>清除浏览器缓存和Cookie</li>
          <li>如果问题持续存在，请联系技术支持</li>
        </ul>
      </div>
    </div>
  </div>

  <!-- 正常内容 -->
  <slot v-else></slot>
</template>

<script setup lang="ts">
import { ref, computed, onErrorCaptured } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  WarningFilled,
  Refresh,
  HomeFilled,
  Warning,
  CopyDocument
} from '@element-plus/icons-vue'
import { handleError, createAppError, type ErrorHandlerOptions } from '@/utils/errorHandler'
import type { AppError } from '@/types'

interface ErrorBoundaryProps {
  // 是否显示错误详情
  showDetails?: boolean
  // 是否显示报告按钮
  showReportButton?: boolean
  // 自定义错误标题
  customTitle?: string
  // 自定义错误描述
  customDescription?: string
  // 错误处理选项
  errorHandlerOptions?: ErrorHandlerOptions
  // 重试回调
  onRetry?: () => void
  // 错误回调
  onError?: (error: AppError) => void
}

interface ErrorBoundaryEmits {
  (e: 'error', error: AppError): void
  (e: 'retry'): void
}

const props = withDefaults(defineProps<ErrorBoundaryProps>(), {
  showDetails: import.meta.env.DEV,
  showReportButton: true,
  customTitle: '',
  customDescription: '',
  errorHandlerOptions: () => ({})
})

const emit = defineEmits<ErrorBoundaryEmits>()

const router = useRouter()

// 错误状态
const hasError = ref(false)
const errorDetails = ref<AppError | null>(null)

// 计算属性
const errorTitle = computed(() => {
  if (props.customTitle) {
    return props.customTitle
  }
  
  if (errorDetails.value) {
    switch (errorDetails.value.code) {
      case 'NETWORK_ERROR':
        return '网络连接错误'
      case 'UPLOAD_FAILED':
        return '文件上传失败'
      case 'GRADING_FAILED':
        return 'AI批改失败'
      case 'EXPORT_FAILED':
        return '报告导出失败'
      default:
        return '应用程序错误'
    }
  }
  
  return '出现了一些问题'
})

const errorDescription = computed(() => {
  if (props.customDescription) {
    return props.customDescription
  }
  
  if (errorDetails.value) {
    return errorDetails.value.message || '应用程序遇到了意外错误，我们正在努力解决这个问题。'
  }
  
  return '应用程序遇到了意外错误，请稍后重试。'
})

// 错误捕获
onErrorCaptured((error: Error, instance, info) => {
  const appError = createAppError(
    'VUE_ERROR_BOUNDARY',
    error.message,
    {
      componentName: instance?.$?.type?.name || 'Unknown',
      errorInfo: info,
      stack: error.stack,
      props: instance?.$?.props
    }
  )

  captureError(appError)
  
  // 阻止错误继续传播
  return false
})

// 捕获错误
const captureError = (error: AppError) => {
  hasError.value = true
  errorDetails.value = error

  // 处理错误
  handleError(error, {
    showMessage: false, // 不显示消息，由错误边界处理
    showNotification: false,
    ...props.errorHandlerOptions
  })

  // 触发事件
  emit('error', error)
  props.onError?.(error)
}

// 重试
const retry = () => {
  hasError.value = false
  errorDetails.value = null
  
  emit('retry')
  
  if (props.onRetry) {
    try {
      props.onRetry()
    } catch (error) {
      captureError(createAppError(
        'RETRY_FAILED',
        '重试失败',
        error
      ))
    }
  } else {
    // 默认重试：重新加载页面
    window.location.reload()
  }
}

// 返回首页
const goHome = () => {
  router.push('/')
}

// 报告错误
const reportError = () => {
  if (!errorDetails.value) return

  // 这里可以集成错误报告服务
  ElMessage.success('错误报告已提交，感谢您的反馈！')
  
  // 可以打开邮件客户端或错误报告表单
  const subject = encodeURIComponent(`错误报告: ${errorDetails.value.code}`)
  const body = encodeURIComponent(`
错误代码: ${errorDetails.value.code}
错误消息: ${errorDetails.value.message}
发生时间: ${errorDetails.value.timestamp.toISOString()}
页面URL: ${window.location.href}
用户代理: ${navigator.userAgent}

请描述您在遇到此错误时正在执行的操作:


附加信息:
${JSON.stringify(errorDetails.value.details, null, 2)}
  `)
  
  window.open(`mailto:support@example.com?subject=${subject}&body=${body}`)
}

// 复制错误信息
const copyErrorInfo = async () => {
  if (!errorDetails.value) return

  const errorInfo = {
    code: errorDetails.value.code,
    message: errorDetails.value.message,
    timestamp: errorDetails.value.timestamp.toISOString(),
    url: window.location.href,
    userAgent: navigator.userAgent,
    details: errorDetails.value.details,
    stack: errorDetails.value.stack
  }

  try {
    await navigator.clipboard.writeText(JSON.stringify(errorInfo, null, 2))
    ElMessage.success('错误信息已复制到剪贴板')
  } catch (error) {
    ElMessage.error('复制失败，请手动选择文本复制')
  }
}

// 格式化时间
const formatTime = (date: Date) => {
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

// 暴露方法给父组件
defineExpose({
  captureError,
  retry,
  clearError: () => {
    hasError.value = false
    errorDetails.value = null
  }
})
</script>

<style scoped>
.error-boundary {
  min-height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  background-color: var(--el-fill-color-lighter);
}

.error-boundary-content {
  max-width: 600px;
  text-align: center;
  background: white;
  border-radius: 8px;
  padding: 40px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.error-boundary-icon {
  margin-bottom: 24px;
}

.error-boundary-title {
  font-size: 24px;
  font-weight: 600;
  color: var(--el-text-color-primary);
  margin: 0 0 16px 0;
}

.error-boundary-description {
  font-size: 16px;
  color: var(--el-text-color-regular);
  margin: 0 0 32px 0;
  line-height: 1.6;
}

.error-boundary-details {
  margin: 24px 0;
  text-align: left;
}

.error-details-content {
  font-size: 14px;
}

.error-detail-item {
  margin-bottom: 12px;
}

.error-detail-item strong {
  display: inline-block;
  width: 80px;
  color: var(--el-text-color-primary);
}

.error-detail-item code {
  background: var(--el-fill-color-light);
  padding: 2px 6px;
  border-radius: 4px;
  font-family: 'Courier New', monospace;
  font-size: 12px;
}

.error-stack,
.error-details-json {
  background: var(--el-fill-color-light);
  padding: 12px;
  border-radius: 4px;
  font-family: 'Courier New', monospace;
  font-size: 12px;
  line-height: 1.4;
  overflow-x: auto;
  white-space: pre-wrap;
  word-break: break-all;
  max-height: 200px;
  overflow-y: auto;
}

.error-boundary-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
  flex-wrap: wrap;
  margin-bottom: 32px;
}

.error-boundary-suggestions {
  text-align: left;
  background: var(--el-fill-color-lighter);
  padding: 20px;
  border-radius: 6px;
  border-left: 4px solid var(--el-color-primary);
}

.error-boundary-suggestions h4 {
  margin: 0 0 12px 0;
  color: var(--el-text-color-primary);
  font-size: 14px;
}

.error-boundary-suggestions ul {
  margin: 0;
  padding-left: 20px;
  color: var(--el-text-color-regular);
  font-size: 14px;
  line-height: 1.6;
}

.error-boundary-suggestions li {
  margin-bottom: 4px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .error-boundary {
    padding: 20px 10px;
  }
  
  .error-boundary-content {
    padding: 24px 20px;
  }
  
  .error-boundary-title {
    font-size: 20px;
  }
  
  .error-boundary-description {
    font-size: 14px;
  }
  
  .error-boundary-actions {
    flex-direction: column;
    align-items: center;
  }
  
  .error-boundary-actions .el-button {
    width: 100%;
    max-width: 200px;
  }
}
</style>