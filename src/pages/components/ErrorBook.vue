<template>
  <div class="error-book">
    <!-- 学科切换栏 -->
    <div class="subject-tabs-linear">
      <div
        v-for="subject in subjects"
        :key="subject.code"
        class="subject-tab-linear"
        :class="{ active: currentSubject === subject.code }"
        @click="switchSubject(subject.code)"
      >
        <div class="subject-icon">
          <component :is="subject.icon" />
        </div>
        <div class="subject-name">{{ subject.name }}</div>
      </div>
    </div>

    <div class="section-header">
      <h3>{{ currentSubjectName }}错题本</h3>
      <div class="header-actions">
        <el-button @click="refreshData" :loading="loading">
          刷新
        </el-button>
        <el-dropdown @command="handleExport">
          <el-button type="primary">
            导出错题本<i class="el-icon-arrow-down el-icon--right"></i>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="pdf">导出为PDF</el-dropdown-item>
              <el-dropdown-item command="word">导出为Word</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>

    <!-- 统计概览 -->
    <div class="stats-section">
      <div class="stats-cards">
        <div class="stat-card">
          <div class="stat-content">
            <div class="stat-number">{{ errorStats.total }}</div>
            <div class="stat-label">总错题数</div>
          </div>
          <div class="stat-icon total">
            <el-icon><Document /></el-icon>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-content">
            <div class="stat-number">{{ errorStats.mastered }}</div>
            <div class="stat-label">已掌握</div>
          </div>
          <div class="stat-icon mastered">
            <el-icon><Check /></el-icon>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-content">
            <div class="stat-number">{{ errorStats.unmastered }}</div>
            <div class="stat-label">待复习</div>
          </div>
          <div class="stat-icon unmastered">
            <el-icon><Warning /></el-icon>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-content">
            <div class="stat-number">{{ errorStats.masteryRate.toFixed(1) }}%</div>
            <div class="stat-label">掌握率</div>
          </div>
          <div class="stat-icon rate">
            <el-icon><TrendCharts /></el-icon>
          </div>
        </div>
      </div>
    </div>

    <!-- 筛选和搜索 -->
    <div class="filter-section">
      <el-input
        v-model="searchKeyword"
        placeholder="搜索题目内容或知识点"
        style="width: 200px;"
        clearable
        size="small"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>

      <el-select v-model="selectedDifficulty" placeholder="难度" clearable size="small" style="width: 100px;">
        <el-option label="全部" value="" />
        <el-option label="简单" value="easy" />
        <el-option label="中等" value="medium" />
        <el-option label="困难" value="hard" />
      </el-select>

      <el-select v-model="selectedErrorType" placeholder="错误类型" clearable size="small" style="width: 120px;">
        <el-option label="全部" value="" />
        <el-option label="概念错误" value="conceptual" />
        <el-option label="计算错误" value="calculation" />
        <el-option label="理解错误" value="misunderstanding" />
        <el-option label="粗心错误" value="careless" />
      </el-select>

      <el-select v-model="sortBy" placeholder="排序" size="small" style="width: 110px;">
        <el-option label="最新错题" value="newest" />
        <el-option label="错误次数" value="frequency" />
        <el-option label="难度" value="difficulty" />
        <el-option label="掌握程度" value="mastery" />
      </el-select>
    </div>

    <!-- 错题列表 -->
    <div class="error-book-content">
      <div class="list-view">
        <el-table :data="filteredErrors" style="width: 100%">
          <el-table-column prop="question.content" label="题目内容" min-width="300">
            <template #default="{ row }">
              <div class="table-question-content">
                <span>{{ truncateContent(row.question.content, 100) }}</span>
                <div class="table-knowledge-points">
                  <el-tag
                    v-for="point in row.question.knowledgePoints.slice(0, 2)"
                    :key="point"
                    size="small"
                    class="table-tag"
                  >
                    {{ point }}
                  </el-tag>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column prop="question.subject" label="学科" width="80">
            <template #default="{ row }">
              <el-tag size="small" :type="getSubjectTag(row.question.subject)">
                {{ row.question.subject }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="question.difficulty" label="难度" width="70">
            <template #default="{ row }">
              <el-tag size="small" :type="getDifficultyTag(row.question.difficulty)">
                {{ row.question.difficulty }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="errorType" label="错误类型" width="90">
            <template #default="{ row }">
              <el-tag size="small" :type="getErrorTypeTag(row.errorType)">
                {{ getErrorTypeLabel(row.errorType) }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="attemptCount" label="错误次数" width="80" />

          <el-table-column prop="mastered" label="状态" width="80">
            <template #default="{ row }">
              <el-tag
                size="small"
                :type="row.mastered ? 'success' : 'warning'"
              >
                {{ row.mastered ? '已掌握' : '待复习' }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="createdAt" label="错误时间" width="120">
            <template #default="{ row }">
              {{ formatDate(row.createdAt) }}
            </template>
          </el-table-column>

          <el-table-column label="操作" width="200" fixed="right">
            <template #default="{ row }">
              <el-button size="small" @click="viewErrorDetail(row)">
                详情
              </el-button>
              <el-button
                v-if="!row.mastered"
                size="small"
                type="primary"
                @click="practiceError(row)"
              >
                练习
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <div v-if="filteredErrors.length === 0" class="no-data">
      <el-empty description="暂无错题记录" />
    </div>

    <!-- 错题详情对话框 -->
    <el-dialog v-model="detailDialogVisible" title="错题详情" width="80%">
      <div v-if="selectedError" class="error-detail">
        <div class="detail-section">
          <h4>题目内容</h4>
          <div class="question-content">
            <p>{{ selectedError.question.content }}</p>
            <div v-if="selectedError.question.options" class="options-list">
              <div
                v-for="option in selectedError.question.options"
                :key="option.key"
                class="option-item"
              >
                <span class="option-key">{{ option.key }}.</span>
                <span class="option-value">{{ option.value }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <h4>答题情况</h4>
          <div class="answer-comparison">
            <div class="answer-item">
              <span class="answer-label">你的答案:</span>
              <span class="answer-value wrong">{{ formatAnswer(selectedError.studentAnswer) }}</span>
            </div>
            <div class="answer-item">
              <span class="answer-label">正确答案:</span>
              <span class="answer-value correct">{{ formatAnswer(selectedError.question.correctAnswer) }}</span>
            </div>
            <div class="answer-item">
              <span class="answer-label">得分:</span>
              <span class="answer-value">{{ selectedError.score }}/{{ selectedError.maxScore }}</span>
            </div>
          </div>
        </div>

        <div v-if="selectedError.question.explanation" class="detail-section">
          <h4>解析</h4>
          <div class="explanation">
            <p>{{ selectedError.question.explanation }}</p>
          </div>
        </div>

        <div v-if="selectedError.errorAnalysis" class="detail-section">
          <h4>错误分析</h4>
          <div class="error-analysis">
            <p>{{ selectedError.errorAnalysis }}</p>
          </div>
        </div>

        <div class="detail-section">
          <h4>知识点</h4>
          <div class="knowledge-tags">
            <el-tag
              v-for="point in selectedError.question.knowledgePoints"
              :key="point"
              class="knowledge-tag"
            >
              {{ point }}
            </el-tag>
          </div>
        </div>
      </div>

      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
        <el-button
          v-if="!selectedError?.mastered"
          type="primary"
          @click="practiceError(selectedError)"
        >
          重新练习
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useErrorQuestionStore } from '@/stores/errorQuestion'
import type { ErrorQuestion } from '@/types'
import { ErrorBookExportService } from '@/services/errorBookExport'
import { ElMessage } from 'element-plus'
import {
  Document,
  Check,
  Warning,
  TrendCharts,
  Search,
  Grid,
  List,
  CollectionTag,
  Edit,
  Reading,
  ChatLineRound,
  SetUp,
  Compass,
  Management,
  Notebook,
  Files,
  Picture
} from '@element-plus/icons-vue'

// 定义九个学科
const subjects = [
  { code: 'chinese', name: '语文', icon: 'Reading' },
  { code: 'math', name: '数学', icon: 'Edit' },
  { code: 'english', name: '英语', icon: 'ChatLineRound' },
  { code: 'physics', name: '物理', icon: 'SetUp' },
  { code: 'chemistry', name: '化学', icon: 'Compass' },
  { code: 'biology', name: '生物', icon: 'Management' },
  { code: 'history', name: '历史', icon: 'Notebook' },
  { code: 'geography', name: '地理', icon: 'Files' },
  { code: 'politics', name: '政治', icon: 'Picture' }
]

const errorQuestionStore = useErrorQuestionStore()

const currentSubject = ref('chinese')
const searchKeyword = ref('')
const selectedDifficulty = ref('')
const selectedErrorType = ref('')
const sortBy = ref('newest')
const detailDialogVisible = ref(false)
const selectedError = ref<ErrorQuestion | null>(null)

// 计算属性
const loading = computed(() => errorQuestionStore.loading)
const error = computed(() => errorQuestionStore.error)
const errorStats = computed(() => errorQuestionStore.errorStats)
const knowledgeMastery = computed(() => {
  // 只显示当前学科的知识点掌握情况
  return errorQuestionStore.knowledgeMastery.filter(m =>
    errorQuestionStore.errorQuestions
      .filter(e => e.question.subject === getSubjectName(currentSubject.value))
      .some(e => e.question.knowledgePoints.includes(m.knowledgePoint))
  )
})
const weakKnowledgePoints = computed(() => errorQuestionStore.weakKnowledgePoints)
const unmasteredErrors = computed(() => errorQuestionStore.unmasteredErrors)

const currentSubjectName = computed(() => {
  const subject = subjects.find(s => s.code === currentSubject.value)
  return subject ? subject.name : '语文'
})

const filteredErrors = computed(() => {
  // 只显示当前学科的错题
  let errors = [...errorQuestionStore.errorQuestions].filter(
    e => e.question.subject === getSubjectName(currentSubject.value)
  )

  // 搜索过滤
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    errors = errors.filter(error =>
      error.question.content.toLowerCase().includes(keyword) ||
      error.question.knowledgePoints.some(point =>
        point.toLowerCase().includes(keyword)
      )
    )
  }

  // 难度过滤
  if (selectedDifficulty.value) {
    errors = errors.filter(e => e.question.difficulty === selectedDifficulty.value)
  }

  // 错误类型过滤
  if (selectedErrorType.value) {
    errors = errors.filter(e => e.errorType === selectedErrorType.value)
  }

  // 排序
  switch (sortBy.value) {
    case 'newest':
      errors.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      break
    case 'frequency':
      errors.sort((a, b) => b.attemptCount - a.attemptCount)
      break
    case 'difficulty':
      const difficultyOrder = { hard: 3, medium: 2, easy: 1 }
      errors.sort((a, b) => difficultyOrder[b.question.difficulty] - difficultyOrder[a.question.difficulty])
      break
    case 'mastery':
      errors.sort((a, b) => (a.mastered ? 1 : 0) - (b.mastered ? 1 : 0))
      break
  }

  return errors
})

const todayGoal = computed(() => Math.min(5, unmasteredErrors.value.length))
const dailyProgress = computed(() => {
  // 模拟今日进度
  return Math.min(100, (todayGoal.value - 2) / todayGoal.value * 100)
})

// 方法
const loadData = async () => {
  await Promise.all([
    errorQuestionStore.fetchErrorQuestions('student-1'),
    errorQuestionStore.fetchErrorAnalysis('student-1'),
    errorQuestionStore.fetchKnowledgeMastery('student-1')
  ])
}

const refreshData = () => {
  loadData()
}

// 切换学科
const switchSubject = (subjectCode: string) => {
  currentSubject.value = subjectCode
}

// 获取学科名称
const getSubjectName = (subjectCode: string) => {
  const subjectMap: Record<string, string> = {
    math: '数学',
    chinese: '语文',
    english: '英语',
    physics: '物理',
    chemistry: '化学',
    biology: '生物',
    history: '历史',
    geography: '地理',
    politics: '政治'
  }
  return subjectMap[subjectCode] || '语文'
}

const viewErrorDetail = (error: ErrorQuestion) => {
  selectedError.value = error
  detailDialogVisible.value = true
}

const practiceError = (error: ErrorQuestion) => {
  detailDialogVisible.value = false
  console.log('练习错题:', error)
}

const markAsMastered = async (errorId: string) => {
  await errorQuestionStore.markAsMastered(errorId)
}

const startTodayPractice = () => {
  console.log('开始今日练习')
}

const generateStudyPlan = () => {
  console.log('生成学习计划')
}

// 导出处理函数
const handleExport = async (format: 'pdf' | 'word') => {
  try {
    ElMessage.info('正在生成文件...')

    // 获取所有错题数据
    const allErrorQuestions = filteredErrors.value

    if (allErrorQuestions.length === 0) {
      ElMessage.warning('暂无错题可导出')
      return
    }

    let blob: Blob
    if (format === 'pdf') {
      blob = await ErrorBookExportService.generateErrorBookPDF(allErrorQuestions)
    } else {
      blob = await ErrorBookExportService.generateErrorBookWord(allErrorQuestions)
    }

    const filename = ErrorBookExportService.generateFilename(`${currentSubjectName.value}-error-book`, format)
    ErrorBookExportService.downloadFile(blob, filename)

    ElMessage.success('导出成功')
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败，请重试')
  }
}

// 辅助方法
const truncateContent = (content: string, length = 50) => {
  if (content.length <= length) return content
  return content.substring(0, length) + '...'
}

const formatAnswer = (answer: string | string[]) => {
  if (Array.isArray(answer)) {
    return answer.join(', ')
  }
  return answer
}

const formatDate = (date: Date) => {
  return new Date(date).toLocaleDateString()
}

const getDifficultyTag = (difficulty: string) => {
  const map: Record<string, string> = {
    easy: 'success',
    medium: 'warning',
    hard: 'danger'
  }
  return map[difficulty] || ''
}

const getSubjectTag = (subject: string) => {
  const map: Record<string, string> = {
    数学: 'primary',
    语文: 'success',
    英语: 'warning',
    物理: 'danger',
    化学: 'info',
    生物: '',
    历史: 'primary',
    地理: 'success',
    政治: 'warning'
  }
  return map[subject] || ''
}

const getErrorTypeTag = (type: string) => {
  const map: Record<string, string> = {
    conceptual: 'danger',
    calculation: 'warning',
    misunderstanding: 'info',
    careless: 'success',
    other: ''
  }
  return map[type] || ''
}

const getErrorTypeLabel = (type: string) => {
  const map: Record<string, string> = {
    conceptual: '概念错误',
    calculation: '计算错误',
    misunderstanding: '理解错误',
    careless: '粗心错误',
    other: '其他错误'
  }
  return map[type] || type
}

const getMasteryColor = (errorRate: number) => {
  if (errorRate > 0.7) return '#f56c6c'
  if (errorRate > 0.4) return '#e6a23c'
  return '#67c23a'
}

const getMasteryLevelLabel = (level: string) => {
  const map: Record<string, string> = {
    beginner: '初学',
    intermediate: '入门',
    advanced: '熟练',
    mastered: '掌握'
  }
  return map[level] || level
}

const formatDailyProgress = (percentage: number) => {
  return `今日进度 ${Math.round(percentage)}%`
}

// 监听学科变化，重新加载数据
watch(currentSubject, () => {
  // 这里可以添加特定学科的数据加载逻辑
  console.log(`切换到学科: ${currentSubject.value}`)
})

// 生命周期
onMounted(() => {
  loadData()
})
</script>

<style scoped>
.error-book {
  min-height: 600px;
}

/* 学科切换栏样式 - 线性标签页版本 */
.subject-tabs-linear {
  display: flex;
  border-bottom: 1px solid #e4e7ed;
  margin-bottom: 20px;
  padding: 0 10px;
}

.subject-tab-linear {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 10px 15px;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  color: #606266;
}

.subject-tab-linear:hover {
  color: #409eff;
}

.subject-tab-linear.active {
  color: #409eff;
}

.subject-tab-linear.active::after {
  content: '';
  position: absolute;
  bottom: -1px;
  left: 0;
  right: 0;
  height: 2px;
  background-color: #409eff;
}

.subject-icon {
  font-size: 18px;
  margin-bottom: 4px;
}

.subject-name {
  font-size: 14px;
  font-weight: 500;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h3 {
  margin: 0;
  color: #303133;
  font-size: 18px;
  font-weight: 600;
}

.stats-section {
  margin-bottom: 20px;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.stat-card {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-content {
  flex: 1;
}

.stat-number {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

.stat-icon.total {
  background-color: #ecf5ff;
  color: #409eff;
}

.stat-icon.mastered {
  background-color: #f0f9ff;
  color: #67c23a;
}

.stat-icon.unmastered {
  background-color: #fef0f0;
  color: #f56c6c;
}

.stat-icon.rate {
  background-color: #fdf6ec;
  color: #e6a23c;
}

.filter-section {
  display: flex;
  gap: 10px;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: nowrap;
}

.error-book-content {
  margin-bottom: 20px;
}

.list-view {
  background-color: #fff;
  border-radius: 8px;
  overflow: hidden;
}

.table-question-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.table-knowledge-points {
  display: flex;
  gap: 4px;
}

.table-tag {
  margin-right: 0;
}

.no-data {
  text-align: center;
  padding: 40px;
}

.error-detail {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.detail-section h4 {
  margin: 0 0 12px 0;
  color: #303133;
}

.question-content {
  background-color: #f8f9fa;
  padding: 16px;
  border-radius: 6px;
}

.options-list {
  margin-top: 12px;
}

.option-item {
  margin-bottom: 4px;
}

.option-key {
  font-weight: 500;
  margin-right: 8px;
}

.answer-comparison {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.answer-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.answer-label {
  min-width: 80px;
  color: #909399;
}

.answer-value {
  font-weight: 500;
}

.explanation, .error-analysis {
  background-color: #f8f9fa;
  padding: 16px;
  border-radius: 6px;
  color: #606266;
  line-height: 1.5;
}

.knowledge-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.knowledge-tag {
  margin-right: 0;
}
</style>
