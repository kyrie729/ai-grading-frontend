<template>
  <div class="grading-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <h1 class="page-title">AI智能批改</h1>
        <el-breadcrumb separator="/">
          <el-breadcrumb-item>首页</el-breadcrumb-item>
          <el-breadcrumb-item>AI批改</el-breadcrumb-item>
        </el-breadcrumb>
      </div>

      <div class="header-actions">
        <el-button @click="goToUploadPage" class="ai-button small secondary">
          <el-icon><Back /></el-icon>
          返回上传
        </el-button>

        <el-button
          v-if="!isGrading && selectedAssignment"
          @click="showStandardsDialog = true"
          :disabled="!canStartGrading"
          class="ai-button large"
        >
          <el-icon><Play /></el-icon>
          开始批改
        </el-button>

        <el-button
          v-if="isGrading"
          @click="stopGrading"
          class="ai-button large secondary"
        >
          <el-icon><VideoPause /></el-icon>
          停止批改
        </el-button>

        <el-button @click="refreshData" class="ai-button small secondary">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>

    <!-- 作业选择区域 -->
    <el-card class="assignment-selector custom-card" shadow="never">
      <template #header>
        <div class="card-header">
          <span>选择作业</span>
          <el-tag v-if="selectedAssignment" :type="getStatusType(selectedAssignment.status)">
            {{ getStatusLabel(selectedAssignment.status) }}
          </el-tag>
        </div>
      </template>

      <el-select
        v-model="selectedAssignmentId"
        placeholder="请选择要批改的作业"
        style="width: 100%"
        @change="onAssignmentChange"
      >
        <el-option
          v-for="assignment in availableAssignments"
          :key="assignment.id"
          :label="`${assignment.title} (${assignment.files?.length || 0}份)`"
          :value="assignment.id"
        >
          <div class="assignment-option">
            <span>{{ assignment.title }}</span>
            <el-tag size="small" :type="getStatusType(assignment.status)">
              {{ getStatusLabel(assignment.status) }}
            </el-tag>
          </div>
        </el-option>
      </el-select>
    </el-card>

    <!-- 批改进度区域 -->
    <el-card v-if="selectedAssignment" class="progress-section custom-card" shadow="never">
      <template #header>
        <div class="card-header">
          <span>批改进度</span>
          <div class="progress-stats">
            <el-tag>总计: {{ gradingProgress.totalCount }}</el-tag>
            <el-tag type="success">已完成: {{ gradingProgress.completedCount }}</el-tag>
            <el-tag type="danger" v-if="gradingProgress.failedCount > 0">
              失败: {{ gradingProgress.failedCount }}
            </el-tag>
          </div>
        </div>
      </template>

      <div class="progress-content">
        <ProgressBar
          :percentage="gradingProgress.progress"
          :status="getProgressStatus(gradingProgress.status)"
          :show-text="true"
          :stroke-width="12"
        />

        <div class="progress-info">
          <p v-if="gradingProgress.status === 'processing'">
            正在批改中，请稍候...
          </p>
          <p v-else-if="gradingProgress.status === 'completed'">
            批改已完成！
          </p>
          <p v-else-if="gradingProgress.status === 'failed'" class="error-text">
            批改失败：{{ gradingProgress.errorMessage }}
          </p>

          <div v-if="gradingProgress.startedAt" class="time-info">
            <span>开始时间: {{ formatTime(gradingProgress.startedAt) }}</span>
            <span v-if="gradingProgress.completedAt">
              完成时间: {{ formatTime(gradingProgress.completedAt) }}
            </span>
          </div>
        </div>
      </div>
    </el-card>

    <!-- 批改结果区域 -->
    <el-card v-if="selectedAssignment && filteredGradingResults.length > 0" class="results-section custom-card" shadow="never">
      <template #header>
        <div class="card-header">
          <span>批改结果</span>
          <div class="result-actions">
            <el-button size="small" @click="exportResults" class="ai-button small secondary">
              <el-icon><Download /></el-icon>
              导出结果
            </el-button>
            <el-button size="small" @click="showBatchEdit = true" class="ai-button small secondary">
              <el-icon><Edit /></el-icon>
              批量编辑
            </el-button>
          </div>
        </div>
      </template>

      <div class="results-content">
        <!-- 统计信息 -->
        <div class="stats-row" :class="{ 'mobile-stats': isMobile }">
          <el-statistic title="平均分" :value="gradingStats.averageScore || 0" suffix="分" />
          <el-statistic title="最高分" :value="gradingStats.highestScore" suffix="分" />
          <el-statistic title="最低分" :value="gradingStats.lowestScore" suffix="分" />
          <el-statistic title="及格率" :value="gradingStats.passRate" suffix="%" />
        </div>

        <!-- 结果列表 -->
        <DataTable
          :data="filteredGradingResults"
          :columns="resultColumns"
          :loading="loading"
          @row-click="viewResult"
          v-bind="getResponsiveTableConfig()"
        >
          <template #score="scope: any">
            <div class="score-cell">
              <el-tag :type="getScoreType(scope.row.score, scope.row.maxScore)">
                {{ scope.row.score || 0 }}/{{ scope.row.maxScore || 0 }}
              </el-tag>
              <el-tag v-if="scope.row.isModified" type="warning" size="small">
                已修改
              </el-tag>
            </div>
          </template>

          <template #actions="scope: any">
            <div class="action-buttons-row">
              <el-button size="small" @click="viewResult(scope.row)" class="ai-button small">
                <el-icon><View /></el-icon>
                查看
              </el-button>
              <el-button size="small" @click="editResult(scope.row)" class="ai-button small secondary">
                <el-icon><Edit /></el-icon>
                编辑
              </el-button>
            </div>
          </template>
        </DataTable>
      </div>
    </el-card>

    <!-- 批改标准配置对话框 -->
    <el-dialog
      v-model="showStandardsDialog"
      title="配置批改标准"
      v-bind="getResponsiveDialogConfig()"
      :close-on-click-modal="false"
    >
      <div class="standards-config">
        <el-form :model="standardsForm" label-width="120px">
          <el-form-item label="选择标准模板">
            <el-select
              v-model="selectedStandardId"
              placeholder="请选择批改标准模板"
              style="width: 100%"
              @change="onStandardChange"
            >
              <el-option
                v-for="standard in availableStandards"
                :key="standard.id"
                :label="standard.name"
                :value="standard.id"
              />
            </el-select>
          </el-form-item>

          <el-form-item label="总分设置">
            <el-input-number
              v-model="standardsForm.maxScore"
              :min="1"
              :max="200"
              style="width: 200px"
            />
          </el-form-item>

          <el-form-item label="批改标准">
            <div class="criteria-list">
              <div
                v-for="(criterion, index) in standardsForm.criteria"
                :key="criterion.id"
                class="criterion-item"
              >
                <el-input
                  v-model="criterion.name"
                  placeholder="标准名称"
                  style="width: 200px"
                />
                <el-input-number
                  v-model="criterion.maxScore"
                  :min="1"
                  :max="100"
                  style="width: 120px"
                />
                <el-input-number
                  v-model="criterion.weight"
                  :min="0"
                  :max="1"
                  :step="0.1"
                  style="width: 120px"
                />
                <el-button
                  type="danger"
                  size="small"
                  @click="removeCriterion(index)"
                  class="ai-button small secondary"
                >
                  删除
                </el-button>
              </div>

              <el-button @click="addCriterion" class="ai-button small secondary">
                <el-icon><Plus /></el-icon>
                添加标准
              </el-button>
            </div>
          </el-form-item>
        </el-form>
      </div>

      <template #footer>
        <el-button @click="showStandardsDialog = false" class="ai-button small secondary">取消</el-button>
        <el-button @click="startGradingProcess" class="ai-button small">开始批改</el-button>
      </template>
    </el-dialog>

    <!-- 批改结果详情对话框 -->
    <el-dialog
      v-model="showResultDialog"
      :title="`批改结果 - ${currentResult?.studentId}`"
      v-bind="getResponsiveDialogConfig()"
      :close-on-click-modal="false"
      class="result-dialog"
      width="80%"
      top="5vh"
    >
      <div v-if="currentResult" class="result-detail">

        <div class="result-header">
          <div class="student-info">
            <el-avatar :size="48" class="student-avatar">
              <span>{{ getStudentName(currentResult.studentId || '').substring(0, 2) }}</span>
            </el-avatar>
            <div class="student-details">
              <h3>{{ getStudentName(currentResult.studentId || '') }}</h3>
              <div class="student-id">学号: {{ currentResult.studentId }}</div>
            </div>
          </div>

          <div class="score-summary">
            <div class="score-value">
              <span class="current-score">{{ currentResult.score || 0 }}</span>
              <span class="score-max">/{{ currentResult.maxScore || 0 }}</span>
            </div>
            <div class="score-status">
              <el-tag :type="getScoreType(currentResult.score, currentResult.maxScore)" size="large">
                {{ getScoreStatus(currentResult.score, currentResult.maxScore) }}
              </el-tag>
            </div>
          </div>
        </div>

        <el-divider />

        <div class="result-content" :class="{ 'mobile-result-content': isMobile }">
          <div class="left-panel">
            <div class="image-section card">
              <div class="section-header">
                <h4>作业图片</h4>
                <el-tag v-if="currentResult.isModified" type="warning">已修改</el-tag>
              </div>
              <div class="image-container">
                <ImageAnnotation
                  v-if="currentResult.imageUrl"
                  :image-url="currentResult.imageUrl"
                  :annotations="currentResult.annotations || []"
                  :editable="isEditMode"
                  @update:annotations="updateAnnotations"
                  @annotation-create="onAnnotationCreate"
                  @annotation-update="onAnnotationUpdate"
                  @annotation-delete="onAnnotationDelete"
                />
              </div>
            </div>
          </div>

          <div class="right-panel">
            <div class="feedback-section card">
              <div class="section-header">
                <h4>评语反馈</h4>
              </div>
              <div class="feedback-content">
                <el-input
                  v-if="isEditMode"
                  v-model="editingResult.feedback"
                  type="textarea"
                  :rows="isMobile ? 6 : 8"
                  placeholder="请输入评语"
                  :size="isMobile ? 'small' : 'default'"
                />
                <div v-else class="feedback-display">
                  <p v-if="currentResult.feedback">{{ currentResult.feedback }}</p>
                  <p v-else class="no-feedback">暂无评语</p>
                </div>
              </div>
            </div>

            <div class="score-section card">
              <div class="section-header">
                <h4>分数详情</h4>
              </div>
              <div class="score-details">
                <div class="score-row">
                  <span>原始分数:</span>
                  <span>{{ currentResult.originalScore || currentResult.score || 0 }}分</span>
                </div>
                <div class="score-row">
                  <span>批改方式:</span>
                  <span>{{ GRADER_TYPE_LABELS[currentResult.gradedBy] }}</span>
                </div>
                <div class="score-row">
                  <span>批改时间:</span>
                  <span>{{ formatTime(currentResult.gradedAt) }}</span>
                </div>
                <div v-if="currentResult.modifiedAt" class="score-row">
                  <span>修改时间:</span>
                  <span>{{ formatTime(currentResult.modifiedAt) }}</span>
                </div>

                <div class="score-edit-row" v-if="isEditMode">
                  <span>调整分数:</span>
                  <div class="score-input">
                    <el-input-number
                      v-model="editingResult.score"
                      :min="0"
                      :max="currentResult.maxScore || 0"
                      :size="isMobile ? 'small' : 'default'"
                    />
                    <span class="score-max-text">/ {{ currentResult.maxScore || 0 }} 分</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <div class="navigation-buttons" v-if="filteredGradingResults.length > 1">
            <el-button
              @click="goToPreviousResult"
              :disabled="currentResultIndex <= 0"
              class="ai-button small secondary"
            >
              上一页
            </el-button>
            <span class="page-info">
              {{ currentResultIndex + 1 }} / {{ filteredGradingResults.length }}
            </span>
            <el-button
              @click="goToNextResult"
              :disabled="currentResultIndex >= filteredGradingResults.length - 1"
              class="ai-button small secondary"
            >
              下一页
            </el-button>
          </div>

          <div class="action-buttons">
            <el-button @click="showResultDialog = false" class="ai-button small secondary">
              关闭
            </el-button>
            <el-button
              v-if="!isEditMode"
              @click="regradeResult(currentResult!)"
              class="ai-button small secondary"
              :loading="regrading"
            >
              <el-icon><Refresh /></el-icon>
              重新批改
            </el-button>
            <el-button
              v-if="!isEditMode"
              @click="toggleEditMode"
              class="ai-button small"
            >
              <el-icon><Edit /></el-icon>
              编辑结果
            </el-button>
            <el-button
              v-if="isEditMode"
              @click="toggleEditMode"
              class="ai-button small secondary"
            >
              取消
            </el-button>
            <el-button
              v-if="isEditMode"
              @click="saveResultChanges"
              class="ai-button small"
            >
              <el-icon><Check /></el-icon>
              保存修改
            </el-button>
          </div>
        </div>
      </template>
    </el-dialog>

    <!-- 批量编辑对话框 -->
    <el-dialog
      v-model="showBatchEdit"
      title="批量编辑"
      v-bind="getResponsiveDialogConfig()"
    >
      <div class="batch-edit">
        <el-form :model="batchEditForm" label-width="120px">
          <el-form-item label="操作类型">
            <el-radio-group v-model="batchEditForm.type">
              <el-radio label="score">批量调分</el-radio>
              <el-radio label="feedback">批量评语</el-radio>
            </el-radio-group>
          </el-form-item>

          <el-form-item v-if="batchEditForm.type === 'score'" label="分数调整">
            <el-input-number
              v-model="batchEditForm.scoreAdjustment"
              :step="1"
              placeholder="输入调整分数"
            />
            <span class="help-text">正数为加分，负数为减分</span>
          </el-form-item>

          <el-form-item v-if="batchEditForm.type === 'feedback'" label="追加评语">
            <el-input
              v-model="batchEditForm.additionalFeedback"
              type="textarea"
              :rows="3"
              placeholder="输入要追加的评语"
            />
          </el-form-item>

          <el-form-item label="应用范围">
            <el-checkbox-group v-model="batchEditForm.selectedResults">
              <el-checkbox
                v-for="result in gradingResults"
                :key="result.id"
                :label="result.id"
              >
                {{ getStudentName(result.studentId || '') }} ({{ result.score || 0 }}分)
              </el-checkbox>
            </el-checkbox-group>
          </el-form-item>
        </el-form>
      </div>

      <template #footer>
        <el-button @click="showBatchEdit = false" class="ai-button small secondary">取消</el-button>
        <el-button @click="applyBatchEdit" class="ai-button small">应用修改</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  VideoPlay as Play,
  VideoPause,
  Refresh,
  Download,
  Edit,
  View,
  Plus,
  Check,
  Back
} from '@element-plus/icons-vue'

import { ProgressBar, DataTable, ImageAnnotation } from '@/components'
import { useGradingStore } from '@/stores/grading'
import { useUploadStore } from '@/stores/upload'
import { useGradingWebSocket } from '@/utils/websocket'
import { useResponsive } from '@/composables/useResponsive'
import {
  startGrading,
  getGradingResults,
  getGradingProgress,
  getGradingStats,
  getGradingStandards,
  updateGradingResult,
  stopGrading as stopGradingAPI,
  reGrading
} from '@/api/grading'

import type {
  Assignment,
  GradingResult,
  GradingStandard,
  GradingProgress,
  GradingStats,
  GradingCriterion,
  Annotation
} from '@/types'

import {
  ASSIGNMENT_STATUS_LABELS,
  ASSIGNMENT_STATUS_COLORS,
  GRADER_TYPE_LABELS
} from '@/constants/grading'

// 状态管理
const gradingStore = useGradingStore()
const uploadStore = useUploadStore()
const route = useRoute()
const router = useRouter()
const {
  isMobile,
  isTablet,
  getResponsiveTableConfig,
  getResponsiveDialogConfig,
  getResponsiveCardConfig
} = useResponsive()

// 响应式数据
const loading = ref(false)
const regrading = ref(false)
const selectedAssignmentId = ref('')
const showStandardsDialog = ref(false)
const showResultDialog = ref(false)
const showBatchEdit = ref(false)
const isEditMode = ref(false)

// 批改标准相关
const availableStandards = ref<GradingStandard[]>([])
const selectedStandardId = ref('')
const standardsForm = ref({
  maxScore: 100,
  criteria: [] as GradingCriterion[]
})

// 批改结果相关
const currentResult = ref<GradingResult | null>(null)
const editingResult = ref<Partial<GradingResult>>({})

// 批量编辑
const batchEditForm = ref({
  type: 'score',
  scoreAdjustment: 0,
  additionalFeedback: '',
  selectedResults: [] as string[]
})

// WebSocket连接
let wsConnection: ReturnType<typeof useGradingWebSocket> | null = null

// 计算属性
const selectedAssignment = computed(() => {
  return availableAssignments.value.find(a => a.id === selectedAssignmentId.value)
})

const availableAssignments = computed(() => {
  return uploadStore.assignments.filter(a =>
    a.status === 'uploaded' || a.status === 'grading' || a.status === 'completed'
  )
})

const canStartGrading = computed(() => {
  return selectedAssignment.value &&
         selectedAssignment.value.status === 'uploaded' &&
         !gradingStore.isGrading
})

const gradingResults = computed(() => gradingStore.gradingResults)

// 过滤出当前选中作业的批改结果
const filteredGradingResults = computed(() => {
  if (!selectedAssignment.value) return []
  return gradingStore.gradingResults.filter(result => result.assignmentId === selectedAssignment.value.id)
})

// 当前结果在过滤结果中的索引
const currentResultIndex = computed(() => {
  if (!currentResult.value) return -1
  return filteredGradingResults.value.findIndex(result => result.id === currentResult.value?.id)
})
const gradingProgress = computed(() => gradingStore.gradingProgress)
const gradingStats = computed(() => {
  const results = filteredGradingResults.value
  if (results.length === 0) {
    return {
      totalStudents: 0,
      gradedStudents: 0,
      averageScore: 0,
      highestScore: 0,
      lowestScore: 0,
      passRate: 0
    }
  }

  const scores = results.map(r => r.score)
  const passCount = results.filter(r => r.score >= 60).length

  return {
    totalStudents: results.length,
    gradedStudents: results.length,
    averageScore: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
    highestScore: Math.max(...scores),
    lowestScore: Math.min(...scores),
    passRate: Math.round((passCount / results.length) * 100)
  }
})

const isGrading = computed(() => gradingStore.isGrading)

// 表格列配置
const resultColumns = [
  { prop: 'studentId', label: '学生', width: 120 },
  { prop: 'score', label: '分数', width: 120, slot: 'score' },
  { prop: 'feedback', label: '评语', showOverflowTooltip: true },
  { prop: 'gradedBy', label: '批改方式', width: 100, formatter: (row: GradingResult) => GRADER_TYPE_LABELS[row.gradedBy] },
  { prop: 'gradedAt', label: '批改时间', width: 160, formatter: (row: GradingResult) => formatTime(row.gradedAt) },
  // { prop: 'actions', label: '操作', width: 150, slot: 'actions' }
]

// 移动端表格列配置 (移除了重复的actions列)
const mobileResultColumns = [
  { prop: 'studentId', label: '学生', width: 100 },
  { prop: 'score', label: '分数', width: 80, slot: 'score' }
  // 移除了重复的actions列
]

// 方法
const refreshData = async () => {
  if (selectedAssignment.value) {
    await loadGradingData(selectedAssignment.value.id)
  }
}

const onAssignmentChange = async (assignmentId: string) => {
  if (assignmentId) {
    await loadGradingData(assignmentId)
    setupWebSocket(assignmentId)
  } else {
    disconnectWebSocket()
  }
}

const loadGradingData = async (assignmentId: string) => {
  loading.value = true
  try {
    // 保存现有的批改结果
    const existingResults = gradingStore.gradingResults.filter(result => result.assignmentId === assignmentId)

    // 加载批改结果
    const results = await getGradingResults(assignmentId)

    // 合并现有结果和新加载的结果，避免重复
    const mergedResults = [...existingResults]
    results.forEach(result => {
      if (!mergedResults.some(r => r.id === result.id)) {
        mergedResults.push(result)
      }
    })

    gradingStore.gradingResults = mergedResults

    // 加载批改进度
    const progress = await getGradingProgress(assignmentId)
    gradingStore.updateGradingProgress(progress)

    // 设置当前批改作业
    const assignment = availableAssignments.value.find(a => a.id === assignmentId)
    if (assignment) {
      gradingStore.setCurrentGrading(assignment)
    }
  } catch (error) {
    ElMessage.error('加载批改数据失败')
    console.error('Load grading data error:', error)
  } finally {
    loading.value = false
  }
}

const loadGradingStandards = async () => {
  try {
    availableStandards.value = await getGradingStandards()
  } catch (error) {
    ElMessage.error('加载批改标准失败')
    console.error('Load grading standards error:', error)
  }
}

const onStandardChange = (standardId: string) => {
  const standard = availableStandards.value.find(s => s.id === standardId)
  if (standard) {
    standardsForm.value = {
      maxScore: standard.maxScore,
      criteria: [...standard.criteria]
    }
  }
}

const addCriterion = () => {
  standardsForm.value.criteria.push({
    id: Date.now().toString(),
    name: '',
    description: '',
    maxScore: 10,
    weight: 0.1,
    keywords: []
  })
}

const removeCriterion = (index: number) => {
  standardsForm.value.criteria.splice(index, 1)
}

const startGradingProcess = async () => {
  if (!selectedAssignment.value) return

  try {
    const standards: GradingStandard[] = [{
      id: Date.now().toString(),
      name: '自定义标准',
      description: '用户自定义的批改标准',
      maxScore: standardsForm.value.maxScore,
      criteria: standardsForm.value.criteria,
      assignmentType: selectedAssignment.value.type
    }]

    await startGrading(selectedAssignment.value.id, standards)

    gradingStore.setGrading(true)
    gradingStore.setGradingStandards(standards)

    showStandardsDialog.value = false
    ElMessage.success('批改已开始')

    // 开始轮询进度
    startProgressPolling()
  } catch (error) {
    ElMessage.error('启动批改失败')
    console.error('Start grading error:', error)
  }
}

const stopGrading = async () => {
  if (!selectedAssignment.value) return

  try {
    await ElMessageBox.confirm('确定要停止批改吗？', '确认停止', {
      type: 'warning'
    })

    await stopGradingAPI(selectedAssignment.value.id)
    gradingStore.setGrading(false)
    stopProgressPolling()

    ElMessage.success('批改已停止')
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('停止批改失败')
      console.error('Stop grading error:', error)
    }
  }
}

const viewResult = (result: GradingResult) => {
  currentResult.value = result
  editingResult.value = { ...result }
  isEditMode.value = false
  showResultDialog.value = true
}

const editResult = (result: GradingResult) => {
  currentResult.value = result
  editingResult.value = { ...result }
  isEditMode.value = true
  showResultDialog.value = true
}

// 导航到上一个结果
const goToPreviousResult = () => {
  if (!currentResult.value || filteredGradingResults.value.length <= 1) return

  const currentIndex = currentResultIndex.value
  if (currentIndex > 0) {
    const previousResult = filteredGradingResults.value[currentIndex - 1]
    viewResult(previousResult)
  }
}

// 导航到下一个结果
const goToNextResult = () => {
  if (!currentResult.value || filteredGradingResults.value.length <= 1) return

  const currentIndex = currentResultIndex.value
  if (currentIndex < filteredGradingResults.value.length - 1) {
    const nextResult = filteredGradingResults.value[currentIndex + 1]
    viewResult(nextResult)
  }
}

const toggleEditMode = () => {
  isEditMode.value = !isEditMode.value
  if (isEditMode.value && currentResult.value) {
    editingResult.value = { ...currentResult.value }
  }
}

const saveResultChanges = async () => {
  if (!currentResult.value || !editingResult.value.id) return

  try {
    const updates = {
      score: editingResult.value.score,
      feedback: editingResult.value.feedback,
      annotations: editingResult.value.annotations,
      isModified: true,
      modifiedAt: new Date()
    }

    const updatedResult = await updateGradingResult(editingResult.value.id, updates)

    // 更新本地数据
    gradingStore.updateGradingResult(updatedResult.id, updatedResult)
    currentResult.value = updatedResult

    isEditMode.value = false
    ElMessage.success('修改已保存')
  } catch (error) {
    ElMessage.error('保存修改失败')
    console.error('Save result changes error:', error)
  }
}

const regradeResult = async (result: GradingResult) => {
  if (!selectedAssignment.value) return

  try {
    regrading.value = true
    await reGrading(selectedAssignment.value.id, [result.studentId])

    ElMessage.success('已提交重新批改请求')

    // 关闭对话框
    showResultDialog.value = false

    // 重新加载数据
    await loadGradingData(selectedAssignment.value.id)
  } catch (error) {
    ElMessage.error('重新批改失败')
    console.error('Regrade error:', error)
  } finally {
    regrading.value = false
  }
}

const updateAnnotations = (annotations: Annotation[]) => {
  if (editingResult.value) {
    editingResult.value.annotations = annotations
  }
}

const onAnnotationCreate = (annotation: Annotation) => {
  console.log('Annotation created:', annotation)
}

const onAnnotationUpdate = (annotation: Annotation) => {
  console.log('Annotation updated:', annotation)
}

const onAnnotationDelete = (annotationId: string) => {
  console.log('Annotation deleted:', annotationId)
}

const exportResults = () => {
  // TODO: 实现导出功能
  ElMessage.info('导出功能开发中')
}

const applyBatchEdit = async () => {
  try {
    const updates = batchEditForm.value.selectedResults.map(resultId => {
      const result = gradingResults.value.find(r => r.id === resultId)
      if (!result) return null

      const updateData: Partial<GradingResult> = {
        isModified: true,
        modifiedAt: new Date()
      }

      if (batchEditForm.value.type === 'score') {
        updateData.score = Math.max(0, Math.min(
          result.maxScore,
          result.score + batchEditForm.value.scoreAdjustment
        ))
      } else if (batchEditForm.value.type === 'feedback') {
        updateData.feedback = result.feedback + '\n' + batchEditForm.value.additionalFeedback
      }

      return { id: resultId, updates: updateData }
    }).filter(Boolean)

    // TODO: 实现批量更新API
    // await batchUpdateGradingResults(updates)

    showBatchEdit.value = false
    ElMessage.success('批量修改已应用')
  } catch (error) {
    ElMessage.error('批量修改失败')
    console.error('Batch edit error:', error)
  }
}

// WebSocket相关
const setupWebSocket = (assignmentId: string) => {
  disconnectWebSocket()

  wsConnection = useGradingWebSocket(assignmentId)

  // 监听进度更新
  wsConnection.on('progress', (data: GradingProgress) => {
    gradingStore.updateGradingProgress(data)
  })

  // 监听结果更新
  wsConnection.on('result', (data: GradingResult) => {
    gradingStore.addGradingResult(data)
  })

  // 监听批改完成
  wsConnection.on('completed', () => {
    gradingStore.setGrading(false)
    stopProgressPolling()
    ElMessage.success('批改已完成！')
  })

  // 监听批改失败
  wsConnection.on('failed', (data: { message: string }) => {
    gradingStore.setGrading(false)
    stopProgressPolling()
    ElMessage.error(`批改失败：${data.message}`)
  })

  wsConnection.connect()
}

const disconnectWebSocket = () => {
  if (wsConnection) {
    wsConnection.disconnect()
    wsConnection = null
  }
}

// 进度轮询
let progressTimer: number | null = null

const startProgressPolling = () => {
  stopProgressPolling()

  progressTimer = window.setInterval(async () => {
    if (selectedAssignment.value && gradingStore.isGrading) {
      try {
        const progress = await getGradingProgress(selectedAssignment.value.id)
        gradingStore.updateGradingProgress(progress)

        if (progress.status === 'completed' || progress.status === 'failed') {
          stopProgressPolling()
          gradingStore.setGrading(false)

          if (progress.status === 'completed') {
            ElMessage.success('批改已完成！')
            await loadGradingData(selectedAssignment.value.id)
          }
        }
      } catch (error) {
        console.error('Progress polling error:', error)
      }
    }
  }, 2000)
}

const stopProgressPolling = () => {
  if (progressTimer) {
    clearInterval(progressTimer)
    progressTimer = null
  }
}

// 工具函数
const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    uploading: 'info',
    uploaded: 'warning',
    grading: 'primary',
    completed: 'success',
    failed: 'danger'
  }
  return typeMap[status] || 'info'
}

const getStatusLabel = (status: string) => {
  return ASSIGNMENT_STATUS_LABELS[status as keyof typeof ASSIGNMENT_STATUS_LABELS] || status
}

const getProgressStatus = (status: string) => {
  const statusMap: Record<string, 'success' | 'error' | 'active' | undefined> = {
    completed: 'success',
    failed: 'error',
    processing: 'active'
  }
  return statusMap[status]
}

const getScoreType = (score: number | undefined, maxScore: number | undefined) => {
  if (score === undefined || maxScore === undefined || maxScore === 0) {
    return 'info'
  }
  const percentage = (score / maxScore) * 100
  if (percentage >= 90) return 'success'
  if (percentage >= 80) return 'primary'
  if (percentage >= 60) return 'warning'
  return 'danger'
}

const getScoreStatus = (score: number | undefined, maxScore: number | undefined) => {
  if (score === undefined || maxScore === undefined || maxScore === 0) return '未知'
  const percentage = (score / maxScore) * 100
  if (percentage >= 90) return '优秀'
  if (percentage >= 80) return '良好'
  if (percentage >= 70) return '中等'
  if (percentage >= 60) return '及格'
  return '不及格'
}

const getStudentName = (studentId: string) => {
  // TODO: 从学生数据中获取姓名
  return `学生${studentId.slice(-4)}`
}

const formatTime = (date: Date | string | undefined) => {
  if (!date) return '未知'
  const d = new Date(date)
  return d.toLocaleString('zh-CN')
}

// 返回上传页面
const goToUploadPage = () => {
  router.push('/upload')
}

// 生命周期
onMounted(async () => {
  await loadGradingStandards()

  // 如果有上传的作业，默认选择第一个
  if (availableAssignments.value.length > 0) {
    // 检查是否有通过查询参数传递的作业ID
    const assignmentIdFromQuery = route.query.id as string
    if (assignmentIdFromQuery && availableAssignments.value.some(a => a.id === assignmentIdFromQuery)) {
      selectedAssignmentId.value = assignmentIdFromQuery
    } else {
      selectedAssignmentId.value = availableAssignments.value[0].id
    }
    await onAssignmentChange(selectedAssignmentId.value)
  }

  // 监听路由变化，确保在页面刷新或直接访问时能正确加载数据
  watch(() => route.query.id, async (newId) => {
    if (newId && typeof newId === 'string') {
      selectedAssignmentId.value = newId
      await onAssignmentChange(newId)
    }
  }, { immediate: true })
})

onUnmounted(() => {
  disconnectWebSocket()
  stopProgressPolling()
})

// 监听作业状态变化
watch(() => uploadStore.assignments, (newAssignments) => {
  // 如果当前选择的作业状态发生变化，更新显示
  const currentAssignment = newAssignments.find(a => a.id === selectedAssignmentId.value)
  if (currentAssignment && currentAssignment.status !== selectedAssignment.value?.status) {
    gradingStore.setCurrentGrading(currentAssignment)
  }
}, { deep: true })
</script>

<style scoped>
.grading-page {
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
  background-color: #f5f7fa;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  min-height: 100vh;
  box-sizing: border-box;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
  color: #303133;
}

.header-left {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.page-title {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

.header-actions {
  display: flex;
  gap: 12px;
  flex-shrink: 0;
}

/* 卡片样式统一 */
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

/* 作业选择区域 */
.assignment-selector,
.progress-section,
.results-section {
  margin-bottom: 24px;
}

.assignment-option {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

/* 批改进度区域 */
.progress-stats {
  display: flex;
  gap: 8px;
}

.progress-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px;
}

.progress-info {
  text-align: center;
}

.time-info {
  display: flex;
  justify-content: center;
  gap: 24px;
  font-size: 14px;
  color: #909399;
  margin-top: 8px;
}

.error-text {
  color: #f56c6c;
}

/* 批改结果区域 */
.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
  margin-bottom: 24px;
  padding: 16px;
  background: #fff;
  border-radius: 8px;
  border: 1px solid #ebeef5;
}

.mobile-stats {
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  padding: 12px;
}

.score-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.result-actions {
  display: flex;
  gap: 8px;
}

/* 表格操作按钮 */
.action-buttons-row {
  display: flex;
  gap: 6px;
  flex-wrap: nowrap;
  justify-content: flex-start;
}

/* 批改标准配置对话框 */
.standards-config {
  max-height: 500px;
  overflow-y: auto;
  padding: 10px 0;
}

.criteria-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.criterion-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: #f5f7fa;
  border-radius: 6px;
}

/* 批改结果详情对话框 */
.result-dialog {
  border-radius: 12px;
  overflow: hidden;
}

.result-dialog :deep(.el-dialog__header) {
  background-color: #f5f7fa;
  padding: 20px 24px;
  border-bottom: 1px solid #ebeef5;
}

.result-dialog :deep(.el-dialog__body) {
  padding: 0;
  background-color: #f8f9fa;
}

.result-dialog :deep(.el-dialog__footer) {
  padding: 16px 24px;
  background-color: #f5f7fa;
  border-top: 1px solid #ebeef5;
}

.result-detail {
  display: flex;
  flex-direction: column;
  height: 75vh;
}

.result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
  background: white;
}

.student-info {
  display: flex;
  align-items: center;
  gap: 16px;
}

.student-avatar {
  background: linear-gradient(135deg, #409eff, #8a2be2);
  color: white;
  font-weight: bold;
}

.student-details h3 {
  margin: 0 0 4px 0;
  font-size: 20px;
  font-weight: 600;
}

.student-id {
  font-size: 14px;
  color: #909399;
}

.score-summary {
  text-align: right;
}

.score-value {
  margin-bottom: 4px;
}

.current-score {
  font-size: 32px;
  font-weight: 700;
  color: #303133;
}

.score-max {
  font-size: 20px;
  color: #909399;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-header h4 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

:deep(.el-divider) {
  margin: 0;
}

.result-content {
  flex: 1;
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 20px;
  padding: 20px;
  overflow: hidden;
}

.mobile-result-content {
  grid-template-columns: 1fr;
  grid-template-rows: auto auto auto;
  gap: 16px;
  padding: 16px;
}

.left-panel, .right-panel {
  display: flex;
  flex-direction: column;
  gap: 20px;
  height: 100%;
}

.card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  border: 1px solid #ebeef5;
}

.image-container {
  height: 100%;
  min-height: 300px;
}

.feedback-content {
  height: 100%;
}

.feedback-display {
  min-height: 150px;
}

.feedback-display p {
  margin: 0;
  line-height: 1.6;
  white-space: pre-wrap;
  color: #303133;
}

.no-feedback {
  color: #909399;
  font-style: italic;
}

.score-details {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.score-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
}

.score-row:last-child {
  border-bottom: none;
}

.score-row span:first-child {
  color: #606266;
}

.score-row span:last-child {
  font-weight: 500;
  color: #303133;
}

.score-edit-row {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 8px;
  border-top: 1px solid #f0f0f0;
}

.score-input {
  display: flex;
  align-items: center;
  gap: 8px;
}

.score-max-text {
  color: #909399;
}

.dialog-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.navigation-buttons {
  display: flex;
  align-items: center;
  gap: 12px;
}

.page-info {
  font-size: 14px;
  color: #606266;
  white-space: nowrap;
}

.action-buttons {
  display: flex;
  gap: 12px;
}

/* 批量编辑对话框 */
.batch-edit {
  max-height: 400px;
  overflow-y: auto;
}

.help-text {
  margin-left: 8px;
  font-size: 12px;
  color: #909399;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .grading-page {
    padding: 12px;
    max-width: 100%;
  }

  .page-header {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }

  .header-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    justify-content: center;
  }

  .header-actions .el-button {
    flex: 1;
    min-width: 120px;
    margin-left: 0 !important;
  }

  .stats-row {
    grid-template-columns: repeat(2, 1fr) !important;
    gap: 12px;
    padding: 12px;
  }

  .page-title {
    font-size: 20px;
  }

  .assignment-selector,
  .progress-section,
  .results-section {
    margin-bottom: 16px;
  }

  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
    padding: 16px;
  }

  .progress-stats,
  .result-actions {
    flex-wrap: wrap;
    gap: 4px;
  }

  .progress-stats .el-tag,
  .result-actions .el-button {
    font-size: 12px;
  }

  .criterion-item {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }

  .criterion-item .el-input,
  .criterion-item .el-input-number {
    width: 100% !important;
  }

  /* 操作按钮在移动端保持一行 */
  .action-buttons-row {
    flex-wrap: nowrap;
    gap: 4px;
  }

  /* 表格操作列样式 */
  :deep(.el-table__body-wrapper .el-table__body tr td:last-child) {
    padding: 4px;
  }

  /* 新增的响应式样式 */
  .result-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
    padding: 16px;
  }

  .score-summary {
    text-align: left;
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .result-content {
    grid-template-columns: 1fr;
    gap: 16px;
    padding: 16px;
  }

  .card {
    padding: 16px;
  }

  .section-header h4 {
    font-size: 16px;
  }

  .current-score {
    font-size: 28px;
  }

  .dialog-footer {
    flex-direction: column;
  }

  .dialog-footer .el-button {
    width: 100%;
  }

  .navigation-buttons {
    width: 100%;
    justify-content: center;
  }
}

/* 平板适配 */
@media (min-width: 769px) and (max-width: 992px) {
  .grading-page {
    padding: 16px;
    max-width: 100%;
  }

  .stats-row {
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
  }
}

/* 超小屏适配 */
@media (max-width: 480px) {
  .grading-page {
    padding: 8px;
  }

  .page-title {
    font-size: 18px;
  }

  .header-actions .el-button {
    min-width: 90px;
  }

  .stats-row {
    grid-template-columns: 1fr !important;
  }

  .card-header {
    padding: 12px;
  }
}
</style>
