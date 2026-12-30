<template>
  <div class="report-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">报告导出</h1>
        <p class="page-description">生成和管理作业批改报告</p>
      </div>

      <div class="header-actions">
        <el-button
          type="primary"
          :icon="Plus"
          @click="showGenerateDialog = true"
          :loading="reportStore.isGenerating"
          class="ai-button"
        >
          生成报告
        </el-button>

        <el-button
          v-if="reportStore.selectedReports.length > 0"
          type="success"
          :icon="Download"
          @click="handleBatchDownload"
          :loading="reportStore.isDownloading"
          class="ai-button"
        >
          批量下载 ({{ reportStore.selectedReports.length }})
        </el-button>
      </div>
    </div>

    <!-- 筛选和搜索 -->
    <div class="filter-section custom-card">
      <el-row :gutter="16">
        <el-col :span="6">
          <el-select
            v-model="filterStatus"
            placeholder="筛选状态"
            clearable
            @change="handleFilterChange"
          >
            <el-option label="全部" value="" />
            <el-option label="生成中" value="generating" />
            <el-option label="已完成" value="completed" />
            <el-option label="失败" value="failed" />
          </el-select>
        </el-col>

        <el-col :span="6">
          <el-select
            v-model="filterFormat"
            placeholder="筛选格式"
            clearable
            @change="handleFilterChange"
          >
            <el-option label="全部" value="" />
            <el-option label="PDF" value="pdf" />
            <el-option label="Word" value="word" />
          </el-select>
        </el-col>

        <el-col :span="8">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索报告标题"
            :prefix-icon="Search"
            clearable
            @input="handleSearch"
          />
        </el-col>

        <el-col :span="4">
          <el-button @click="handleRefresh" :icon="Refresh" class="ai-button secondary">
            刷新
          </el-button>
        </el-col>
      </el-row>
    </div>

    <!-- 报告列表 -->
    <div class="report-list custom-card">
      <el-table
        :data="filteredReports"
        v-loading="loading"
        @selection-change="handleSelectionChange"
        row-key="id"
        style="width: 100%"
        class="report-table"
      >
        <el-table-column type="selection" width="60" />

        <el-table-column prop="title" label="报告标题" min-width="320">
          <template #default="{ row }">
            <div class="report-title-cell">
              <span class="title">{{ getDisplayTitle(row) }}</span>
              <el-tag
                :type="getStatusTagType(row.status)"
                size="small"
                class="status-tag"
              >
                {{ getStatusText(row.status) }}
              </el-tag>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="type" label="类型" width="120">
          <template #default="{ row }">
            {{ getTypeText(row.type) }}
          </template>
        </el-table-column>

        <el-table-column prop="format" label="格式" width="100">
          <template #default="{ row }">
            <el-tag size="small">{{ (row.format || '').toUpperCase() }}</el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="fileSize" label="文件大小" width="110">
          <template #default="{ row }">
            {{ row.fileSize ? formatFileSize(row.fileSize) : '-' }}
          </template>
        </el-table-column>

        <el-table-column prop="createdAt" label="创建时间" width="160">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>

        <el-table-column label="进度" width="120">
          <template #default="{ row }">
            <div v-if="row.status === 'generating'" class="progress-cell">
              <el-progress
                :percentage="reportStore.generateProgress[row.id] || 0"
                :stroke-width="6"
                size="small"
              />
            </div>
            <span v-else-if="row.status === 'completed'" class="completed-text">
              已完成
            </span>
            <span v-else-if="row.status === 'failed'" class="failed-text">
              生成失败
            </span>
            <span v-else>-</span>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <div class="action-buttons">
              <a href="#" class="detail-link" @click.prevent="handlePreview(row)">
                详情
              </a>
              <el-button
                type="danger"
                size="small"
                @click="handleDelete(row)"
                :loading="reportStore.isDeleting"
                class="delete-btn"
              >
                删除
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 生成报告对话框 -->
    <el-dialog
      v-model="showGenerateDialog"
      title="生成报告"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="generateFormRef"
        :model="generateForm"
        :rules="generateRules"
        label-width="100px"
      >
        <el-form-item label="报告标题" prop="title">
          <el-input
            v-model="generateForm.title"
            placeholder="请输入报告标题"
            style="width: 100%"
          />
          <div class="form-hint">如果不输入，将自动生成标题</div>
        </el-form-item>

        <el-form-item label="作业" prop="assignmentId">
          <el-select
            v-model="generateForm.assignmentId"
            placeholder="选择作业"
            style="width: 100%"
          >
            <el-option
              v-for="assignment in assignments"
              :key="assignment.id"
              :label="assignment.title"
              :value="assignment.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="报告类型" prop="type">
          <el-radio-group v-model="generateForm.type">
            <el-radio value="individual">个人报告</el-radio>
            <el-radio value="class">班级报告</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="导出格式" prop="format">
          <el-radio-group v-model="generateForm.format">
            <el-radio value="pdf">PDF</el-radio>
            <el-radio value="word">Word</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item
          v-if="generateForm.type === 'individual'"
          label="选择学生"
          prop="studentIds"
        >
          <el-select
            v-model="generateForm.studentIds"
            placeholder="选择学生"
            multiple
            style="width: 100%"
          >
            <el-option
              v-for="student in students"
              :key="student.id"
              :label="student.name"
              :value="student.id"
            />
          </el-select>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="showGenerateDialog = false" class="ai-button secondary">
          取消
        </el-button>
        <el-button
          type="primary"
          @click="handleGenerate"
          :loading="reportStore.isGenerating"
          class="ai-button"
        >
          生成简单报告
        </el-button>

        <el-button
          type="success"
          @click="handleGenerateComplete"
          :loading="reportStore.isGeneratingComplete"
          class="ai-button"
        >
          生成完整报告
        </el-button>
      </template>
    </el-dialog>

    <!-- 个人报告预览对话框 -->
    <el-dialog
      v-model="showPreviewDialog"
      title="报告预览"
      width="80%"
      :close-on-click-modal="false"
    >
      <ReportPreview
        :preview="currentPreview"
        :loading="previewLoading"
      />

      <template #footer>
        <el-button @click="showPreviewDialog = false" class="ai-button secondary">
          关闭
        </el-button>
        <el-button
          type="primary"
          @click="handleDownloadFromPreview"
          class="ai-button"
        >
          下载报告
        </el-button>
      </template>
    </el-dialog>

    <!-- 班级报告可视化对话框 -->
    <el-dialog
      v-model="showClassVisualizationDialog"
      title="班级学习报告"
      width="90%"
      :close-on-click-modal="false"
    >
      <ClassLearningReport
        :report-data="currentCompleteReport"
        :loading="previewLoading"
        ref="classReportRef"
      />

      <template #footer>
        <el-button @click="showClassVisualizationDialog = false" class="ai-button secondary">
          关闭
        </el-button>
        <el-button
          type="primary"
          @click="handleDownloadFromVisualization"
          class="ai-button"
        >
          下载报告
        </el-button>
        <el-button
          type="success"
          @click="saveAsImage"
          class="ai-button"
        >
          保存为图片
        </el-button>
      </template>
    </el-dialog>

    <!-- 报告模板对话框 -->
        <!-- 报告模板对话框 -->
    <el-dialog
      v-model="showTemplateDialog"
      title="完整报告预览"
      width="90%"
      :close-on-click-modal="false"
    >
      <div class="template-dialog-content">
        <div class="template-actions">
          <el-button
            type="primary"
            @click="handleExport('pdf')"
            :loading="isExporting"
            class="ai-button"
          >
            导出PDF
          </el-button>
          <el-button
            type="success"
            @click="handleExport('word')"
            :loading="isExporting"
            class="ai-button"
          >
            导出Word
          </el-button>
        </div>

        <div class="template-content">
          <ReportTemplate
            v-if="currentCompleteReport"
            :report-data="currentCompleteReport"
            ref="reportTemplateRef"
          />
        </div>
      </div>

      <template #footer>
        <el-button @click="showTemplateDialog = false" class="ai-button secondary">
          关闭
        </el-button>
        <el-button
          type="success"
          @click="saveTemplateAsImage"
          :loading="previewLoading"
          class="ai-button"
        >
          保存为图片
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Plus,
  Download,
  Search,
  Refresh,
  View,
  More
} from '@element-plus/icons-vue'
import { useReportStore } from '@/stores/report'
import { useGradingStore } from '@/stores/grading'
import ReportPreview from '@/components/ReportPreview.vue'
import ReportTemplate from '@/components/ReportTemplate.vue'
import ClassReportVisualization from '@/components/ClassReportVisualization.vue'
import ClassLearningReport from '@/components/ClassLearningReport.vue'
import { ReportExportService } from '@/services/reportExport'
import type {
  ReportInfo,
  ReportPreview as ReportPreviewType,
  GenerateReportParams,
  CompleteReportData
} from '@/types/report'
import {
  ReportFormat,
  ReportType,
  ReportStatus
} from '@/types/report'
import type { Assignment, Student } from '@/types'
import { formatDate, formatFileSize } from '@/utils'

// 存储
const reportStore = useReportStore()
const gradingStore = useGradingStore()
// 在现有的ref声明中添加
const reportTemplateRef = ref<InstanceType<typeof ReportTemplate> | null>(null)
// 响应式数据
const loading = ref(false)
const filterStatus = ref('')
const filterFormat = ref('')
const searchKeyword = ref('')
const showGenerateDialog = ref(false)
const showPreviewDialog = ref(false)
const showClassVisualizationDialog = ref(false)
const showTemplateDialog = ref(false)
const generateFormRef = ref()
const currentPreview = ref<ReportPreviewType | null>(null)
const previewLoading = ref(false)
const currentPreviewReport = ref<ReportInfo | null>(null)
const currentCompleteReport = ref<CompleteReportData | null>(null)
const isExporting = ref(false)

// 生成表单
const generateForm = ref<GenerateReportParams & { includes: string[]; title: string }>({
  title: '',
  assignmentId: '',
  type: ReportType.INDIVIDUAL,
  format: ReportFormat.PDF,
  studentIds: [],
  includes: ['charts', 'tables', 'analysis']
})

// 表单验证规则
const generateRules = {
  title: [
    { required: false, message: '请输入报告标题', trigger: 'blur' }
  ],
  assignmentId: [
    { required: true, message: '请选择作业', trigger: 'change' }
  ],
  type: [
    { required: true, message: '请选择报告类型', trigger: 'change' }
  ],
  format: [
    { required: true, message: '请选择导出格式', trigger: 'change' }
  ]
}
// 在其他方法后面添加保存模板为图片的方法
async function saveTemplateAsImage() {
  try {
    // 确保有报告数据
    if (!currentCompleteReport.value) {
      ElMessage.warning('没有可保存的报告数据')
      return
    }

    // 获取ReportTemplate组件的DOM元素
    const reportElement = reportTemplateRef.value?.$el
    if (!reportElement) {
      ElMessage.error('无法获取报告元素')
      return
    }

    // 动态导入html2canvas
    const html2canvas = (await import('html2canvas')).default

    // 显示加载状态
    previewLoading.value = true

    // 使用html2canvas将DOM元素转换为canvas
    const canvas = await html2canvas(reportElement, {
      scale: 2, // 提高图片质量
      useCORS: true,
      backgroundColor: '#ffffff'
    })

    // 将canvas转换为blob
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, 'image/png')
    })

    if (!blob) {
      throw new Error('图片生成失败')
    }

    // 创建下载链接
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${currentCompleteReport.value.basicInfo.title || '个人学习报告'}-${new Date().getTime()}.png`

    // 触发下载
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    // 清理URL对象
    URL.revokeObjectURL(url)

    ElMessage.success('图片保存成功')
  } catch (error) {
    console.error('保存图片失败:', error)
    ElMessage.error('保存图片失败: ' + (error instanceof Error ? error.message : '未知错误'))
  } finally {
    previewLoading.value = false
  }
}
// 模拟数据
const assignments = ref<Assignment[]>([
  { id: '1', title: '数学第一单元测试', type: 'test' } as Assignment,
  { id: '2', title: '语文作文练习', type: 'homework' } as Assignment
])

const students = ref<Student[]>([
  {
    id: '1',
    name: '张三',
    studentNumber: '001',
    class: '三年级一班',
    classId: 'class1',
    createdAt: new Date()
  },
  {
    id: '2',
    name: '李四',
    studentNumber: '002',
    class: '三年级一班',
    classId: 'class1',
    createdAt: new Date()
  },
  {
    id: '3',
    name: '王五',
    studentNumber: '003',
    class: '三年级一班',
    classId: 'class1',
    createdAt: new Date()
  }
])

// 计算属性
const filteredReports = computed(() => {
  let reports = reportStore.reports

  // 状态筛选
  if (filterStatus.value) {
    reports = reports.filter(r => r.status === filterStatus.value)
  }

  // 格式筛选
  if (filterFormat.value) {
    reports = reports.filter(r => r.format === filterFormat.value)
  }

  // 关键词搜索
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    reports = reports.filter(r =>
      r.title.toLowerCase().includes(keyword)
    )
  }

  return reports
})

// 方法
async function loadData() {
  try {
    loading.value = true
    await reportStore.loadReports()
  } catch (error) {
    ElMessage.error('加载报告列表失败')
  } finally {
    loading.value = false
  }
}

function handleFilterChange() {
  // 筛选变化时的处理逻辑
}

function handleSearch() {
  // 搜索时的处理逻辑
}

function handleRefresh() {
  loadData()
}

function handleSelectionChange(selection: ReportInfo[]) {
  reportStore.clearSelection()
  selection.forEach(report => {
    reportStore.toggleReportSelection(report.id)
  })
}

// 获取显示标题的方法
function getDisplayTitle(report: ReportInfo): string {
  // 如果有标题且不为空，直接返回标题
  if (report.title && report.title.trim() !== '') {
    return report.title;
  }

  // 否则生成一个默认标题
  const assignment = assignments.value.find(a => a.id === report.assignmentId);
  const assignmentTitle = assignment ? assignment.title : '未知作业';
  const typeText = getTypeText(report.type);
  const formatText = (report.format || '').toUpperCase();
  const dateText = formatDate(report.createdAt);

  return `${assignmentTitle}-${typeText}-${formatText}-${dateText}`;
}

// 生成默认标题的辅助函数
function generateDefaultTitle(assignmentId: string, type: ReportType): string {
  const assignment = assignments.value.find(a => a.id === assignmentId);
  const assignmentTitle = assignment ? assignment.title : '未知作业';
  const typeText = getTypeText(type);
  const now = new Date().toLocaleDateString('zh-CN');
  return `${assignmentTitle}-${typeText}-${now}`;
}

async function handleGenerate() {
  try {
    // 验证表单
    await generateFormRef.value?.validate()

    // 准备标题 - 如果用户未输入则生成默认标题
    let title = generateForm.value.title?.trim() || '';
    if (!title) {
      title = generateDefaultTitle(generateForm.value.assignmentId, generateForm.value.type);
    }

    // 构建参数，确保标题被正确设置
    const params: GenerateReportParams = {
      title: title,
      assignmentId: generateForm.value.assignmentId,
      type: generateForm.value.type,
      format: generateForm.value.format,
      studentIds: generateForm.value.studentIds,
      includeCharts: generateForm.value.includes.includes('charts'),
      includeTables: generateForm.value.includes.includes('tables'),
      includeAnalysis: generateForm.value.includes.includes('analysis')
    }

    // 调用生成报告的方法，并获取新生成的报告ID
    const newReportId = await reportStore.generateReport(params)

    // 等待报告创建完成后刷新列表
    if (newReportId) {
      // 短暂延迟确保服务器已保存新报告
      await new Promise(resolve => setTimeout(resolve, 500))
      await loadData()

      // 显示成功消息，包含标题信息
      ElMessage.success(`报告 "${title}" 生成任务已提交`)
    }

    showGenerateDialog.value = false

    // 重置表单
    generateForm.value = {
      title: '',
      assignmentId: '',
      type: ReportType.INDIVIDUAL,
      format: ReportFormat.PDF,
      studentIds: [],
      includes: ['charts', 'tables', 'analysis']
    }
  } catch (error) {
    console.error('生成报告失败:', error)
    ElMessage.error('生成报告失败')
  }
}

// 修改 handlePreview 方法以区分个人报告和班级报告
async function handlePreview(report: ReportInfo) {
  try {
    previewLoading.value = true

    if (report.type === 'class') {
      // 班级报告，显示可视化图表
      showClassVisualizationDialog.value = true;
      currentPreviewReport.value = report;
      currentCompleteReport.value = await reportStore.loadCompleteReportData(
        report.assignmentId
      );
    } else {
      // 个人报告，显示原来的预览
      showPreviewDialog.value = true;
      currentPreviewReport.value = report;

      const preview = await reportStore.loadReportPreview(
        report.assignmentId,
        report.type
      );
      currentPreview.value = preview;
    }
  } catch (error) {
    ElMessage.error('加载报告预览失败');
    showPreviewDialog.value = false;
    showClassVisualizationDialog.value = false;
  } finally {
    previewLoading.value = false;
  }
}

// 生成完整报告
async function handleGenerateComplete() {
  try {
    await generateFormRef.value?.validate()

    // 准备标题 - 如果用户未输入则生成默认标题
    let title = generateForm.value.title?.trim() || '';
    if (!title) {
      title = generateDefaultTitle(generateForm.value.assignmentId, generateForm.value.type);
    }

    if (!generateForm.value.assignmentId) {
      ElMessage.warning('请选择作业')
      return
    }

    if (generateForm.value.type === 'individual' && !generateForm.value.studentIds?.length) {
      ElMessage.warning('请选择学生')
      return
    }

    const params: GenerateReportParams = {
      title: title,
      assignmentId: generateForm.value.assignmentId,
      type: generateForm.value.type,
      format: generateForm.value.format,
      studentIds: generateForm.value.studentIds,
      includeCharts: generateForm.value.includes.includes('charts'),
      includeTables: generateForm.value.includes.includes('tables'),
      includeAnalysis: generateForm.value.includes.includes('analysis')
    }

    await reportStore.generateCompleteReport(params)

    // 生成完成后刷新报告列表
    await loadData()

    showGenerateDialog.value = false

    // 如果是班级报告，显示班级可视化对话框，否则显示模板对话框
    if (generateForm.value.type === 'class') {
      showClassVisualizationDialog.value = true
    } else {
      showTemplateDialog.value = true
    }

    currentCompleteReport.value = reportStore.completeReportData
    ElMessage.success(`完整报告 "${title}" 生成成功`)
  } catch (error) {
    ElMessage.error('生成报告失败')
  }
}

// 导出报告
async function handleExport(format: 'pdf' | 'word') {
  if (!currentCompleteReport.value) {
    ElMessage.warning('没有可导出的报告数据')
    return
  }

  try {
    isExporting.value = true

    let blob: Blob
    if (format === 'pdf') {
      blob = await ReportExportService.generatePDF(currentCompleteReport.value)
    } else {
      blob = await ReportExportService.generateWord(currentCompleteReport.value)
    }

    const filename = ReportExportService.generateFilename(currentCompleteReport.value, format)
    ReportExportService.downloadFile(blob, filename)

    ElMessage.success(`${format.toUpperCase()} 报告导出成功`)
  } catch (error) {
    ElMessage.error('导出失败')
  } finally {
    isExporting.value = false
  }
}

async function handleDownload(reportId: string) {
  try {
    await reportStore.downloadReport(reportId)
    ElMessage.success('下载成功')
  } catch (error) {
    ElMessage.error('下载失败')
  }
}

async function handleDownloadFromPreview() {
  if (currentPreviewReport.value) {
    await handleDownload(currentPreviewReport.value.id)
    showPreviewDialog.value = false
  }
}

async function handleDownloadFromVisualization() {
  if (currentPreviewReport.value) {
    await handleDownload(currentPreviewReport.value.id)
    showClassVisualizationDialog.value = false
  }
}

async function handleBatchDownload() {
  try {
    await reportStore.batchDownloadReports(reportStore.selectedReports)
    ElMessage.success('批量下载成功')
  } catch (error) {
    ElMessage.error('批量下载失败')
  }
}

async function handleDelete(report: ReportInfo) {
  try {
    await ElMessageBox.confirm(
      `确定要删除报告"${getDisplayTitle(report)}"吗？删除后无法恢复。`,
      '确认删除',
      { type: 'warning' }
    )

    await reportStore.deleteReport(report.id)
    ElMessage.success('删除成功')

    // 删除后刷新列表
    await loadData()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除报告失败:', error)
      const errorMessage = error instanceof Error ? error.message : '删除失败'
      ElMessage.error(errorMessage)
    }
  }
}

async function handleDropdownCommand(command: string, report: ReportInfo) {
  if (command === 'regenerate') {
    try {
      await ElMessageBox.confirm(
        `确定要重新生成报告"${getDisplayTitle(report)}"吗？`,
        '确认操作',
        { type: 'warning' }
      )

      await reportStore.regenerateReport(report.id)
      ElMessage.success('重新生成任务已提交')

      // 重新生成后刷新列表
      await loadData()
    } catch (error) {
      if (error !== 'cancel') {
        ElMessage.error('重新生成失败')
      }
    }
  } else if (command === 'delete') {
    await handleDelete(report)
  }
}

function getStatusTagType(status: ReportStatus): string {
  switch (status) {
    case 'completed': return 'success'
    case 'generating': return 'warning'
    case 'failed': return 'danger'
    default: return 'info'
  }
}

function getStatusText(status: ReportStatus): string {
  switch (status) {
    case 'pending': return '等待中'
    case 'generating': return '生成中'
    case 'completed': return '已完成'
    case 'failed': return '失败'
    default: return '未知'
  }
}
// 添加引用
const classReportRef = ref<InstanceType<typeof ClassLearningReport> | null>(null)

// 保存为图片的方法
async function saveAsImage() {
  try {
    // 确保有报告数据
    if (!currentCompleteReport.value) {
      ElMessage.warning('没有可保存的报告数据')
      return
    }

    // 获取ClassLearningReport组件的DOM元素
    const reportElement = classReportRef.value?.$el
    if (!reportElement) {
      ElMessage.error('无法获取报告元素')
      return
    }

    // 动态导入html2canvas
    const html2canvas = (await import('html2canvas')).default

    // 显示加载状态
    previewLoading.value = true

    // 使用html2canvas将DOM元素转换为canvas
    const canvas = await html2canvas(reportElement, {
      scale: 2, // 提高图片质量
      useCORS: true,
      backgroundColor: '#ffffff'
    })

    // 将canvas转换为blob
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, 'image/png')
    })

    if (!blob) {
      throw new Error('图片生成失败')
    }

    // 创建下载链接
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${currentCompleteReport.value.basicInfo.title || '班级学习报告'}-${new Date().getTime()}.png`

    // 触发下载
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    // 清理URL对象
    URL.revokeObjectURL(url)

    ElMessage.success('图片保存成功')
  } catch (error) {
    console.error('保存图片失败:', error)
    ElMessage.error('保存图片失败: ' + (error instanceof Error ? error.message : '未知错误'))
  } finally {
    previewLoading.value = false
  }
}
function getTypeText(type: ReportType): string {
  switch (type) {
    case 'individual': return '个人报告'
    case 'class': return '班级报告'
    default: return '未知'
  }
}

// 监听表单变化，当作业或报告类型变化时，自动建议标题
watch([() => generateForm.value.assignmentId, () => generateForm.value.type],
  ([newAssignmentId, newType]) => {
    // 只有当用户未输入标题时才自动生成建议标题
    if (!generateForm.value.title.trim() && newAssignmentId && newType) {
      generateForm.value.title = generateDefaultTitle(newAssignmentId, newType);
    }
  }
)

// 生命周期
onMounted(() => {
  loadData()
})
</script>

<style scoped>
.report-page {
  padding: 20px;
  max-width: 1600px;
  margin: 0 auto;
  background-color: #f5f7fa;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  min-height: 100vh;
  box-sizing: border-box;
}

/* 页面头部 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 32px;
  color: #303133;
  padding: 24px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.header-content h1 {
  font-size: 28px;
  font-weight: 600;
  margin: 0;
  color: #303133;
}

.header-content p {
  color: #606266;
  font-size: 16px;
  margin: 12px 0 0;
}

.header-actions {
  display: flex;
  gap: 16px;
  align-items: flex-start;
}

/* 卡片样式 */
.custom-card {
  background: white;
  border-radius: 16px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  margin-bottom: 32px;
  padding: 24px;
}

.filter-section {
  padding: 24px;
}

.report-list {
  border-radius: 16px;
  overflow: hidden;
  padding: 0;
}

/* 报告标题单元格 */
.report-title-cell {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  flex-wrap: wrap;
}

.title {
  flex: 1;
  font-weight: 500;
  font-size: 15px;
  word-break: break-word;
  line-height: 1.5;
}

.status-tag {
  flex-shrink: 0;
  margin-left: 8px;
}

/* 进度相关 */
.progress-cell {
  width: 100%;
  min-width: 100px;
}

.completed-text {
  color: #10b981;
  font-size: 14px;
}

.failed-text {
  color: #ef4444;
  font-size: 14px;
}

/* 操作按钮 */
.action-buttons {
  display: flex;
  gap: 8px;
  align-items: center;
  padding: 4px 0;
  white-space: nowrap;
}

/* AI风格按钮 */
.ai-button {
  background: linear-gradient(90deg, #409eff, #8a2be2);
  border: none;
  color: white;
  font-size: 14px;
  padding: 10px 20px;
  border-radius: 20px;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.2);
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  height: auto;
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
  padding: 14px 28px;
  font-size: 16px;
}

.ai-button.small {
  padding: 6px 12px;
  font-size: 13px;
  height: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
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

/* 对话框样式 */
:deep(.el-dialog) {
  border-radius: 16px;
}

:deep(.el-dialog__header) {
  padding: 24px;
  border-bottom: 1px solid #e4e7ed;
}

:deep(.el-dialog__body) {
  padding: 24px;
}

:deep(.el-dialog__footer) {
  padding: 24px;
  border-top: 1px solid #e4e7ed;
}

/* 表单样式 */
:deep(.el-form-item) {
  margin-bottom: 24px;
}

:deep(.el-form-item__label) {
  font-size: 16px;
  padding-right: 16px;
}

/* 表单提示文字 */
.form-hint {
  color: #909399;
  font-size: 12px;
  margin-top: 4px;
  line-height: 1.5;
}

/* 表格样式 */
.report-table {
  border-radius: 0;
  overflow: hidden;
  border: 1px solid #e4e7ed;
  box-shadow: none;
}

:deep(.el-table) {
  background-color: white;
  border-collapse: collapse;
  border-spacing: 0;
  width: 100%;
}

:deep(.el-table th) {
  background-color: #e6f7ff;
  color: #303133;
  font-weight: 600;
  padding: 16px;
  font-size: 14px;
  border-bottom: 1px solid #dfe6ec;
  text-align: left;
  white-space: nowrap;
}

:deep(.el-table tr:nth-child(even)) {
  background-color: #f9f9f9;
}

:deep(.el-table td) {
  padding: 16px;
  border-bottom: 1px solid #e9ecef;
  font-size: 14px;
  color: #606266;
  line-height: 1.5;
  text-align: left;
}

:deep(.el-table .cell) {
  white-space: normal;
  word-break: break-word;
  padding: 0 8px;
}

/* 操作列链接 */
.detail-link {
  color: #409eff;
  text-decoration: none;
  font-size: 14px;
  cursor: pointer;
}

.detail-link:hover {
  color: #66b1ff;
  text-decoration: underline;
}

/* 删除按钮样式 */
.delete-btn {
  margin-left: 8px;
  padding: 4px 8px;
  font-size: 12px;
  height: 24px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #dc2626;
}

.delete-btn:hover:not(:disabled) {
  background: #fee2e2;
  border-color: #fca5a5;
  color: #b91c1c;
}

.delete-btn:disabled {
  background: #f9fafb;
  border-color: #e5e7eb;
  color: #9ca3af;
  cursor: not-allowed;
}

/* 分页相关 */
:deep(.el-pagination) {
  padding: 24px 0;
  justify-content: center;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .report-list {
    overflow-x: auto;
  }

  .report-table {
    min-width: 900px;
  }

  :deep(.el-table-column:last-child) {
    width: 100px !important;
  }
}

@media (max-width: 992px) {
  .report-list {
    overflow-x: auto;
  }

  .report-table {
    min-width: 800px;
  }

  :deep(.el-table th) {
    padding: 12px 8px;
    font-size: 13px;
  }

  :deep(.el-table td) {
    padding: 12px 8px;
    font-size: 13px;
  }
}

@media (max-width: 768px) {
  .report-table {
    min-width: 700px;
  }

  :deep(.el-table th) {
    padding: 8px 4px;
    font-size: 12px;
  }

  :deep(.el-table td) {
    padding: 8px 4px;
    font-size: 12px;
  }
}

@media (max-width: 768px) {
  .report-page {
    padding: 12px;
    max-width: 100%;
  }

  .report-list {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }

  .page-header {
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
    padding: 16px;
    margin-bottom: 16px;
  }

  .header-content h1 {
    font-size: 20px;
  }

  .header-content p {
    font-size: 14px;
    margin-top: 8px;
  }

  .header-actions {
    flex-wrap: wrap;
    justify-content: flex-start;
    gap: 8px;
  }

  .custom-card {
    padding: 16px;
    margin-bottom: 16px;
    border-radius: 12px;
  }

  .filter-section {
    padding: 16px;
  }

  .ai-button {
    padding: 10px 16px;
  }

  .ai-button.small {
    padding: 4px 8px;
    font-size: 12px;
    height: 28px;
  }
}

/* 报告模板对话框样式 */
.template-dialog-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.template-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
}

.template-content {
  max-height: 600px;
  overflow-y: auto;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 20px;
  background: white;
}

/* 滚动条样式 */
.template-content::-webkit-scrollbar {
  width: 6px;
}

.template-content::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.template-content::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.template-content::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>
