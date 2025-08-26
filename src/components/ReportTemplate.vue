<template>
  <div class="report-template">
    <!-- 报告头部 -->
    <div class="report-header">
      <h1 class="report-title">{{ getReportTitle() }}</h1>
      <div class="report-info">
        <div v-if="reportData.basicInfo.reportType === 'individual'" class="info-item">
          <span class="label">学生姓名：</span>
          <span class="value">{{ reportData.basicInfo.studentName }}</span>
        </div>
        <div class="info-item">
          <span class="label">班级：</span>
          <span class="value">{{ reportData.basicInfo.className }}</span>
        </div>
        <div class="info-item">
          <span class="label">作业名称：</span>
          <span class="value">{{ reportData.basicInfo.assignmentName }}</span>
        </div>
        <div class="info-item">
          <span class="label">生成时间：</span>
          <span class="value">{{ formatDate(reportData.basicInfo.generatedAt) }}</span>
        </div>
      </div>
    </div>

    <!-- 学情数据 -->
    <div class="report-section">
      <h2 class="section-title">学情数据</h2>
      <div class="learning-data">
        <div class="data-overview">
          <div class="overview-card">
            <div class="card-title">总分</div>
            <div class="card-value">{{ reportData.learningData.totalScore }}</div>
          </div>
          <div class="overview-card">
            <div class="card-title">平均分</div>
            <div class="card-value">{{ reportData.learningData.averageScore }}</div>
          </div>
          <div class="overview-card">
            <div class="card-title">班级排名</div>
            <div class="card-value">{{ reportData.learningData.rank }}/{{ reportData.learningData.totalStudents }}</div>
          </div>
          <div class="overview-card">
            <div class="card-title">正确率</div>
            <div class="card-value">{{ (reportData.learningData.correctRate * 100).toFixed(1) }}%</div>
          </div>
        </div>

        <div class="weakness-analysis">
          <h3>弱点分析</h3>
          <div class="weakness-list">
            <div 
              v-for="weakness in reportData.learningData.weaknessAnalysis" 
              :key="weakness.topic"
              class="weakness-item"
            >
              <div class="weakness-header">
                <span class="weakness-topic">{{ weakness.subject }} - {{ weakness.topic }}</span>
                <div class="weakness-rating">
                  <span 
                    v-for="star in 5" 
                    :key="star"
                    class="star"
                    :class="{ active: star <= weakness.weaknessLevel }"
                  >★</span>
                </div>
              </div>
              <div class="weakness-stats">
                <span class="error-rate">错误率: {{ (weakness.errorRate * 100).toFixed(1) }}%</span>
                <span class="improvement">改进建议: {{ weakness.improvement }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 学情总结 -->
    <div class="report-section">
      <h2 class="section-title">学情总结</h2>
      <div class="learning-summary">
        <div class="summary-item">
          <h3>整体表现</h3>
          <p>{{ reportData.learningSummary.overallPerformance }}</p>
        </div>
        <div class="summary-item">
          <h3>优势</h3>
          <ul>
            <li v-for="strength in reportData.learningSummary.strengths" :key="strength">
              {{ strength }}
            </li>
          </ul>
        </div>
        <div class="summary-item">
          <h3>待提高</h3>
          <ul>
            <li v-for="weakness in reportData.learningSummary.weaknesses" :key="weakness">
              {{ weakness }}
            </li>
          </ul>
        </div>
        <div class="summary-item">
          <h3>进步情况</h3>
          <p>{{ reportData.learningSummary.progress }}</p>
        </div>
      </div>
    </div>

    <!-- 备考建议 -->
    <div class="report-section">
      <h2 class="section-title">备考建议</h2>
      <div class="exam-advice">
        <div class="advice-item">
          <h3>学习计划</h3>
          <p>{{ reportData.examAdvice.studyPlan }}</p>
        </div>
        <div class="advice-item">
          <h3>重点知识点</h3>
          <ul>
            <li v-for="point in reportData.examAdvice.keyPoints" :key="point">
              {{ point }}
            </li>
          </ul>
        </div>
        <div class="advice-item">
          <h3>常见错误</h3>
          <ul>
            <li v-for="mistake in reportData.examAdvice.commonMistakes" :key="mistake">
              {{ mistake }}
            </li>
          </ul>
        </div>
        <div class="advice-item">
          <h3>时间安排</h3>
          <p>{{ reportData.examAdvice.timeline }}</p>
        </div>
      </div>
    </div>

    <!-- 考点分析 -->
    <div class="report-section">
      <h2 class="section-title">考点分析</h2>
      <div class="exam-point-analysis">
        <div 
          v-for="point in reportData.examPointAnalysis" 
          :key="point.knowledgePoint"
          class="point-item"
        >
          <div class="point-header">
            <div class="point-info">
              <span class="chapter">{{ point.chapter }}</span>
              <span class="knowledge-point">{{ point.knowledgePoint }}</span>
            </div>
            <div class="point-ratings">
              <div class="rating-item">
                <span class="rating-label">难度:</span>
                <div class="star-rating">
                  <span 
                    v-for="star in 5" 
                    :key="star"
                    class="star"
                    :class="{ active: star <= point.difficulty }"
                  >★</span>
                </div>
              </div>
              <div class="rating-item">
                <span class="rating-label">重要性:</span>
                <div class="star-rating">
                  <span 
                    v-for="star in 5" 
                    :key="star"
                    class="star"
                    :class="{ active: star <= point.importance }"
                  >★</span>
                </div>
              </div>
              <div class="rating-item">
                <span class="rating-label">易错指数:</span>
                <span class="error-rate">{{ (point.errorRate * 100).toFixed(1) }}%</span>
              </div>
              <div class="rating-item">
                <span class="rating-label">掌握程度:</span>
                <div class="progress-bar">
                  <div 
                    class="progress-fill"
                    :style="{ width: `${point.masteryLevel}%` }"
                  ></div>
                </div>
                <span class="progress-text">{{ point.masteryLevel }}%</span>
              </div>
            </div>
          </div>
          <div class="point-details">
            <div class="common-errors">
              <h4>常见错误:</h4>
              <ul>
                <li v-for="error in point.commonErrors" :key="error">
                  {{ error }}
                </li>
              </ul>
            </div>
            <div class="examples">
              <h4>例题:</h4>
              <div 
                v-for="example in point.examples" 
                :key="example.question"
                class="example-item"
              >
                <div class="question">{{ example.question }}</div>
                <div class="answer">答案: {{ example.answer }}</div>
                <div class="explanation">解析: {{ example.explanation }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 弱点训练试题 -->
    <div class="report-section">
      <h2 class="section-title">弱点训练试题</h2>
      <div class="weakness-training">
        <div 
          v-for="question in reportData.weaknessTraining" 
          :key="question.id"
          class="question-item"
        >
          <div class="question-header">
            <span class="question-type">{{ getQuestionTypeText(question.type) }}</span>
            <div class="question-rating">
              <span 
                v-for="star in 5" 
                :key="star"
                class="star"
                :class="{ active: star <= question.difficulty }"
              >★</span>
            </div>
          </div>
          <div class="question-content">
            <div class="question-text">{{ question.question }}</div>
            <div v-if="question.options" class="question-options">
              <div 
                v-for="(option, index) in question.options" 
                :key="index"
                class="option"
              >
                {{ String.fromCharCode(65 + index) }}. {{ option }}
              </div>
            </div>
          </div>
          <div class="question-answer">
            <div class="correct-answer">
              <strong>正确答案:</strong> {{ question.correctAnswer }}
            </div>
            <div class="explanation">
              <strong>解析:</strong> {{ question.explanation }}
            </div>
          </div>
          <div v-if="question.similarQuestions.length > 0" class="similar-questions">
            <h4>相似题目:</h4>
            <div 
              v-for="similar in question.similarQuestions" 
              :key="similar.id"
              class="similar-item"
            >
              <div class="similar-question">{{ similar.question }}</div>
              <div class="similar-difficulty">难度: {{ similar.difficulty }}星</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { CompleteReportData } from '@/types/report'

interface Props {
  reportData: CompleteReportData
}

const props = defineProps<Props>()

function formatDate(date: Date): string {
  return date.toLocaleDateString('zh-CN')
}

function getQuestionTypeText(type: string): string {
  const typeMap: Record<string, string> = {
    'multiple_choice': '选择题',
    'fill_blank': '填空题',
    'essay': '问答题',
    'calculation': '计算题'
  }
  return typeMap[type] || type
}

function getReportTitle(): string {
  if (props.reportData.basicInfo.reportType === 'individual') {
    return props.reportData.basicInfo.studentName + '个人学情报告分析'
  } else {
    return '班级学情报告分析'
  }
}
</script>

<style scoped>
.report-template {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  line-height: 1.6;
  color: #333;
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
  background: white;
}

.report-header {
  text-align: center;
  margin-bottom: 40px;
  padding-bottom: 20px;
  border-bottom: 2px solid #e0e0e0;
}

.report-title {
  font-size: 28px;
  font-weight: bold;
  color: #1a1a1a;
  margin-bottom: 20px;
}

.report-info {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 20px;
}

.info-item {
  display: flex;
  align-items: center;
}

.label {
  font-weight: 600;
  margin-right: 8px;
  color: #666;
}

.value {
  color: #333;
}

.report-section {
  margin-bottom: 40px;
}

.section-title {
  font-size: 24px;
  font-weight: bold;
  color: #1a1a1a;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #e0e0e0;
}

/* 学情数据样式 */
.learning-data .data-overview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.overview-card {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 8px;
  text-align: center;
  border: 1px solid #e9ecef;
}

.card-title {
  font-size: 14px;
  color: #666;
  margin-bottom: 10px;
}

.card-value {
  font-size: 24px;
  font-weight: bold;
  color: #2c3e50;
}

.weakness-analysis h3 {
  font-size: 18px;
  margin-bottom: 15px;
  color: #2c3e50;
}

.weakness-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.weakness-item {
  background: #f8f9fa;
  padding: 15px;
  border-radius: 8px;
  border-left: 4px solid #e74c3c;
}

.weakness-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.weakness-topic {
  font-weight: 600;
  color: #2c3e50;
}

.weakness-rating {
  display: flex;
  gap: 2px;
}

.star {
  color: #ddd;
  font-size: 16px;
}

.star.active {
  color: #f39c12;
}

.weakness-stats {
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 14px;
}

.error-rate {
  color: #e74c3c;
  font-weight: 600;
}

.improvement {
  color: #666;
}

/* 学情总结样式 */
.learning-summary {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
}

.summary-item h3 {
  font-size: 18px;
  color: #2c3e50;
  margin-bottom: 10px;
}

.summary-item ul {
  list-style: none;
  padding: 0;
}

.summary-item li {
  padding: 5px 0;
  padding-left: 20px;
  position: relative;
}

.summary-item li:before {
  content: "•";
  color: #3498db;
  font-weight: bold;
  position: absolute;
  left: 0;
}

/* 备考建议样式 */
.exam-advice {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
}

.advice-item h3 {
  font-size: 18px;
  color: #2c3e50;
  margin-bottom: 10px;
}

.advice-item ul {
  list-style: none;
  padding: 0;
}

.advice-item li {
  padding: 5px 0;
  padding-left: 20px;
  position: relative;
}

.advice-item li:before {
  content: "✓";
  color: #27ae60;
  font-weight: bold;
  position: absolute;
  left: 0;
}

/* 考点分析样式 */
.exam-point-analysis {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.point-item {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 8px;
  border: 1px solid #e9ecef;
}

.point-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 15px;
}

.point-info {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.chapter {
  font-weight: 600;
  color: #2c3e50;
  font-size: 16px;
}

.knowledge-point {
  color: #666;
  font-size: 14px;
}

.point-ratings {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.rating-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.rating-label {
  font-size: 14px;
  color: #666;
  min-width: 60px;
}

.star-rating {
  display: flex;
  gap: 2px;
}

.progress-bar {
  width: 60px;
  height: 8px;
  background: #e0e0e0;
  border-radius: 4px;
  overflow: hidden;
  margin-right: 8px;
}

.progress-fill {
  height: 100%;
  background: #3498db;
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 12px;
  color: #666;
  min-width: 35px;
}

.point-details {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.common-errors h4,
.examples h4 {
  font-size: 16px;
  color: #2c3e50;
  margin-bottom: 10px;
}

.common-errors ul {
  list-style: none;
  padding: 0;
}

.common-errors li {
  padding: 3px 0;
  padding-left: 15px;
  position: relative;
  font-size: 14px;
}

.common-errors li:before {
  content: "×";
  color: #e74c3c;
  position: absolute;
  left: 0;
}

.example-item {
  background: white;
  padding: 10px;
  border-radius: 4px;
  margin-bottom: 10px;
  border: 1px solid #e0e0e0;
}

.question {
  font-weight: 600;
  margin-bottom: 5px;
}

.answer {
  color: #27ae60;
  font-weight: 600;
  margin-bottom: 5px;
}

.explanation {
  color: #666;
  font-size: 14px;
}

/* 弱点训练试题样式 */
.weakness-training {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.question-item {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 8px;
  border: 1px solid #e9ecef;
}

.question-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.question-type {
  background: #3498db;
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
}

.question-content {
  margin-bottom: 15px;
}

.question-text {
  font-weight: 600;
  margin-bottom: 10px;
}

.question-options {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.option {
  padding: 5px 0;
}

.question-answer {
  background: white;
  padding: 15px;
  border-radius: 4px;
  border: 1px solid #e0e0e0;
  margin-bottom: 15px;
}

.correct-answer {
  color: #27ae60;
  font-weight: 600;
  margin-bottom: 10px;
}

.explanation {
  color: #666;
  line-height: 1.5;
}

.similar-questions h4 {
  font-size: 16px;
  color: #2c3e50;
  margin-bottom: 10px;
}

.similar-item {
  background: white;
  padding: 10px;
  border-radius: 4px;
  border: 1px solid #e0e0e0;
  margin-bottom: 8px;
}

.similar-question {
  font-size: 14px;
  margin-bottom: 5px;
}

.similar-difficulty {
  font-size: 12px;
  color: #666;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .report-template {
    padding: 15px;
  }
  
  .report-info {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .learning-data .data-overview {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .learning-summary,
  .exam-advice {
    grid-template-columns: 1fr;
  }
  
  .point-details {
    grid-template-columns: 1fr;
  }
  
  .point-header {
    flex-direction: column;
    gap: 10px;
  }
}
</style>