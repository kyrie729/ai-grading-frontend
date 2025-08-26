<template>
  <div class="file-uploader">
    <div
      class="upload-area"
      :class="{
        'is-dragover': isDragOver,
        'is-disabled': disabled
      }"
      @drop="handleDrop"
      @dragover="handleDragOver"
      @dragenter="handleDragEnter"
      @dragleave="handleDragLeave"
      @click="triggerFileInput"
    >
      <input
        ref="fileInputRef"
        type="file"
        :multiple="multiple"
        :accept="accept"
        :disabled="disabled"
        @change="handleFileSelect"
        style="display: none"
      />
      
      <div class="upload-content">
        <el-icon class="upload-icon" :size="isMobile ? 32 : 48">
          <UploadFilled />
        </el-icon>
        <div class="upload-text">
          <p class="primary-text">
            {{ isDragOver ? '释放文件以上传' : (isMobile ? '点击选择文件' : '点击或拖拽文件到此区域上传') }}
          </p>
          <p class="secondary-text">
            支持 {{ acceptedFormats.slice(0, isMobile ? 3 : acceptedFormats.length).join('、') }}{{ isMobile && acceptedFormats.length > 3 ? ' 等' : '' }} 格式
            {{ !isMobile && (multiple ? `，最多上传 ${maxFiles} 个文件` : '，单文件上传') }}
          </p>
          <p class="size-limit" v-if="maxSize">
            单个文件大小不超过 {{ formatFileSize(maxSize) }}
          </p>
        </div>
      </div>
    </div>

    <!-- 文件列表 -->
    <div class="file-list" v-if="fileList.length > 0">
      <div class="file-list-header">
        <span>已选择文件 ({{ fileList.length }})</span>
        <el-button
          link
          size="small"
          @click="clearFiles"
          :disabled="disabled"
        >
          清空
        </el-button>
      </div>
      
      <div class="file-items">
        <div
          v-for="(file, index) in fileList"
          :key="file.id"
          class="file-item"
          :class="{ 'has-error': file.error }"
        >
          <div class="file-info">
            <el-icon class="file-icon">
              <Document />
            </el-icon>
            <div class="file-details">
              <div class="file-name" :title="file.name">{{ file.name }}</div>
              <div class="file-meta">
                {{ formatFileSize(file.size) }}
                <span v-if="file.error" class="error-text">
                  - {{ file.error }}
                </span>
              </div>
            </div>
          </div>
          
          <div class="file-actions">
            <el-button
              link
              size="small"
              @click="previewFile(file)"
              v-if="canPreview(file)"
            >
              预览
            </el-button>
            <el-button
              link
              size="small"
              @click="removeFile(index)"
              :disabled="disabled"
            >
              删除
            </el-button>
          </div>
        </div>
      </div>
    </div>

    <!-- 文件预览对话框 -->
    <el-dialog
      v-model="previewVisible"
      title="文件预览"
      v-bind="getResponsiveDialogConfig()"
      :before-close="closePreview"
    >
      <div class="preview-content">
        <img
          v-if="currentPreviewFile && isImage(currentPreviewFile)"
          :src="currentPreviewFile.url"
          :alt="currentPreviewFile.name"
          class="preview-image"
        />
        <div v-else class="preview-placeholder">
          <el-icon :size="64"><Document /></el-icon>
          <p>{{ currentPreviewFile?.name }}</p>
          <p>此文件类型不支持预览</p>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { UploadFilled, Document } from '@element-plus/icons-vue'
import { useResponsive } from '@/composables/useResponsive'
import type { FileInfo } from '@/types'

interface FileItem extends FileInfo {
  file: File
  error?: string
}

interface Props {
  // 是否支持多文件上传
  multiple?: boolean
  // 接受的文件类型
  accept?: string
  // 最大文件数量
  maxFiles?: number
  // 单个文件最大大小（字节）
  maxSize?: number
  // 是否禁用
  disabled?: boolean
  // 已上传的文件列表
  modelValue?: FileInfo[]
}

interface Emits {
  (e: 'update:modelValue', files: FileInfo[]): void
  (e: 'change', files: FileInfo[]): void
  (e: 'remove', file: FileInfo, index: number): void
  (e: 'preview', file: FileInfo): void
}

const props = withDefaults(defineProps<Props>(), {
  multiple: true,
  accept: '.jpg,.jpeg,.png,.pdf,.doc,.docx',
  maxFiles: 10,
  maxSize: 10 * 1024 * 1024, // 10MB
  disabled: false,
  modelValue: () => []
})

const emit = defineEmits<Emits>()
const { isMobile, getResponsiveDialogConfig } = useResponsive()

// 响应式数据
const fileInputRef = ref<HTMLInputElement>()
const isDragOver = ref(false)
const fileList = ref<FileItem[]>([])
const previewVisible = ref(false)
const currentPreviewFile = ref<FileItem | null>(null)

// 计算属性
const acceptedFormats = computed(() => {
  return props.accept.split(',').map(format => format.trim().replace('.', '').toUpperCase())
})

// 拖拽处理
function handleDragOver(e: DragEvent) {
  e.preventDefault()
  if (props.disabled) return
  isDragOver.value = true
}

function handleDragEnter(e: DragEvent) {
  e.preventDefault()
  if (props.disabled) return
  isDragOver.value = true
}

function handleDragLeave(e: DragEvent) {
  e.preventDefault()
  if (props.disabled) return
  // 只有当离开整个拖拽区域时才设置为false
  const currentTarget = e.currentTarget as Element
  const relatedTarget = e.relatedTarget as Node
  if (!currentTarget?.contains(relatedTarget)) {
    isDragOver.value = false
  }
}

function handleDrop(e: DragEvent) {
  e.preventDefault()
  if (props.disabled) return
  
  isDragOver.value = false
  const files = Array.from(e.dataTransfer?.files || [])
  processFiles(files)
}

// 文件选择处理
function triggerFileInput() {
  if (props.disabled) return
  fileInputRef.value?.click()
}

function handleFileSelect(e: Event) {
  const target = e.target as HTMLInputElement
  const files = Array.from(target.files || [])
  processFiles(files)
  // 清空input值，允许重复选择同一文件
  target.value = ''
}

// 文件处理
function processFiles(files: File[]) {
  if (files.length === 0) return

  // 检查文件数量限制
  const totalFiles = fileList.value.length + files.length
  if (totalFiles > props.maxFiles) {
    ElMessage.warning(`最多只能上传 ${props.maxFiles} 个文件`)
    return
  }

  const newFiles: FileItem[] = []
  
  files.forEach(file => {
    const fileItem: FileItem = {
      id: generateId(),
      name: file.name,
      size: file.size,
      type: file.type,
      url: URL.createObjectURL(file),
      uploadedAt: new Date(),
      file
    }

    // 验证文件
    const error = validateFile(file)
    if (error) {
      fileItem.error = error
    }

    newFiles.push(fileItem)
  })

  fileList.value.push(...newFiles)
  emitChange()
}

function validateFile(file: File): string | null {
  // 检查文件大小
  if (file.size > props.maxSize) {
    return `文件大小超过限制 ${formatFileSize(props.maxSize)}`
  }

  // 检查文件类型
  const extension = '.' + file.name.split('.').pop()?.toLowerCase()
  const acceptedTypes = props.accept.split(',').map(type => type.trim().toLowerCase())
  
  if (!acceptedTypes.includes(extension)) {
    return `不支持的文件格式，仅支持 ${acceptedFormats.value.join('、')}`
  }

  return null
}

// 文件操作
function removeFile(index: number) {
  const file = fileList.value[index]
  fileList.value.splice(index, 1)
  
  // 释放对象URL
  if (file.url.startsWith('blob:')) {
    URL.revokeObjectURL(file.url)
  }
  
  emit('remove', file, index)
  emitChange()
}

function clearFiles() {
  fileList.value.forEach(file => {
    if (file.url.startsWith('blob:')) {
      URL.revokeObjectURL(file.url)
    }
  })
  fileList.value = []
  emitChange()
}

// 文件预览
function canPreview(file: FileItem): boolean {
  return isImage(file) || file.type === 'application/pdf'
}

function isImage(file: FileItem): boolean {
  return file.type.startsWith('image/')
}

function previewFile(file: FileItem) {
  currentPreviewFile.value = file
  previewVisible.value = true
  emit('preview', file)
}

function closePreview() {
  previewVisible.value = false
  currentPreviewFile.value = null
}

// 工具函数
function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

function emitChange() {
  const files = fileList.value.map(item => ({
    id: item.id,
    name: item.name,
    size: item.size,
    type: item.type,
    url: item.url,
    uploadedAt: item.uploadedAt
  }))
  
  emit('update:modelValue', files)
  emit('change', files)
}

// 暴露方法给父组件
defineExpose({
  clearFiles,
  getFiles: () => fileList.value,
  addFiles: processFiles
})
</script>

<style scoped>
.file-uploader {
  width: 100%;
}

.upload-area {
  border: 2px dashed #d9d9d9;
  border-radius: 8px;
  padding: 40px 20px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
  background-color: #fafafa;
}

@media (max-width: 768px) {
  .upload-area {
    padding: 24px 16px;
    border-radius: 6px;
  }
}

.upload-area:hover:not(.is-disabled) {
  border-color: #409eff;
  background-color: #f0f9ff;
}

.upload-area.is-dragover {
  border-color: #409eff;
  background-color: #f0f9ff;
}

.upload-area.is-disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.upload-content {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.upload-icon {
  color: #c0c4cc;
  margin-bottom: 16px;
}

.upload-text {
  color: #606266;
}

.primary-text {
  font-size: 16px;
  margin: 0 0 8px 0;
}

.secondary-text {
  font-size: 14px;
  color: #909399;
  margin: 0 0 4px 0;
}

.size-limit {
  font-size: 12px;
  color: #c0c4cc;
  margin: 0;
}

@media (max-width: 768px) {
  .primary-text {
    font-size: 14px;
    margin: 0 0 6px 0;
  }
  
  .secondary-text {
    font-size: 12px;
    margin: 0 0 3px 0;
  }
  
  .size-limit {
    font-size: 11px;
  }
}

.file-list {
  margin-top: 20px;
}

.file-list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  font-size: 14px;
  color: #606266;
}

.file-items {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  overflow: hidden;
}

.file-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
  transition: background-color 0.3s;
}

@media (max-width: 768px) {
  .file-item {
    padding: 8px 12px;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .file-actions {
    align-self: stretch;
    justify-content: flex-end;
  }
}

.file-item:last-child {
  border-bottom: none;
}

.file-item:hover {
  background-color: #f5f7fa;
}

.file-item.has-error {
  background-color: #fef0f0;
}

.file-info {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
}

.file-icon {
  color: #909399;
  margin-right: 12px;
  flex-shrink: 0;
}

.file-details {
  min-width: 0;
  flex: 1;
}

.file-name {
  font-size: 14px;
  color: #303133;
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-meta {
  font-size: 12px;
  color: #909399;
}

.error-text {
  color: #f56c6c;
}

.file-actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}

.preview-content {
  text-align: center;
}

.preview-image {
  max-width: 100%;
  max-height: 60vh;
  object-fit: contain;
}

.preview-placeholder {
  padding: 40px;
  color: #909399;
}

.preview-placeholder p {
  margin: 8px 0;
}
</style>