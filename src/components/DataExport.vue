<template>
  <div class="data-export">
    <el-dropdown @command="handleExport">
      <el-button type="primary" :loading="isExporting">
        <el-icon><Download /></el-icon>
        导出数据
        <el-icon class="el-icon--right"><arrow-down /></el-icon>
      </el-button>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item command="excel">
            <el-icon><Document /></el-icon>
            导出为 Excel
          </el-dropdown-item>
          <el-dropdown-item command="csv">
            <el-icon><Tickets /></el-icon>
            导出为 CSV
          </el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>

    <!-- 导出进度对话框 -->
    <el-dialog
      v-model="showProgressDialog"
      title="导出进度"
      width="400px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
    >
      <div class="export-progress">
        <el-progress
          :percentage="exportProgress"
          :status="exportStatus"
          :stroke-width="8"
        />
        <p class="progress-text">{{ progressText }}</p>
      </div>
      <template #footer>
        <el-button
          v-if="exportStatus === 'success'"
          type="primary"
          @click="handleDownload"
        >
          下载文件
        </el-button>
        <el-button @click="showProgressDialog = false">
          {{ exportStatus === 'success' ? '关闭' : '取消' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Download, ArrowDown, Document, Tickets } from '@element-plus/icons-vue'
import { analyticsAPI } from '@/api/analytics'
import type { AnalyticsParams } from '@/types'

interface Props {
  params: AnalyticsParams
  filename?: string
}

const props = withDefaults(defineProps<Props>(), {
  filename: 'analytics-data',
})

// 响应式数据
const isExporting = ref(false)
const showProgressDialog = ref(false)
const exportProgress = ref(0)
const exportStatus = ref<'success' | 'exception' | undefined>()
const exportedBlob = ref<Blob | null>(null)
const exportFormat = ref<'excel' | 'csv'>('excel')

// 计算属性
const progressText = computed(() => {
  if (exportStatus.value === 'success') {
    return '导出完成！'
  } else if (exportStatus.value === 'exception') {
    return '导出失败，请重试'
  } else if (exportProgress.value === 0) {
    return '准备导出...'
  } else if (exportProgress.value < 50) {
    return '正在处理数据...'
  } else if (exportProgress.value < 90) {
    return '正在生成文件...'
  } else {
    return '即将完成...'
  }
})

// 方法
async function handleExport(command: 'excel' | 'csv') {
  exportFormat.value = command
  isExporting.value = true
  showProgressDialog.value = true
  exportProgress.value = 0
  exportStatus.value = undefined
  exportedBlob.value = null

  try {
    // 模拟进度更新
    const progressInterval = setInterval(() => {
      if (exportProgress.value < 90) {
        exportProgress.value += Math.random() * 20
      }
    }, 200)

    // 调用导出API
    const blob = await analyticsAPI.exportAnalyticsData(props.params, command)
    
    clearInterval(progressInterval)
    exportProgress.value = 100
    exportStatus.value = 'success'
    exportedBlob.value = blob

    ElMessage.success(`${command.toUpperCase()} 文件导出成功`)
  } catch (error) {
    console.error('导出失败:', error)
    exportProgress.value = 100
    exportStatus.value = 'exception'
    ElMessage.error('导出失败，请重试')
  } finally {
    isExporting.value = false
  }
}

function handleDownload() {
  if (!exportedBlob.value) return

  const url = URL.createObjectURL(exportedBlob.value)
  const link = document.createElement('a')
  link.href = url
  
  const timestamp = new Date().toISOString().split('T')[0]
  const extension = exportFormat.value === 'excel' ? 'xlsx' : 'csv'
  link.download = `${props.filename}-${timestamp}.${extension}`
  
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)

  showProgressDialog.value = false
  ElMessage.success('文件下载完成')
}
</script>

<style scoped>
.data-export {
  display: inline-block;
}

.export-progress {
  text-align: center;
  padding: 20px 0;
}

.progress-text {
  margin-top: 16px;
  color: #606266;
  font-size: 14px;
}
</style>