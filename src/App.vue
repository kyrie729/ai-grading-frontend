<script setup lang="ts">
import { onMounted } from 'vue'
import MainLayout from '@/layouts/MainLayout.vue'
import { useMobileOptimization } from '@/composables/useTouch'

const { setViewport, optimizeScrolling, preventDoubleClickZoom } = useMobileOptimization()

onMounted(() => {
  // 设置移动端视口
  setViewport()

  // 优化滚动
  optimizeScrolling()

  // 防止双击缩放
  preventDoubleClickZoom()
})
</script>

<template>
  <MainLayout />
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html,
body {
  width: 100%;
  overflow-x: hidden;
}

body {
  font-family:
    -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans',
    'Helvetica Neue', sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
}

#app {
  width: 100%;
  height: 100vh;
  height: 100dvh;
  overflow: hidden;
}

/* 页面级响应式覆盖：确保各业务页面在小屏不再横向溢出 */
@media (max-width: 768px) {
  .report-page,
  .grading-page,
  .analytics-page,
  .statistics-page,
  .smart-learning-page,
  .student-detail-page,
  .upload-and-scan-page {
    padding: 12px !important;
    max-width: 100% !important;
    width: 100% !important;
    transform: none !important;
    box-sizing: border-box;
  }

  .el-pagination {
    flex-wrap: wrap;
    row-gap: 8px;
  }
}

@media (max-width: 480px) {
  .report-page,
  .grading-page,
  .analytics-page,
  .statistics-page,
  .smart-learning-page,
  .student-detail-page,
  .upload-and-scan-page {
    padding: 8px !important;
  }
}

/* 移动端优化 */
@media (max-width: 768px) {
  body {
    font-size: 14px;
    line-height: 1.4;
  }

  /* 优化触摸滚动 */
  .mobile-scroll {
    -webkit-overflow-scrolling: touch;
    overflow-scrolling: touch;
  }

  /* 优化按钮点击区域 */
  .el-button {
    min-height: 44px;
    min-width: 44px;
  }

  /* 优化输入框 */
  .el-input__inner {
    min-height: 44px;
  }

  /* 优化表格 */
  .el-table {
    font-size: 12px;
  }

  .el-table .el-table__cell {
    padding: 8px 4px;
  }

  /* 优化对话框 */
  .el-dialog {
    margin: 0 !important;
    max-height: 100vh;
    overflow-y: auto;
  }

  .el-dialog__body {
    max-height: calc(100vh - 120px);
    overflow-y: auto;
  }
}

/* 平板适配 */
@media (min-width: 769px) and (max-width: 992px) {
  body {
    font-size: 15px;
  }

  .el-button {
    min-height: 40px;
  }

  .el-input__inner {
    min-height: 40px;
  }
}

/* 高分辨率屏幕优化 */
@media (-webkit-min-device-pixel-ratio: 2), (min-resolution: 192dpi) {
  body {
    -webkit-font-smoothing: antialiased;
  }
}

/* 横屏适配 */
@media (max-width: 768px) and (orientation: landscape) {
  .el-dialog {
    width: 90% !important;
    max-width: 600px;
  }
}

/* 无障碍优化 */
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}

/* 暗色模式支持 */
@media (prefers-color-scheme: dark) {
  /* 可以在这里添加暗色模式样式 */
}
</style>
