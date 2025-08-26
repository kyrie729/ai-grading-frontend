<template>
  <div class="scan-page">
    <!-- 页面头部 -->
    <div class="page-header">

      <div class="header-actions">
        <el-select
          v-model="selectedScene"
          placeholder="请选择场景"
          size="small"
          class="scene-select"
          style="width: 200px; margin-right: 16px;"
        >
          <el-option
            label="印刷题+手写答案"
            value="print-handwritten"
          />
          <el-option
            label="印刷题+单面手写答题卡"
            value="print-single-handwritten"
          />
          <el-option
            label="印刷题+双面手写答题卡"
            value="print-double-handwritten"
          />
          <el-option
            label="电子版"
            value="digital"
          />
        </el-select>
      </div>
    </div>

    <!-- 主要内容区域 -->
    <el-row :gutter="20">
      <!-- 左侧：上传区域 -->
      <el-col :span="isMobile ? 24 : 12">
        <el-card class="upload-section custom-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span>上传文件</span>
            </div>
          </template>
          <div class="upload-container" @drop="handleDrop" @dragover="handleDragOver">
            <input
              type="file"
              ref="fileInput"
              multiple
              accept=".png,.jpg,.jpeg,.webp,.tif,.ofd,.pdf,.doc,.docx,.txt,.ppt"
              style="display: none"
              @change="handleFileSelect"
            />
            <div class="upload-placeholder">
              <el-icon class="placeholder-icon"><Camera /></el-icon>
              <p>点击上传或拖拽文件到此处</p>
              <p class="hint">支持 PNG、JPG、JPEG、WEBP、TIF、OFD、PDF、DOC、DOCX、TXT、PPT 等格式</p>
              <p v-if="selectedFiles.length > 0" class="selected-files">
                已选择 {{ selectedFiles.length }} 个文件
              </p>
            </div>
            <div class="upload-footer">
              <el-button
                type="primary"
                @click="$refs.fileInput.click()"
                class="ai-button large"
                :disabled="isUploading"
              >
                选择文件
              </el-button>
              <el-button
                type="success"
                @click="handleUploadClick"
                class="ai-button large"
                :loading="isUploading"
                :disabled="selectedFiles.length === 0 || isUploading"
                style="margin-left: 16px;"
              >
                {{ isUploading ? '上传中...' : '开始上传' }}
              </el-button>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 右侧：识别与抽取结果 -->
      <el-col :span="isMobile ? 24 : 12">
        <el-card class="result-section custom-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span>结果展示</span>
            </div>
          </template>
          <el-tabs v-model="activeTab" class="result-tabs">
            <el-tab-pane label="识别结果" name="recognized">
              <div v-if="recognizedResults.length === 0" class="preview-placeholder">
                <el-icon class="placeholder-icon"><Document /></el-icon>
                <p>暂无识别结果</p>
                <p class="hint">请先上传文件并等待识别完成</p>
              </div>
              <div v-else class="result-content">
                <div v-for="(result, index) in recognizedResults" :key="index" class="result-item">
                  <h4>识别结果 {{ index + 1 }}</h4>
                  <el-input
                    v-model="result.text"
                    type="textarea"
                    :rows="6"
                    class="editable-result"
                    placeholder="请输入识别结果内容"
                  />
                  <div class="result-actions">
                    <el-button 
                      type="primary" 
                      size="small" 
                      @click="confirmEdit(index)"
                      class="confirm-button"
                    >
                      确定
                    </el-button>
                  </div>
                  <div class="result-meta">
                    <span>时间：{{ result.time }}</span>
                  </div>
                </div>
              </div>
            </el-tab-pane>

            <el-tab-pane label="抽取结果" name="extracted">
              <div v-if="extractedResults.length === 0" class="preview-placeholder">
                <el-icon class="placeholder-icon"><Document /></el-icon>
                <p>暂无抽取结果</p>
                <p class="hint">请先在“识别结果”中查看并编辑</p>
              </div>
              <div v-else class="result-content">
                <div v-for="(result, index) in extractedResults" :key="index" class="result-item">
                  <h4>抽取结果 {{ index + 1 }}</h4>
                  <pre class="result-text">{{ result.text }}</pre>
                  <div class="result-meta">
                    <span>时间：{{ result.time }}</span>
                  </div>
                </div>
              </div>
            </el-tab-pane>
          </el-tabs>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Upload, Camera, Document } from '@element-plus/icons-vue'
import { useResponsive } from '@/composables/useResponsive'
import { useUploadStore } from '@/stores/upload'
import type { Assignment, CreateAssignmentParams } from '@/types'

const { isMobile } = useResponsive()
const uploadStore = useUploadStore()

// 场景选择
const selectedScene = ref('print-handwritten')

// 文件上传相关
const selectedFiles = ref<File[]>([])
const isUploading = ref(false)

// 识别结果和抽取结果
const recognizedResults = ref<Array<{ text: string; time: string }>>([])
const extractedResults = ref<Array<{ text: string; time: string }>>([])

// 当前激活的标签页
const activeTab = ref('recognized')

// 确认编辑并传递到抽取结果
function confirmEdit(index: number) {
  const result = recognizedResults.value[index]
  // 将编辑后的内容添加到抽取结果中
  extractedResults.value.push({
    text: result.text,
    time: new Date().toLocaleString()
  })
  ElMessage.success('已将结果传递到抽取结果')
}

// 处理文件选择
function handleFileSelect(event: Event) {
  const target = event.target as HTMLInputElement
  if (target.files && target.files.length > 0) {
    const files = Array.from(target.files)
    selectedFiles.value = files
    ElMessage.success(`已选择 ${files.length} 个文件`)
  }
}

// 处理拖拽文件
function handleDrop(event: DragEvent) {
  event.preventDefault()
  if (event.dataTransfer && event.dataTransfer.files.length > 0) {
    const files = Array.from(event.dataTransfer.files)
    selectedFiles.value = files
    ElMessage.success(`已拖拽 ${files.length} 个文件`)
  }
}

// 处理拖拽事件
function handleDragOver(event: DragEvent) {
  event.preventDefault()
}

// 上传文件
async function handleUploadClick() {
  if (selectedFiles.value.length === 0) {
    ElMessage.warning('请先选择文件')
    return
  }

  isUploading.value = true
  try {
    // 创建作业
    const assignmentParams: CreateAssignmentParams = {
      title: '扫描作业',
      type: 'homework',
      description: '通过扫描上传的作业',
      maxScore: 100,
      classId: 'default-class'
    }

    const assignment = await uploadStore.createAssignment(assignmentParams)
    if (!assignment) {
      throw new Error('创建作业失败')
    }

    // 上传文件
    const success = await uploadStore.uploadFiles(assignment.id, selectedFiles.value)
    if (success) {
      ElMessage.success('文件上传成功')
      // 模拟识别结果
      const fileNames = selectedFiles.value.map(file => file.name)
      // 清空已选择的文件
      selectedFiles.value = []
      // 模拟识别结果
      recognizedResults.value = fileNames.map((fileName, index) => ({
        text: `这是 ${fileName} 的识别结果内容...`,
        time: new Date().toLocaleString()
      }))
    } else {
      ElMessage.error('文件上传失败')
    }
  } catch (error) {
    ElMessage.error('上传过程中出现错误: ' + (error as Error).message)
  } finally {
    isUploading.value = false
  }
}

// 组件挂载时初始化
onMounted(() => {
  // 可以在这里添加初始化逻辑
})
</script>

<style scoped>
.scan-page {
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
  background-color: #f5f7fa;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto,
    'Helvetica Neue', Arial, sans-serif;
}

/* 面包屑导航 */
.breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #909399;
  margin-bottom: 16px;
}

/* 上传区域 */
.upload-container {
  min-height: 500px;
  height: calc(100% - 60px);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  padding: 20px;
  box-sizing: border-box;
}

.upload-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  color: #909399;
}

.placeholder-icon {
  font-size: 48px;
  color: #c0c4cc;
}

.hint {
  font-size: 14px;
  color: #c0c4cc;
}

.upload-footer {
  margin-top: 24px;
  width: 100%;
  display: flex;
  justify-content: center;
}

.selected-files {
  margin-top: 12px;
  padding: 8px 16px;
  background-color: #ecf5ff;
  border-radius: 4px;
  color: #409eff;
  font-size: 14px;
  font-weight: 500;
}

/* 按钮样式 */
.ai-button {
  background: linear-gradient(90deg, #409eff, #8a2be2);
  border: none;
  color: white;
  font-size: 14px;
  padding: 8px 16px;
  border-radius: 16px;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.2);
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.ai-button:hover:not(:disabled) {
  background: linear-gradient(90deg, #66b1ff, #a837e6);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3);
}

.ai-button.large {
  padding: 12px 24px;
  font-size: 16px;
}

/* 卡片样式 */
.custom-card {
  margin-bottom: 24px;
  border: 1px solid #e4e7ed;
  border-radius: 12px;
  background-color: white;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  height: 100%;
  box-sizing: border-box;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #e4e7ed;
  font-size: 18px;
  font-weight: 500;
  color: #303133;
  border-top-left-radius: 12px;
  border-top-right-radius: 12px;
  height: 60px;
  box-sizing: border-box;
}

/* 结果展示区域 */
.result-section {
  min-height: 500px;
  height: 100%;
  box-sizing: border-box;
}

.result-tabs {
  height: 100%;
}

.result-tabs :deep(.el-tabs__content) {
  height: calc(100% - 60px);
}

.result-tabs :deep(.el-tab-pane) {
  height: 100%;
}

.result-content {
  padding: 16px;
  min-height: 460px;
  height: calc(100% - 60px);
  overflow-y: auto;
}

.result-item {
  margin-bottom: 20px;
  padding: 16px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  background-color: #fff;
}

.result-text {
  margin: 12px 0;
  white-space: pre-wrap;
  word-break: break-all;
  color: #303133;
  font-family: monospace;
  background-color: #f5f7fa;
  padding: 12px;
  border-radius: 4px;
}

.editable-result {
  margin: 12px 0;
}

.result-actions {
  margin: 12px 0;
  text-align: right;
}

.confirm-button {
  background: linear-gradient(90deg, #409eff, #8a2be2);
  border: none;
  color: white;
  font-size: 14px;
  padding: 8px 16px;
  border-radius: 16px;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.2);
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.result-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: #909399;
}

/* 预览区域 */
.preview-placeholder {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: calc(100% - 60px);
  min-height: 460px;
  color: #909399;
  padding: 20px;
  text-align: center;
  box-sizing: border-box;
}

.preview-placeholder .placeholder-icon {
  font-size: 48px;
  margin-bottom: 16px;
  color: #c0c4cc;
}

.preview-placeholder .hint {
  font-size: 14px;
  color: #c0c4cc;
  margin-top: 8px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .scan-page {
    padding: 16px;
  }

  .breadcrumb {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }

  .upload-container {
    min-height: 400px;
    height: calc(100% - 60px);
  }

  .result-content {
    min-height: 340px;
    height: calc(100% - 60px);
  }

  .preview-placeholder {
    min-height: 340px;
    height: calc(100% - 60px);
  }

  .upload-footer {
    margin-top: 16px;
  }
}
</style>
