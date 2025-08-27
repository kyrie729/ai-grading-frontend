<template>
  <div class="upload-and-scan-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">
          <AiGradingLogo class="logo-icon" />
          文件上传与扫描
        </h1>
      </div>
      <div class="header-actions">
        <el-select
          v-if="activeTab === 'scan'"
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
        <!-- <el-button
          v-if="currentAssignment"
          @click="startGrading"
          :disabled="!canStartGrading"
          class="ai-button large"
        >
          <span>☆ 开始AI组卷</span>
        </el-button> -->
      </div>
    </div>

    <el-tabs v-model="activeTab" class="main-tabs">
      <!-- 上传标签页 -->
      <el-tab-pane label="批量上传" name="upload">
        <!-- 作业信息配置 -->
        <el-card class="assignment-config custom-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span>作业信息</span>
              <el-button
                v-if="currentAssignment"
                @click="resetAssignment"
                class="ai-button small secondary"
              >
                重新配置
              </el-button>
            </div>
          </template>

          <el-form
            ref="assignmentFormRef"
            :model="assignmentForm"
            :rules="assignmentRules"
            label-width="100px"
            :disabled="!!currentAssignment"
          >
            <el-row :gutter="getResponsiveGutter({ xs: 12, sm: 16, md: 20 })">
              <el-col :span="getResponsiveSpan({ xs: 24, sm: 12, md: 12 })">
                <el-form-item label="作业标题" prop="title">
                  <el-input
                    v-model="assignmentForm.title"
                    placeholder="请输入作业标题"
                    maxlength="50"
                    show-word-limit
                    :size="isMobile ? 'small' : 'default'"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="getResponsiveSpan({ xs: 24, sm: 12, md: 12 })">
                <el-form-item label="作业类型" prop="type">
                  <el-select
                    v-model="assignmentForm.type"
                    placeholder="请选择作业类型"
                    style="width: 100%"
                    :size="isMobile ? 'small' : 'default'"
                  >
                    <el-option
                      v-for="option in assignmentTypeOptions"
                      :key="option.value"
                      :label="option.label"
                      :value="option.value"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="getResponsiveGutter({ xs: 12, sm: 16, md: 20 })">
              <el-col :span="getResponsiveSpan({ xs: 24, sm: 12, md: 12 })">
                <el-form-item label="满分分值" prop="maxScore">
                  <el-input-number
                    v-model="assignmentForm.maxScore"
                    :min="1"
                    :max="1000"
                    placeholder="请输入满分分值"
                    style="width: 100%"
                    :size="isMobile ? 'small' : 'default'"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="getResponsiveSpan({ xs: 24, sm: 12, md: 12 })">
                <el-form-item label="班级" prop="classId">
                  <el-select
                    v-model="assignmentForm.classId"
                    placeholder="请选择班级"
                    style="width: 100%"
                    :size="isMobile ? 'small' : 'default'"
                  >
                    <el-option
                      v-for="option in classOptions"
                      :key="option.value"
                      :label="option.label"
                      :value="option.value"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>

            <el-form-item label="作业描述">
              <el-input
                v-model="assignmentForm.description"
                type="textarea"
                :rows="isMobile ? 2 : 3"
                placeholder="请输入作业描述（可选）"
                maxlength="200"
                show-word-limit
                :size="isMobile ? 'small' : 'default'"
              />
            </el-form-item>

            <el-form-item v-if="!currentAssignment">
              <el-button
                @click="createAssignment"
                :loading="uploadStore.isLoading"
                :size="isMobile ? 'small' : 'default'"
                :style="{ width: isMobile ? '100%' : 'auto' }"
                class="ai-button"
              >
                创建作业
              </el-button>
            </el-form-item>
          </el-form>
        </el-card>

        <!-- 文件上传区域 -->
        <el-card v-if="currentAssignment" class="upload-section custom-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span>学生作业上传</span>
              <div class="upload-stats">
                <el-tag v-if="selectedFiles.length > 0" type="info">
                  已选择 {{ selectedFiles.length }} 个文件
                </el-tag>
                <el-tag v-if="uploadStore.completedUploads > 0" type="success">
                  已上传 {{ uploadStore.completedUploads }} 个文件
                </el-tag>
                <el-tag v-if="uploadStore.failedUploads.length > 0" type="danger">
                  失败 {{ uploadStore.failedUploads.length }} 个文件
                </el-tag>
              </div>
            </div>
          </template>

          <!-- 文件上传组件 -->
          <FileUploader
            ref="fileUploaderRef"
            v-model="selectedFiles"
            :multiple="true"
            :accept="acceptedFileTypes"
            :max-files="100"
            :max-size="maxFileSize"
            :disabled="uploadStore.isUploading"
            @change="handleFilesChange"
            @remove="handleFileRemove"
            @preview="handleFilePreview"
          />

          <!-- 上传进度 -->
          <div v-if="uploadStore.hasActiveUploads || Object.keys(uploadStore.uploadProgress).length > 0" class="upload-progress-section">
            <div class="progress-header">
              <h4>上传进度</h4>
              <div class="progress-actions">
                <el-button
                  v-if="uploadStore.hasActiveUploads"
                  size="small"
                  @click="cancelUpload"
                  class="ai-button small secondary"
                >
                  取消上传
                </el-button>
                <el-button
                  v-if="!uploadStore.hasActiveUploads"
                  size="small"
                  @click="clearProgress"
                  class="ai-button small secondary"
                >
                  清除记录
                </el-button>
              </div>
            </div>

            <!-- 总体进度 -->
            <ProgressBar
              :percentage="uploadStore.totalProgress"
              :status="getOverallProgressStatus()"
              title="总体进度"
              :show-detail="true"
              :current="uploadStore.completedUploads"
              :total="Object.keys(uploadStore.uploadProgress).length"
              class="overall-progress"
            />

            <!-- 单个文件进度 -->
            <div class="file-progress-list">
              <div
                v-for="progress in Object.values(uploadStore.uploadProgress)"
                :key="progress.fileId"
                class="file-progress-item"
              >
                <ProgressBar
                  :percentage="progress.progress"
                  :status="progress.status === 'completed' ? 'success' :
                          progress.status === 'failed' ? 'error' :
                          progress.status === 'uploading' ? 'active' : 'pending'"
                  :title="progress.fileName"
                  :error-message="progress.errorMessage"
                  size="small"
                  :show-footer="progress.status === 'failed'"
                  :retryable="progress.status === 'failed'"
                  @retry="retryUpload(progress.fileId)"
                />
              </div>
            </div>
          </div>

          <!-- 上传操作 -->
          <div v-if="selectedFiles.length > 0 && !uploadStore.hasActiveUploads" class="upload-actions">
            <el-button
              size="large"
              @click="startUpload"
              :loading="uploadStore.isUploading"
              :disabled="selectedFiles.length === 0"
              class="ai-button large"
            >
              开始上传 ({{ selectedFiles.length }} 个文件)
            </el-button>
            <el-button
              size="large"
              @click="clearSelectedFiles"
              class="ai-button large secondary"
            >
              清空选择
            </el-button>
          </div>
        </el-card>

        <!-- 标准答案上传 -->
        <el-card v-if="currentAssignment" class="standard-answer-section custom-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span>标准答案上传</span>
              <el-tag v-if="currentAssignment.standardAnswer" type="success" size="small">
                已上传
              </el-tag>
            </div>
          </template>

          <div class="standard-answer-content">
            <div v-if="!currentAssignment.standardAnswer" class="upload-standard">
              <FileUploader
                ref="standardAnswerUploaderRef"
                v-model="standardAnswerFiles"
                :multiple="false"
                :accept="acceptedFileTypes"
                :max-size="maxFileSize"
                @change="handleStandardAnswerChange"
              />
              <div v-if="standardAnswerFiles.length > 0" class="standard-actions">
                <el-button
                  @click="uploadStandardAnswer"
                  :loading="isUploadingStandard"
                  class="ai-button"
                >
                  上传标准答案
                </el-button>
              </div>
            </div>

            <div v-else class="standard-answer-info">
              <div class="answer-file-info">
                <el-icon class="file-icon"><Document /></el-icon>
                <div class="file-details">
                  <div class="file-name">{{ currentAssignment.standardAnswer?.name || '' }}</div>
                  <div class="file-meta">
                    {{ formatFileSize(currentAssignment.standardAnswer?.size || 0) }}
                  </div>
                </div>
              </div>
              <div class="answer-actions">
                <el-button size="small" @click="previewStandardAnswer" class="ai-button small secondary">
                  预览
                </el-button>
                <el-button size="small" @click="replaceStandardAnswer" class="ai-button small secondary">
                  重新上传
                </el-button>
              </div>
            </div>
          </div>
        </el-card>

        <!-- 作业列表 -->
        <el-card class="assignment-list custom-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span>历史作业</span>
              <el-button @click="refreshAssignments" class="ai-button small secondary">
                刷新
              </el-button>
            </div>
          </template>

          <el-table
            :data="uploadStore.assignments"
            style="width: 100%"
            empty-text="暂无作业"
            v-bind="getResponsiveTableConfig()"
            class="custom-table"
          >
            <el-table-column prop="title" label="作业标题" :min-width="isMobile ? 120 : 150" />
            <el-table-column v-if="!isMobile" prop="type" label="类型" width="100">
              <template #default="{ row }">
                <el-tag :type="getAssignmentTypeTag(row.type)" size="small">
                  {{ getAssignmentTypeLabel(row.type) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" :width="isMobile ? 80 : 100">
              <template #default="{ row }">
                <el-tag :type="getAssignmentStatusTag(row.status)" size="small">
                  {{ getAssignmentStatusLabel(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column v-if="!isMobile" prop="files" label="文件数量" width="100">
              <template #default="{ row }">
                {{ (row.files || []).length }}
              </template>
            </el-table-column>
            <el-table-column v-if="!isMobile" prop="maxScore" label="满分" width="80" />
            <el-table-column v-if="!isMobile" prop="createdAt" label="创建时间" width="180">
              <template #default="{ row }">
                {{ formatDate(row.createdAt) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" :width="isMobile ? 180 : 200" :fixed="isMobile ? false : 'right'">
              <template #default="{ row }">
                <div class="action-buttons-row">
                  <el-button
                    size="small"
                    @click="selectAssignment(row)"
                    class="ai-button small"
                  >
                    选择
                  </el-button>
                  <el-button
                    v-if="!isMobile"
                    size="small"
                    @click="viewAssignment(row)"
                    class="ai-button small secondary"
                  >
                    查看
                  </el-button>
                  <el-button
                    size="small"
                    @click="deleteAssignment(row)"
                    :disabled="row.status === 'grading'"
                    class="ai-button small"
                  >
                    删除
                  </el-button>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>

      <!-- 扫描标签页 -->
      <el-tab-pane label="扫描识别" name="scan">
        <!-- 主要内容区域 -->
        <el-card class="main-section custom-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span>扫描与识别</span>
            </div>
          </template>
          <el-tabs v-model="activeScanTab" class="scan-tabs">
            <!-- 上传标签页 -->
            <el-tab-pane label="文件上传" name="upload">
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
                  <p v-if="scanSelectedFiles.length > 0" class="selected-files">
                    已选择 {{ scanSelectedFiles.length }} 个文件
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
                    :disabled="scanSelectedFiles.length === 0 || isUploading"
                    style="margin-left: 16px;"
                  >
                    {{ isUploading ? '上传中...' : '开始上传' }}
                  </el-button>
                </div>
              </div>
            </el-tab-pane>

            <!-- 识别结果标签页 -->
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

            <!-- 抽取结果标签页 -->
            <el-tab-pane label="抽取结果" name="extracted">
              <div v-if="extractedResults.length === 0" class="preview-placeholder">
                <el-icon class="placeholder-icon"><Document /></el-icon>
                <p>暂无抽取结果</p>
                <p class="hint">请先在"识别结果"中查看并编辑</p>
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
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Document, Camera } from '@element-plus/icons-vue'
import { useUploadStore } from '@/stores/upload'
import { useResponsive } from '@/composables/useResponsive'
import FileUploader from '@/components/FileUploader.vue'
import ProgressBar from '@/components/ProgressBar.vue'
import type {
  Assignment,
  CreateAssignmentParams,
  FileInfo
} from '@/types'
import { AssignmentType, AssignmentStatus } from '@/types'
import { FILE_TYPES, FILE_SIZE } from '@/constants/file'
import { formatDate, formatFileSize } from '@/utils'
import AiGradingLogo from '@/components/icons/AiGradingLogo.vue'

const router = useRouter()
const uploadStore = useUploadStore()
const {
  isMobile,
  isTablet,
  getResponsiveSpan,
  getResponsiveGutter,
  getResponsiveTableConfig,
  getResponsiveDialogConfig,
  getResponsiveCardConfig
} = useResponsive()

// 当前激活的主标签页
const activeTab = ref('upload')

// 当前激活的扫描标签页
const activeScanTab = ref('upload')

// 场景选择
const selectedScene = ref('print-handwritten')

// 响应式数据
const assignmentFormRef = ref<FormInstance>()
const fileUploaderRef = ref()
const standardAnswerUploaderRef = ref()
const fileInput = ref<HTMLInputElement>()

// 上传页面相关数据
const selectedFiles = ref<FileInfo[]>([])
const standardAnswerFiles = ref<FileInfo[]>([])
const isUploadingStandard = ref(false)

// 扫描页面相关数据
const scanSelectedFiles = ref<File[]>([])
const isUploading = ref(false)

// 识别结果和抽取结果
const recognizedResults = ref<Array<{ text: string; time: string }>>([])
const extractedResults = ref<Array<{ text: string; time: string }>>([])

// 作业表单
const assignmentForm = reactive<CreateAssignmentParams>({
  title: '',
  type: AssignmentType.HOMEWORK,
  description: '',
  maxScore: 100,
  classId: ''
})

// 表单验证规则
const assignmentRules: FormRules = {
  title: [
    { required: true, message: '请输入作业标题', trigger: 'blur' },
    { min: 2, max: 50, message: '标题长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择作业类型', trigger: 'change' }
  ],
  maxScore: [
    { required: true, message: '请输入满分分值', trigger: 'blur' },
    { type: 'number', min: 1, max: 1000, message: '分值范围 1-1000', trigger: 'blur' }
  ],
  classId: [
    { required: true, message: '请选择班级', trigger: 'change' }
  ]
}

// 计算属性
const currentAssignment = computed(() => uploadStore.currentAssignment)

const canStartGrading = computed(() => {
  return currentAssignment.value &&
         (currentAssignment.value.files || []).length > 0 &&
         currentAssignment.value.status === AssignmentStatus.UPLOADED
})

const acceptedFileTypes = computed(() => {
  return FILE_TYPES.ALL.join(',')
})

const maxFileSize = computed(() => {
  return FILE_SIZE.MAX_SIZE
})

// 选项数据
const assignmentTypeOptions = [
  { label: '日常作业', value: AssignmentType.HOMEWORK },
  { label: '单元测试', value: AssignmentType.TEST },
  { label: '期中期末', value: AssignmentType.EXAM },
  { label: '作文写作', value: AssignmentType.ESSAY }
]

const classOptions = [
  { label: '一年级1班', value: 'class-1-1' },
  { label: '一年级2班', value: 'class-1-2' },
  { label: '二年级1班', value: 'class-2-1' },
  { label: '二年级2班', value: 'class-2-2' }
]

// 上传页面方法
async function createAssignment() {
  if (!assignmentFormRef.value) return

  try {
    const valid = await assignmentFormRef.value.validate()
    if (!valid) return

    const assignment = await uploadStore.createAssignment(assignmentForm)
    if (assignment) {
      ElMessage.success('作业创建成功')
    }
  } catch (error) {
    console.error('创建作业失败:', error)
  }
}

function resetAssignment() {
  uploadStore.setCurrentAssignment(null)
  selectedFiles.value = []
  standardAnswerFiles.value = []
  uploadStore.clearUploadProgress()
}

function handleFilesChange(files: FileInfo[]) {
  selectedFiles.value = files
}

function handleFileRemove(file: FileInfo, index: number) {
  selectedFiles.value.splice(index, 1)
}

function handleFilePreview(file: FileInfo) {
  // 文件预览逻辑已在 FileUploader 组件中处理
}

async function startUpload() {
  if (!currentAssignment.value || selectedFiles.value.length === 0) return

  // 获取实际的 File 对象
  const files = fileUploaderRef.value?.getFiles()?.map((item: any) => item.file) || []

  const success = await uploadStore.uploadFiles(currentAssignment.value.id, files)
  if (success) {
    selectedFiles.value = []
    fileUploaderRef.value?.clearFiles()
  }
}

function cancelUpload() {
  // 实际应用中应该调用 API 取消上传
  uploadStore.clearUploadProgress()
  ElMessage.info('上传已取消')
}

function clearProgress() {
  uploadStore.clearUploadProgress()
}

function clearSelectedFiles() {
  selectedFiles.value = []
  fileUploaderRef.value?.clearFiles()
}

function retryUpload(fileId: string) {
  // 实际应用中实现重试逻辑
  ElMessage.info('重试功能开发中')
}

function getOverallProgressStatus() {
  if (uploadStore.failedUploads.length > 0) return 'error'
  if (uploadStore.hasActiveUploads) return 'active'
  if (uploadStore.completedUploads > 0) return 'success'
  return 'pending'
}

// 标准答案相关
function handleStandardAnswerChange(files: FileInfo[]) {
  standardAnswerFiles.value = files
}

async function uploadStandardAnswer() {
  if (!currentAssignment.value || standardAnswerFiles.value.length === 0) return

  try {
    isUploadingStandard.value = true

    // 获取实际的 File 对象
    const file = standardAnswerUploaderRef.value?.getFiles()?.[0]?.file
    if (!file) return

    const success = await uploadStore.uploadStandardAnswer(currentAssignment.value.id, file)
    if (success) {
      standardAnswerFiles.value = []
      standardAnswerUploaderRef.value?.clearFiles()
    }
  } finally {
    isUploadingStandard.value = false
  }
}

function previewStandardAnswer() {
  if (currentAssignment.value?.standardAnswer) {
    // 实现标准答案预览
    ElMessage.info('预览功能开发中')
  }
}

function replaceStandardAnswer() {
  if (currentAssignment.value) {
    currentAssignment.value.standardAnswer = undefined
    standardAnswerFiles.value = []
  }
}

// 作业管理
function selectAssignment(assignment: Assignment) {
  uploadStore.setCurrentAssignment(assignment)
  ElMessage.success(`已选择作业: ${assignment.title}`)
}

function viewAssignment(assignment: Assignment) {
  // 跳转到作业详情页面
  router.push(`/grading/${assignment.id}`)
}

async function deleteAssignment(assignment: Assignment) {
  try {
    await ElMessageBox.confirm(
      `确定要删除作业"${assignment.title}"吗？此操作不可恢复。`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const success = await uploadStore.deleteAssignment(assignment.id)
    if (success && currentAssignment.value?.id === assignment.id) {
      resetAssignment()
    }
  } catch (error) {
    // 用户取消删除
  }
}

function refreshAssignments() {
  // 实际应用中重新获取作业列表
  ElMessage.success('列表已刷新')
}

function startGrading() {
  if (currentAssignment.value) {
    router.push(`/grading/${currentAssignment.value.id}`)
  }
}

// 工具函数
function getAssignmentTypeLabel(type: AssignmentType): string {
  const typeMap = {
    [AssignmentType.HOMEWORK]: '日常作业',
    [AssignmentType.TEST]: '单元测试',
    [AssignmentType.EXAM]: '期中期末',
    [AssignmentType.ESSAY]: '作文写作'
  }
  return typeMap[type] || type
}

function getAssignmentTypeTag(type: AssignmentType): string {
  const tagMap = {
    [AssignmentType.HOMEWORK]: 'info',
    [AssignmentType.TEST]: 'warning',
    [AssignmentType.EXAM]: 'danger',
    [AssignmentType.ESSAY]: 'success'
  }
  return tagMap[type] || 'info'
}

function getAssignmentStatusLabel(status: AssignmentStatus): string {
  const statusMap = {
    [AssignmentStatus.UPLOADING]: '上传中',
    [AssignmentStatus.UPLOADED]: '已上传',
    [AssignmentStatus.GRADING]: '批改中',
    [AssignmentStatus.COMPLETED]: '已完成'
  }
  return statusMap[status] || status
}

function getAssignmentStatusTag(status: AssignmentStatus): string {
  const tagMap = {
    [AssignmentStatus.UPLOADING]: 'info',
    [AssignmentStatus.UPLOADED]: 'success',
    [AssignmentStatus.GRADING]: 'warning',
    [AssignmentStatus.COMPLETED]: 'success'
  }
  return tagMap[status] || 'info'
}

// 扫描页面方法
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
    scanSelectedFiles.value = files
    ElMessage.success(`已选择 ${files.length} 个文件`)
  }
}

// 处理拖拽文件
function handleDrop(event: DragEvent) {
  event.preventDefault()
  if (event.dataTransfer && event.dataTransfer.files.length > 0) {
    const files = Array.from(event.dataTransfer.files)
    scanSelectedFiles.value = files
    ElMessage.success(`已拖拽 ${files.length} 个文件`)
  }
}

// 处理拖拽事件
function handleDragOver(event: DragEvent) {
  event.preventDefault()
}

// 上传文件
async function handleUploadClick() {
  if (scanSelectedFiles.value.length === 0) {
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
    const success = await uploadStore.uploadFiles(assignment.id, scanSelectedFiles.value)
    if (success) {
      ElMessage.success('文件上传成功')
      // 模拟识别结果
      const fileNames = scanSelectedFiles.value.map(file => file.name)
      // 清空已选择的文件
      scanSelectedFiles.value = []
      // 模拟识别结果
      recognizedResults.value = fileNames.map((fileName, index) => ({
        text: `这是 ${fileName} 的识别结果内容...`,
        time: new Date().toLocaleString()
      }))
      // 切换到识别结果标签页
      activeScanTab.value = 'recognized'
    } else {
      ElMessage.error('文件上传失败')
    }
  } catch (error) {
    ElMessage.error('上传过程中出现错误: ' + (error as Error).message)
  } finally {
    isUploading.value = false
  }
}

// 生命周期
onMounted(() => {
  // 初始化时可以加载历史作业列表
})
</script>

<style scoped>
.upload-and-scan-page {
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
  background-color: #f5f7fa;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

/* 页面头部 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
  color: #303133;
}

.header-content {
  flex: 1;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  margin: 0;
  color: #303133;
}

.page-description {
  color: #606266;
  font-size: 14px;
  margin: 8px 0 0;
}

.header-actions {
  flex-shrink: 0;
  margin-left: 20px;
}

/* 主标签页 */
.main-tabs {
  margin-top: 20px;
}

/* 卡片样式 */
.custom-card {
  margin-bottom: 24px;
  border: 1px solid #e4e7ed;
  border-radius: 12px;
  background-color: white;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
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
}

/* 表单样式 */
.el-form {
  padding: 20px;
}

.el-form-item {
  margin-bottom: 20px;
}

.el-form-item__label {
  font-weight: 500;
  color: #303133;
}

.el-input,
.el-select,
.el-input-number {
  border-radius: 8px;
  border: 1px solid #dcdfe6;
  transition: border-color 0.2s ease;
}

.el-input:focus,
.el-select .el-input__inner:focus,
.el-input-number:focus {
  border-color: #409eff;
  outline: none;
}

.el-input__inner {
  height: 40px;
  line-height: 40px;
}

.el-textarea__inner {
  min-height: 80px;
  resize: vertical;
  border-radius: 8px;
}

/* 上传区域 */
.upload-section {
  padding: 20px;
}

.upload-stats {
  display: flex;
  gap: 8px;
}

.upload-stats .el-tag {
  font-size: 12px;
  padding: 4px 8px;
  border-radius: 6px;
}

/* 上传进度 */
.upload-progress-section {
  margin-top: 24px;
  padding: 20px;
  background-color: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #e4e7ed;
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.progress-header h4 {
  margin: 0;
  font-size: 16px;
  color: #303133;
}

.progress-actions {
  display: flex;
  gap: 8px;
}

.overall-progress {
  margin-bottom: 16px;
}

.file-progress-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.file-progress-item {
  background: white;
  padding: 12px;
  border-radius: 6px;
  border: 1px solid #e4e7ed;
}

/* 上传操作按钮 */
.upload-actions {
  margin-top: 24px;
  text-align: center;
  display: flex;
  justify-content: center;
  gap: 16px;
}

/* 标准答案上传 */
.standard-answer-content {
  min-height: 100px;
  padding: 20px;
}

.upload-standard {
  text-align: center;
}

.standard-actions {
  margin-top: 16px;
  text-align: center;
}

.standard-answer-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background-color: #f0f9ff;
  border-radius: 8px;
  border: 1px solid #b3d8ff;
}

.answer-file-info {
  display: flex;
  align-items: center;
  flex: 1;
}

.file-icon {
  color: #409eff;
  margin-right: 12px;
  font-size: 24px;
}

.file-details {
  flex: 1;
}

.file-name {
  font-size: 14px;
  color: #303133;
  margin-bottom: 4px;
}

.file-meta {
  font-size: 12px;
  color: #909399;
}

.answer-actions {
  display: flex;
  gap: 8px;
}

/* 作业列表 */
.assignment-list {
  margin-bottom: 24px;
}

.custom-table {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.custom-table th {
  background-color: #f5f7fa;
  color: #606266;
  font-weight: 500;
}

.custom-table td {
  padding: 12px 16px;
}

.custom-table .cell {
  font-size: 14px;
  color: #303133;
}

/* 操作按钮样式 - 保持在一行 */
.action-buttons-row {
  display: flex;
  gap: 6px;
  flex-wrap: nowrap;
  justify-content: flex-start;
}

.table-button {
  padding: 5px 10px;
  border-radius: 4px;
  font-size: 12px;
  min-width: 50px;
}

/* 按钮样式统一 */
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

.ai-button:disabled {
  background: linear-gradient(90deg, #cccccc, #999999);
  cursor: not-allowed;
  opacity: 0.7;
}

.ai-button.large {
  padding: 12px 24px;
  font-size: 16px;
}

.ai-button.small {
  padding: 6px 12px;
  font-size: 12px;
}

.ai-button.secondary {
  background: linear-gradient(90deg, #f0f9ff, #e6f7ff);
  color: #409eff;
  border: 1px solid #dcdfe6;
}

.ai-button.secondary:hover:not(:disabled) {
  background: linear-gradient(90deg, #e6f7ff, #d0edff);
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.1);
}

/* 扫描页面样式 */
.scan-tabs {
  height: 100%;
}

.scan-tabs :deep(.el-tabs__content) {
  height: calc(100% - 60px);
}

.scan-tabs :deep(.el-tab-pane) {
  height: 100%;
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

/* 主要区域 */
.main-section {
  min-height: 500px;
}

.main-tabs :deep(.el-tabs__content) {
  height: calc(100% - 60px);
}

.main-tabs :deep(.el-tab-pane) {
  height: 100%;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .upload-and-scan-page {
    padding: 16px;
  }

  .page-header {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }

  .header-actions {
    margin-left: 0;
    display: flex;
    justify-content: center;
  }

  .page-title {
    font-size: 20px;
  }

  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
    padding: 16px;
  }

  .upload-stats {
    flex-wrap: wrap;
    gap: 4px;
  }

  .upload-stats .el-tag {
    font-size: 11px;
  }

  .progress-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .progress-actions {
    align-self: stretch;
    justify-content: center;
  }

  .upload-actions {
    flex-direction: column;
    gap: 12px;
  }

  .upload-actions .el-button {
    width: 100%;
    margin: 0;
  }

  .standard-answer-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .answer-actions {
    align-self: stretch;
    justify-content: center;
  }

  /* 在移动端也保持按钮在一行 */
  .action-buttons-row {
    flex-wrap: nowrap;
    gap: 4px;
  }

  .table-button {
    padding: 4px 8px;
    font-size: 12px;
    min-width: 45px;
  }

  /* 减小操作列的最小宽度以适应小屏幕 */
  :deep(.el-table__body-wrapper .el-table__body tr td:last-child) {
    padding: 4px;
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

.logo-icon {
  width: 32px;
  height: 32px;
  vertical-align: middle;
  margin-right: 10px;
}

.button-icon {
  margin-right: 5px;
  vertical-align: middle;
}

/* 移动端适配 */
@media (max-width: 768px) {
  .logo-icon {
    width: 28px;
    height: 28px;
  }
}
</style>
