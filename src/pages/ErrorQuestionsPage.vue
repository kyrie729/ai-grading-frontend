<template>
  <div class="error-questions">
    <div class="header">
      <h2>易错题相似题练习</h2>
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
            <h3>{{ error.question.content }}</h3>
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
              <h4>你的答案:</h4>
              <span class="answer wrong">{{ formatAnswer(error.studentAnswer) }}</span>
            </div>
            <div class="correct-answer">
              <h4>正确答案:</h4>
              <span class="answer correct">{{ formatAnswer(error.question.correctAnswer) }}</span>
            </div>
            <div v-if="error.question.explanation" class="explanation">
              <h4>解析:</h4>
              <p>{{ error.question.explanation }}</p>
            </div>
            <div v-if="error.errorAnalysis" class="error-analysis">
              <h4>错误分析:</h4>
              <p>{{ error.errorAnalysis }}</p>
            </div>
          </div>

          <div class="knowledge-points">
            <h4>知识点:</h4>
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
          <h4>相似题目</h4>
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
                <h5>{{ similar.question.content }}</h5>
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

    <!-- 练习对话框 -->
    <el-dialog v-model="practiceDialogVisible" title="错题练习" width="80%">
      <div v-if="practiceSession" class="practice-content">
        <div class="practice-progress">
          <el-progress 
            :percentage="practiceProgress" 
            :format="formatProgress"
          />
        </div>
        <div class="practice-question">
          <h3>{{ currentQuestion?.content }}</h3>
          <div v-if="currentQuestion?.options" class="question-options">
            <el-radio-group v-model="currentAnswer">
              <el-radio 
                v-for="option in currentQuestion.options" 
                :key="option.key"
                :label="option.key"
              >
                {{ option.key }}. {{ option.value }}
              </el-radio>
            </el-radio-group>
          </div>
          <div v-else class="text-input">
            <el-input 
              v-model="currentAnswer" 
              type="textarea" 
              placeholder="请输入答案"
            />
          </div>
        </div>
      </div>
      <template #footer>
        <el-button @click="practiceDialogVisible = false">取消</el-button>
        <el-button 
          type="primary" 
          @click="submitPracticeAnswer"
          :disabled="!currentAnswer"
        >
          提交答案
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useErrorQuestionStore } from '@/stores/errorQuestion'
import type { ErrorQuestion, SimilarQuestion } from '@/types'

const errorQuestionStore = useErrorQuestionStore()

const selectedSubject = ref('')
const selectedErrorType = ref('')
const masteredFilter = ref('')
const showAnalysis = ref(false)
const expandedErrorId = ref('')
const loadingSimilar = ref(false)
const generatingSimilar = ref(false)
const similarQuestions = ref<SimilarQuestion[]>([])
const practiceDialogVisible = ref(false)
const currentAnswer = ref('')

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

const practiceSession = computed(() => errorQuestionStore.practiceSession)
const practiceProgress = computed(() => {
  if (!practiceSession.value) return 0
  const answered = Object.keys(practiceSession.value.answers).length
  return (answered / practiceSession.value.questions.length) * 100
})

const currentQuestion = computed(() => {
  if (!practiceSession.value) return null
  const answered = Object.keys(practiceSession.value.answers).length
  return practiceSession.value.questions[answered]?.question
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
  
  loadingSimilar.value = false
}

const generateSimilar = async (questionId: string) => {
  generatingSimilar.value = true
  
  await errorQuestionStore.generateSimilarQuestionsForError(questionId)
  similarQuestions.value = errorQuestionStore.getSimilarQuestions(questionId)
  
  generatingSimilar.value = false
}

const markAsMastered = async (errorId: string) => {
  await errorQuestionStore.markAsMastered(errorId)
}

const startPractice = async () => {
  await errorQuestionStore.createPracticeSession({
    studentId: 'student-1',
    questionCount: 5,
    includeSimilarQuestions: true
  })
  
  if (errorQuestionStore.practiceSession) {
    practiceDialogVisible.value = true
    currentAnswer.value = ''
  }
}

const submitPracticeAnswer = async () => {
  if (!practiceSession.value || !currentQuestion.value) return
  
  const success = await errorQuestionStore.submitAnswer(
    practiceSession.value.id,
    currentQuestion.value.id,
    currentAnswer.value,
    60 // 模拟时间
  )
  
  if (success) {
    currentAnswer.value = ''
    
    // 检查是否完成所有题目
    const answered = Object.keys(practiceSession.value.answers).length
    if (answered >= practiceSession.value.questions.length) {
      await errorQuestionStore.completeSession(practiceSession.value.id)
      practiceDialogVisible.value = false
    }
  }
}

const practiceSimilarQuestion = (similar: SimilarQuestion) => {
  // 实现相似题目的练习逻辑
  console.log('练习相似题目:', similar)
}

const formatProgress = (percentage: number) => {
  if (!practiceSession.value) return '0%'
  const answered = Object.keys(practiceSession.value.answers).length
  return `${answered}/${practiceSession.value.questions.length}`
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
  padding: 20px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.header-actions {
  display: flex;
  gap: 10px;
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

.error-info h3 {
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

.student-answer h4, .correct-answer h4, .explanation h4, .error-analysis h4 {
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

.knowledge-points h4 {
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

.similar-questions h4 {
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

.similar-content h5 {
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

.practice-content {
  min-height: 400px;
}

.practice-progress {
  margin-bottom: 20px;
}

.practice-question h3 {
  margin: 0 0 16px 0;
}

.question-options {
  margin-bottom: 16px;
}

.text-input {
  margin-bottom: 16px;
}
</style>