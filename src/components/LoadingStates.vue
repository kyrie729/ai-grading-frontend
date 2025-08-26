<template>
  <div class="loading-states">
    <!-- 全局加载遮罩 -->
    <div v-if="globalLoading" class="global-loading-overlay">
      <div class="loading-content">
        <div class="loading-spinner">
          <div class="spinner-ring"></div>
        </div>
        <div class="loading-text">{{ loadingText }}</div>
        <div v-if="showProgress" class="loading-progress">
          <div class="progress-bar">
            <div 
              class="progress-fill" 
              :style="{ width: `${progress}%` }"
            ></div>
          </div>
          <div class="progress-text">{{ progress }}%</div>
        </div>
      </div>
    </div>

    <!-- 骨架屏加载 -->
    <div v-if="showSkeleton" class="skeleton-loading">
      <div class="skeleton-header">
        <div class="skeleton-avatar"></div>
        <div class="skeleton-info">
          <div class="skeleton-line skeleton-title"></div>
          <div class="skeleton-line skeleton-subtitle"></div>
        </div>
      </div>
      <div class="skeleton-content">
        <div class="skeleton-line" v-for="i in 5" :key="i"></div>
      </div>
    </div>

    <!-- 内容加载状态 -->
    <div v-if="showContentLoading" class="content-loading">
      <div class="loading-dots">
        <span class="dot" v-for="i in 3" :key="i"></span>
      </div>
      <div class="loading-message">{{ contentLoadingText }}</div>
    </div>

    <!-- 空状态 -->
    <div v-if="showEmpty" class="empty-state">
      <div class="empty-icon">
        <el-icon size="64"><Document /></el-icon>
      </div>
      <div class="empty-title">{{ emptyTitle }}</div>
      <div class="empty-description">{{ emptyDescription }}</div>
      <el-button v-if="emptyAction" type="primary" @click="emptyAction.handler">
        {{ emptyAction.text }}
      </el-button>
    </div>

    <!-- 错误状态 -->
    <div v-if="showError" class="error-state">
      <div class="error-icon">
        <el-icon size="64" color="#f56c6c"><Warning /></el-icon>
      </div>
      <div class="error-title">{{ errorTitle }}</div>
      <div class="error-description">{{ errorDescription }}</div>
      <div class="error-actions">
        <el-button @click="retryAction" v-if="retryAction">重试</el-button>
        <el-button type="primary" @click="backAction" v-if="backAction">返回</el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Document, Warning } from '@element-plus/icons-vue'

interface Props {
  // 全局加载
  globalLoading?: boolean
  loadingText?: string
  showProgress?: boolean
  progress?: number
  
  // 骨架屏
  showSkeleton?: boolean
  
  // 内容加载
  showContentLoading?: boolean
  contentLoadingText?: string
  
  // 空状态
  showEmpty?: boolean
  emptyTitle?: string
  emptyDescription?: string
  emptyAction?: {
    text: string
    handler: () => void
  }
  
  // 错误状态
  showError?: boolean
  errorTitle?: string
  errorDescription?: string
  retryAction?: () => void
  backAction?: () => void
}

const props = withDefaults(defineProps<Props>(), {
  globalLoading: false,
  loadingText: '加载中...',
  showProgress: false,
  progress: 0,
  showSkeleton: false,
  showContentLoading: false,
  contentLoadingText: '正在加载内容...',
  showEmpty: false,
  emptyTitle: '暂无数据',
  emptyDescription: '当前没有可显示的内容',
  showError: false,
  errorTitle: '加载失败',
  errorDescription: '请检查网络连接后重试'
})

// 计算是否显示任何加载状态
const hasAnyLoadingState = computed(() => {
  return props.globalLoading || 
         props.showSkeleton || 
         props.showContentLoading || 
         props.showEmpty || 
         props.showError
})
</script>

<style scoped>
.loading-states {
  position: relative;
  width: 100%;
  height: 100%;
}

/* 全局加载遮罩 */
.global-loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  backdrop-filter: blur(2px);
}

.loading-content {
  text-align: center;
  padding: 2rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  max-width: 300px;
}

.loading-spinner {
  margin-bottom: 1rem;
}

.spinner-ring {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #409eff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-text {
  font-size: 16px;
  color: #606266;
  margin-bottom: 1rem;
}

.loading-progress {
  width: 100%;
}

.progress-bar {
  width: 100%;
  height: 6px;
  background: #f5f7fa;
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: 0.5rem;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #409eff, #67c23a);
  border-radius: 3px;
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 14px;
  color: #909399;
}

/* 骨架屏加载 */
.skeleton-loading {
  padding: 1rem;
  animation: pulse 1.5s ease-in-out infinite;
}

.skeleton-header {
  display: flex;
  align-items: center;
  margin-bottom: 1rem;
}

.skeleton-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #f0f0f0;
  margin-right: 1rem;
}

.skeleton-info {
  flex: 1;
}

.skeleton-line {
  height: 16px;
  background: #f0f0f0;
  border-radius: 4px;
  margin-bottom: 0.5rem;
}

.skeleton-title {
  width: 60%;
  height: 20px;
}

.skeleton-subtitle {
  width: 40%;
}

.skeleton-content .skeleton-line {
  width: 100%;
}

.skeleton-content .skeleton-line:nth-child(odd) {
  width: 95%;
}

.skeleton-content .skeleton-line:nth-child(even) {
  width: 85%;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

/* 内容加载状态 */
.content-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem;
  text-align: center;
}

.loading-dots {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #409eff;
  animation: bounce 1.4s ease-in-out infinite both;
}

.dot:nth-child(1) { animation-delay: -0.32s; }
.dot:nth-child(2) { animation-delay: -0.16s; }

@keyframes bounce {
  0%, 80%, 100% {
    transform: scale(0);
  }
  40% {
    transform: scale(1);
  }
}

.loading-message {
  font-size: 16px;
  color: #606266;
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
  text-align: center;
  color: #909399;
}

.empty-icon {
  margin-bottom: 1rem;
  opacity: 0.6;
}

.empty-title {
  font-size: 18px;
  font-weight: 500;
  margin-bottom: 0.5rem;
  color: #606266;
}

.empty-description {
  font-size: 14px;
  margin-bottom: 2rem;
  max-width: 300px;
  line-height: 1.5;
}

/* 错误状态 */
.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
  text-align: center;
}

.error-icon {
  margin-bottom: 1rem;
}

.error-title {
  font-size: 18px;
  font-weight: 500;
  margin-bottom: 0.5rem;
  color: #f56c6c;
}

.error-description {
  font-size: 14px;
  color: #909399;
  margin-bottom: 2rem;
  max-width: 300px;
  line-height: 1.5;
}

.error-actions {
  display: flex;
  gap: 1rem;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .loading-content {
    max-width: 280px;
    padding: 1.5rem;
  }
  
  .empty-state,
  .error-state {
    padding: 3rem 1rem;
  }
  
  .empty-title,
  .error-title {
    font-size: 16px;
  }
  
  .empty-description,
  .error-description {
    font-size: 13px;
  }
  
  .error-actions {
    flex-direction: column;
    width: 100%;
    max-width: 200px;
  }
}

/* 无障碍优化 */
@media (prefers-reduced-motion: reduce) {
  .spinner-ring,
  .skeleton-loading,
  .dot {
    animation: none;
  }
  
  .progress-fill {
    transition: none;
  }
}

/* 高对比度模式 */
@media (prefers-contrast: high) {
  .global-loading-overlay {
    background: rgba(0, 0, 0, 0.8);
  }
  
  .loading-content {
    border: 2px solid #000;
  }
  
  .spinner-ring {
    border-top-color: #000;
  }
}
</style>