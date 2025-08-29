<template>
  <div class="error-questions">
    <div class="section-header">
      <h3>易错题相似题练习</h3>
      <div class="header-actions">
        <el-button @click="showAnalysis = !showAnalysis">
          {{ showAnalysis ? '隐藏分析' : '查看分析' }}
        </el-button>
        <el-button 
          type="primary" 
          @click="startPractice"
          :disabled="unmasteredErrors.length === 0"
        >
          开始练习
        </el-button>
        <el-dropdown @command="handleExport">
          <el-button>
            导出相似题<i class="el-icon-arrow-down el-icon--right"></i>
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

    <!-- 错题分析 -->
    <div v-if="showAnalysis" class="analysis-section">
      <div v-if="loading" class="loading">
        <el-skeleton :rows="2" animated />
      </div>
      <div v-else-if="analysis" class="analysis-content">
        <div class="analysis-cards">
          <div class="analysis-card">
            <h4>错误类型分布</h4>
            <div class="chart-container">
              <div 
                v-for="type in analysis.errorTypes" 
                :key="type.type"
                class="progress-item"
              >
                <div class="progress-info">
                  <span>{{ getErrorTypeLabel(type.type) }}</span>
                  <span>{{ type.count }}次 ({{ type.percentage }}%)</span>
                </div>
                <el-progress 
                  :percentage="type.percentage" 
                  :color="getErrorTypeColor(type.type)"
                />
              </div>
            </div>
          </div>
          
          <div class="analysis-card">
            <h4>知识点掌握情况</h4>
            <div class="knowledge-points">
              <div 
                v-for="point in analysis.knowledgePointErrors" 
                :key="point.knowledgePoint"
                class="knowledge-item"
              >
                <div class="knowledge-info">
                  <span>{{ point.knowledgePoint }}</span>
                  <span class="error-rate">错误率: {{ (point.errorRate * 100).toFixed(1) }}%</span>
                </div>
                <el-progress 
                  :percentage="point.errorRate * 100" 
                  :color="getMasteryColor(point.errorRate)"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 筛选器 -->
    <div class="filter-section">
      <el-select v-model="selectedSubject" placeholder="选择学科" clearable>
        <el-option label="全部" value="" />
        <el-option label="数学" value="数学" />
        <el-option label="英语" value="英语" />
        <el-option label="物理" value="物理" />
      </el-select>
      
      <el-select v-model="selectedErrorType" placeholder="错误类型" clearable>
        <el-option label="全部" value="" />
        <el-option label="概念错误" value="conceptual" />
        <el-option label="计算错误" value="calculation" />
        <el-option label="理解错误" value="misunderstanding" />
        <el-option label="粗心错误" value="careless" />
      </el-select>
      
      <el-select v-model="masteredFilter" placeholder="掌握状态" clearable>
        <el-option label="未掌握" value="false" />
        <el-option label="已掌握" value="true" />
      </el-select>
    </div>

    <!-- 错题列表 -->
    <div class="error-list">
      <div 
        v-for="error in filteredErrors" 
        :key="error.id"
        class="error-card"
        :class="{ mastered: error.mastered }"
      >
        <div class="error-header">
          <div class="error-info">
            <h4>{{ error.question.content }}</h4>
            <div class="error-meta">
              <el-tag size="small" :type="getDifficultyTag(error.question.difficulty)">
                {{ error.question.difficulty }}
              </el-tag>
              <el-tag size="small" :type="getErrorTypeTag(error.errorType)">
                {{ getErrorTypeLabel(error.errorType) }}
              </el-tag>
              <span class="attempt-count">尝试次数: {{ error.attemptCount }}</span>
              <span class="score">{{ error.score }}/{{ error.maxScore }}分</span>
            </div>
          </div>
          <div class="error-actions">
            <el-button 
              v-if="!error.mastered"
              size="small" 
              @click="markAsMastered(error.id)"
            >
              标记掌握
            </el-button>
            <el-button 
              size="small" 
              @click="showSimilarQuestions(error)"
            >
              相似题目
            </el-button>
          </div>
        </div>

        <div class="error-content">
          <div class="question-details">
            <div class="student-answer">
              <h5>你的答案:</h5>
              <span class="answer wrong">{{ formatAnswer(error.studentAnswer) }}</span>
            </div>
            <div class="correct-answer">
              <h5>正确答案:</h5>
              <span class="answer correct">{{ formatAnswer(error.question.correctAnswer) }}</span>
            </div>
            <div v-if="error.question.explanation" class="explanation">
              <h5>解析:</h5>
              <p>{{ error.question.explanation }}</p>
            </div>
            <div v-if="error.errorAnalysis" class="error-analysis">
              <h5>错误分析:</h5>
              <p>{{ error.errorAnalysis }}</p>
            </div>
          </div>

          <div class="knowledge-points">
            <h5>知识点:</h5>
            <div class="tags">
              <el-tag 
                v-for="point in error.question.knowledgePoints" 
                :key="point" 
                size="small" 
                class="tag"
              >
                {{ point }}
              </el-tag>
            </div>
          </div>
        </div>

        <!-- 相似题目 -->
        <div v-if="expandedErrorId === error.id" class="similar-questions">
          <h5>相似题目</h5>
          <div v-if="loadingSimilar" class="loading">
            <el-skeleton :rows="2" animated />
          </div>
          <div v-else-if="similarQuestions.length > 0" class="similar-list">
            <div 
              v-for="similar in similarQuestions" 
              :key="similar.id"
              class="similar-item"
            >
              <div class="similar-content">
                <h6>{{ similar.question.content }}</h6>
                <div class="similar-meta">
                  <el-tag size="small" :type="getDifficultyTag(similar.question.difficulty)">
                    {{ similar.question.difficulty }}
                  </el-tag>
                  <span class="similarity">相似度: {{ Math.round(similar.similarity * 100) }}%</span>
                  <el-tag size="small" :type="getSimilarityTypeTag(similar.difficulty)">
                    {{ getSimilarityTypeLabel(similar.difficulty) }}
                  </el-tag>
                </div>
                <div class="similarity-reasons">
                  <strong>相似理由:</strong> {{ similar.similarityReasons.join(', ') }}
                </div>
              </div>
              <div class="similar-actions">
                <el-button size="small" @click="practiceSimilarQuestion(similar)">
                  练习此题
                </el-button>
              </div>
            </div>
          </div>
          <div v-else class="no-similar">
            <el-empty description="暂无相似题目" />
            <el-button 
              type="primary" 
              size="small" 
              @click="generateSimilar(error.questionId)"
              :loading="generatingSimilar"
            >
              生成相似题目
            </el-button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="filteredErrors.length === 0" class="no-data">
      <el-empty description="暂无错题记录" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useErrorQuestionStore } from '@/stores/errorQuestion'
import type { ErrorQuestion, SimilarQuestion } from '@/types'
import { ErrorBookExportService } from '@/services/errorBookExport'
import { ElMessage } from 'element-plus'

const errorQuestionStore = useErrorQuestionStore()

const selectedSubject = ref('')
const selectedErrorType = ref('')
const masteredFilter = ref('')
const showAnalysis = ref(false)
const expandedErrorId = ref('')
const loadingSimilar = ref(false)
const generatingSimilar = ref(false)
const similarQuestions = ref<SimilarQuestion[]>([])
const allSimilarQuestions = ref<SimilarQuestion[]>([]) // 存储所有相似题的数组

// 计算属性
const loading = computed(() => errorQuestionStore.loading)
const error = computed(() => errorQuestionStore.error)
const analysis = computed(() => errorQuestionStore.analysis)
const unmasteredErrors = computed(() => errorQuestionStore.unmasteredErrors)

const filteredErrors = computed(() => {
  let errors = errorQuestionStore.errorQuestions
  
  if (selectedSubject.value) {
    errors = errors.filter(e => e.question.subject === selectedSubject.value)
  }
  
  if (selectedErrorType.value) {
    errors = errors.filter(e => e.errorType === selectedErrorType.value)
  }
  
  if (masteredFilter.value !== '') {
    errors = errors.filter(e => e.mastered === (masteredFilter.value === 'true'))
  }
  
  return errors
})

// 方法
const loadErrorQuestions = async () => {
  await errorQuestionStore.fetchErrorQuestions('student-1')
}

const loadAnalysis = async () => {
  await errorQuestionStore.fetchErrorAnalysis('student-1')
}

const showSimilarQuestions = async (error: ErrorQuestion) => {
  if (expandedErrorId.value === error.id) {
    expandedErrorId.value = ''
    return
  }
  
  expandedErrorId.value = error.id
  loadingSimilar.value = true
  
  await errorQuestionStore.fetchSimilarQuestions(error.questionId)
  similarQuestions.value = errorQuestionStore.getSimilarQuestions(error.questionId)
  
  // 更新所有相似题数组，避免重复添加
  const existingIds = allSimilarQuestions.value.map(q => q.id)
  const newSimilar = similarQuestions.value.filter(q => !existingIds.includes(q.id))
  allSimilarQuestions.value = [...allSimilarQuestions.value, ...newSimilar]
  
  loadingSimilar.value = false
}

const generateSimilar = async (questionId: string) => {
  generatingSimilar.value = true
  
  await errorQuestionStore.generateSimilarQuestionsForError(questionId)
  similarQuestions.value = errorQuestionStore.getSimilarQuestions(questionId)
  
  // 更新所有相似题数组，避免重复添加
  const existingIds = allSimilarQuestions.value.map(q => q.id)
  const newSimilar = similarQuestions.value.filter(q => !existingIds.includes(q.id))
  allSimilarQuestions.value = [...allSimilarQuestions.value, ...newSimilar]
  
  generatingSimilar.value = false
}

const markAsMastered = async (errorId: string) => {
  await errorQuestionStore.markAsMastered(errorId)
}

const startPractice = () => {
  // 开始练习逻辑
  console.log('开始练习')
}

const practiceSimilarQuestion = (similar: SimilarQuestion) => {
  console.log('练习相似题目:', similar)
}

// 导出处理函数
const handleExport = async (format: 'pdf' | 'word') => {
  try {
    ElMessage.info('正在生成文件...')
    
    // 如果还没有获取过所有相似题，则先获取
    if (allSimilarQuestions.value.length === 0) {
      ElMessage.info('正在收集所有相似题目...')
      
      // 获取所有错题的相似题
      for (const error of filteredErrors.value) {
        await errorQuestionStore.fetchSimilarQuestions(error.questionId)
        const similar = errorQuestionStore.getSimilarQuestions(error.questionId)
        allSimilarQuestions.value = [...allSimilarQuestions.value, ...similar]
      }
    }
    
    // 获取所有相似题目数据
    const exportSimilarQuestions = allSimilarQuestions.value
    
    if (exportSimilarQuestions.length === 0) {
      ElMessage.warning('暂无相似题目可导出')
      return
    }
    
    let blob: Blob
    if (format === 'pdf') {
      blob = await ErrorBookExportService.generateSimilarQuestionsPDF(exportSimilarQuestions)
    } else {
      blob = await ErrorBookExportService.generateSimilarQuestionsWord(exportSimilarQuestions)
    }
    
    const filename = ErrorBookExportService.generateFilename('similar-questions', format)
    ErrorBookExportService.downloadFile(blob, filename)
    
    ElMessage.success('导出成功')
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败，请重试')
  }
}

// 辅助方法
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

const getErrorTypeColor = (type: string) => {
  const map: Record<string, string> = {
    conceptual: '#f56c6c',
    calculation: '#e6a23c',
    misunderstanding: '#409eff',
    careless: '#67c23a',
    other: '#909399'
  }
  return map[type] || '#909399'
}

const getDifficultyTag = (difficulty: string) => {
  const map: Record<string, string> = {
    easy: 'success',
    medium: 'warning',
    hard: 'danger'
  }
  return map[difficulty] || ''
}

const getSimilarityTypeTag = (type: string) => {
  const map: Record<string, string> = {
    easier: 'success',
    similar: 'warning',
    harder: 'danger'
  }
  return map[type] || ''
}

const getSimilarityTypeLabel = (type: string) => {
  const map: Record<string, string> = {
    easier: '较简单',
    similar: '相似',
    harder: '较难'
  }
  return map[type] || type
}

const getMasteryColor = (errorRate: number) => {
  if (errorRate > 0.7) return '#f56c6c'
  if (errorRate > 0.4) return '#e6a23c'
  return '#67c23a'
}

const formatAnswer = (answer: string | string[]) => {
  if (Array.isArray(answer)) {
    return answer.join(', ')
  }
  return answer
}

// 生命周期
onMounted(() => {
  loadErrorQuestions()
})
</script>

<style scoped>
.error-questions {
  min-height: 600px;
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

.analysis-section {
  margin-bottom: 20px;
}

.analysis-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 20px;
}

.analysis-card {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 16px;
}

.analysis-card h4 {
  margin: 0 0 12px 0;
  color: #303133;
}

.progress-item {
  margin-bottom: 12px;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 4px;
  font-size: 14px;
}

.knowledge-points {
  margin-top: 12px;
}

.knowledge-item {
  margin-bottom: 12px;
}

.knowledge-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 4px;
  font-size: 14px;
}

.error-rate {
  color: #f56c6c;
}

.filter-section {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.error-list {
  display: grid;
  gap: 20px;
}

.error-card {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 16px;
  transition: all 0.3s ease;
}

.error-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.error-card.mastered {
  background-color: #f0f9ff;
  border-color: #67c23a;
}

.error-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.error-info h4 {
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 600;
}

.error-meta {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
}

.attempt-count, .score {
  color: #909399;
  font-size: 12px;
}

.error-actions {
  display: flex;
  gap: 8px;
}

.error-content {
  margin-bottom: 16px;
}

.question-details {
  margin-bottom: 12px;
}

.student-answer, .correct-answer, .explanation, .error-analysis {
  margin-bottom: 8px;
}

.student-answer h5, .correct-answer h5, .explanation h5, .error-analysis h5 {
  margin: 0 0 4px 0;
  font-size: 14px;
  color: #303133;
}

.answer {
  font-weight: 500;
}

.answer.wrong {
  color: #f56c6c;
}

.answer.correct {
  color: #67c23a;
}

.explanation p, .error-analysis p {
  margin: 0;
  color: #606266;
  font-size: 14px;
}

.knowledge-points h5 {
  margin: 0 0 8px 0;
  font-size: 14px;
  color: #303133;
}

.tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.tag {
  margin-right: 0;
}

.similar-questions {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #e4e7ed;
}

.similar-questions h5 {
  margin: 0 0 12px 0;
  font-size: 14px;
  color: #303133;
}

.similar-list {
  display: grid;
  gap: 12px;
}

.similar-item {
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  padding: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.similar-content h6 {
  margin: 0 0 8px 0;
  font-size: 14px;
}

.similar-meta {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 8px;
}

.similarity {
  color: #909399;
  font-size: 12px;
}

.similarity-reasons {
  font-size: 12px;
  color: #606266;
}

.similar-actions {
  display: flex;
  gap: 8px;
}

.no-similar {
  text-align: center;
  padding: 20px;
}

.no-data {
  text-align: center;
  padding: 40px;
}

.loading {
  padding: 20px;
}
</style>