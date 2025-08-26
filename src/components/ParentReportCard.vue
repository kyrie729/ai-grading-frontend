<template>
  <el-card class="parent-report-card">
    <template #header>
      <div class="report-header">
        <div class="header-info">
          <h3>{{ report.studentName || '未知学生' }} - 家长沟通报告</h3>
          <p class="report-period">
            {{ formatDate(report.reportPeriod?.startDate) }} 至 
            {{ formatDate(report.reportPeriod?.endDate) }}
          </p>
        </div>
        <div class="header-actions">
          <el-button link @click="showPreview = !showPreview">
            {{ showPreview ? '收起' : '展开' }}
          </el-button>
          <el-dropdown @command="handleCommand">
            <el-button link :icon="MoreFilled" />
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="download" :icon="Download">下载报告</el-dropdown-item>
                <el-dropdown-item command="share" :icon="Share">分享</el-dropdown-item>
                <el-dropdown-item command="regenerate" :icon="Refresh">重新生成</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
    </template>

    <!-- 总体表现概览 -->
    <div class="performance-overview">
      <div class="score-display">
        <div class="score-circle">
          <el-progress 
            type="circle" 
            :percentage="report.overallPerformance?.score || 0" 
            :color="getScoreColor(report.overallPerformance?.score || 0)"
            :width="80"
          />
        </div>
        <div class="score-info">
          <h4>总体表现</h4>
          <p class="trend" :class="getTrendClass(report.overallPerformance?.trend)">
            <el-icon>
              <component :is="getTrendIcon(report.overallPerformance?.trend)" />
            </el-icon>
            {{ getTrendText(report.overallPerformance?.trend) }}
          </p>
        </div>
      </div>
      <div class="summary">
        <p>{{ report.overallPerformance?.summary }}</p>
      </div>
    </div>

    <!-- 详细内容 -->
    <el-collapse-transition>
      <div v-show="showPreview" class="report-details">
        <!-- 学科分析 -->
        <div class="section">
          <h4 class="section-title">学科表现分析</h4>
          <div class="subject-grid">
                      <div 
            v-for="subject in (report.subjectAnalysis || [])" 
            :key="subject.subject"
            class="subject-card"
          >
              <div class="subject-header">
                <span class="subject-name">{{ subject.subject || '未知学科' }}</span>
                <div class="score-change">
                  <span class="current-score">{{ subject.currentScore || 0 }}分</span>
                  <span 
                    v-if="subject.previousScore" 
                    class="score-diff"
                    :class="getScoreDiffClass((subject.currentScore || 0) - (subject.previousScore || 0))"
                  >
                    {{ formatScoreDiff((subject.currentScore || 0) - (subject.previousScore || 0)) }}
                  </span>
                </div>
              </div>
              
              <div class="subject-details">
                <div class="strengths" v-if="subject.strengths && subject.strengths.length > 0">
                  <h5>优势</h5>
                  <ul>
                    <li v-for="strength in (subject.strengths || [])" :key="strength">
                      {{ strength }}
                    </li>
                  </ul>
                </div>
                
                <div class="weaknesses" v-if="subject.weaknesses && subject.weaknesses.length > 0">
                  <h5>待改进</h5>
                  <ul>
                    <li v-for="weakness in (subject.weaknesses || [])" :key="weakness">
                      {{ weakness }}
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 家长建议 -->
        <div class="section">
          <h4 class="section-title">家长指导建议</h4>
          <div class="suggestions-grid">
                      <div 
            v-for="suggestion in (report.suggestions || [])" 
            :key="suggestion.category"
            class="suggestion-item"
          >
              <div class="suggestion-header">
                <el-icon class="category-icon">
                  <component :is="getCategoryIcon(suggestion.category || '')" />
                </el-icon>
                <h5>{{ getCategoryTitle(suggestion.category || '') }}</h5>
              </div>
                              <p class="suggestion-description">{{ suggestion.description || '' }}</p>
              <div class="action-items" v-if="suggestion.actionItems && suggestion.actionItems.length > 0">
                <h6>具体行动</h6>
                <ul>
                  <li v-for="action in (suggestion.actionItems || [])" :key="action">
                    {{ action }}
                  </li>
                </ul>
              </div>
              <div class="expected-outcome">
                <strong>预期效果：</strong>{{ suggestion.expectedOutcome || '' }}
              </div>
            </div>
          </div>
        </div>

        <!-- 下一步计划 -->
        <div class="section">
          <h4 class="section-title">下一步学习计划</h4>
                  <ul class="next-steps">
          <li v-for="step in (report.nextSteps || [])" :key="step">
            {{ step }}
          </li>
        </ul>
        </div>

        <!-- 教师评语 -->
        <div class="section">
          <h4 class="section-title">教师评语</h4>
          <div class="teacher-comments">
            <p>{{ report.teacherComments || '' }}</p>
          </div>
        </div>
      </div>
    </el-collapse-transition>

    <template #footer>
      <div class="report-footer">
        <span class="generated-time">
          生成时间：{{ formatDate(report.generatedAt || '') }}
        </span>
        <div class="footer-actions">
          <el-button size="small" @click="$emit('download', report)">
            下载报告
          </el-button>
          <el-button size="small" type="primary" @click="$emit('share', report)">
            分享给家长
          </el-button>
        </div>
      </div>
    </template>
  </el-card>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import {
  MoreFilled,
  Download,
  Share,
  Refresh,
  TrendCharts,
  ArrowUp,
  ArrowDown,
  Minus,
  House,
  ChatDotRound,
  Reading,
  Trophy,
} from '@element-plus/icons-vue'
import type { ParentCommunicationReport } from '@/types/suggestion'
import { formatDate } from '@/utils/date'

interface Props {
  report: ParentCommunicationReport
}

interface Emits {
  (e: 'download', report: ParentCommunicationReport): void
  (e: 'share', report: ParentCommunicationReport): void
  (e: 'regenerate', report: ParentCommunicationReport): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const showPreview = ref(false)

// 获取分数颜色
const getScoreColor = (score: number) => {
  if (score >= 90) return '#67c23a'
  if (score >= 80) return '#e6a23c'
  if (score >= 60) return '#f56c6c'
  return '#909399'
}

// 获取趋势图标
const getTrendIcon = (trend: string) => {
  const iconMap = {
    improving: ArrowUp,
    stable: Minus,
    declining: ArrowDown,
  }
  return iconMap[trend as keyof typeof iconMap] || Minus
}

// 获取趋势文本
const getTrendText = (trend: string) => {
  const textMap = {
    improving: '进步中',
    stable: '保持稳定',
    declining: '需要关注',
  }
  return textMap[trend as keyof typeof textMap] || '未知'
}

// 获取趋势样式类
const getTrendClass = (trend: string) => {
  return `trend-${trend}`
}

// 获取分数差异样式类
const getScoreDiffClass = (diff: number) => {
  if (diff > 0) return 'score-up'
  if (diff < 0) return 'score-down'
  return 'score-same'
}

// 格式化分数差异
const formatScoreDiff = (diff: number) => {
  if (diff > 0) return `+${diff}`
  return diff.toString()
}

// 获取类别图标
const getCategoryIcon = (category: string) => {
  const iconMap = {
    home_support: House,
    communication: ChatDotRound,
    resources: Reading,
    motivation: Trophy,
  }
  return iconMap[category as keyof typeof iconMap] || House
}

// 获取类别标题
const getCategoryTitle = (category: string) => {
  const titleMap = {
    home_support: '家庭支持',
    communication: '沟通建议',
    resources: '学习资源',
    motivation: '激励方法',
  }
  return titleMap[category as keyof typeof titleMap] || category
}

// 处理下拉菜单命令
const handleCommand = (command: string) => {
  switch (command) {
    case 'download':
      emit('download', props.report)
      break
    case 'share':
      emit('share', props.report)
      break
    case 'regenerate':
      emit('regenerate', props.report)
      break
  }
}
</script>

<style scoped>
.parent-report-card {
  margin-bottom: 20px;
}

.report-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.header-info h3 {
  margin: 0 0 4px 0;
  color: #303133;
}

.report-period {
  margin: 0;
  color: #909399;
  font-size: 14px;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.performance-overview {
  display: flex;
  gap: 20px;
  align-items: center;
  margin-bottom: 20px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
}

.score-display {
  display: flex;
  gap: 16px;
  align-items: center;
}

.score-info h4 {
  margin: 0 0 8px 0;
  color: #303133;
}

.trend {
  display: flex;
  align-items: center;
  gap: 4px;
  margin: 0;
  font-size: 14px;
  font-weight: 500;
}

.trend-improving {
  color: #67c23a;
}

.trend-stable {
  color: #e6a23c;
}

.trend-declining {
  color: #f56c6c;
}

.summary {
  flex: 1;
}

.summary p {
  margin: 0;
  color: #606266;
  line-height: 1.6;
}

.report-details {
  margin-top: 20px;
}

.section {
  margin-bottom: 24px;
}

.section-title {
  margin: 0 0 16px 0;
  color: #303133;
  font-size: 16px;
  font-weight: 600;
  border-bottom: 2px solid #409eff;
  padding-bottom: 8px;
}

.subject-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 16px;
}

.subject-card {
  padding: 16px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  background: #fff;
}

.subject-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.subject-name {
  font-weight: 600;
  color: #303133;
}

.score-change {
  display: flex;
  align-items: center;
  gap: 8px;
}

.current-score {
  font-weight: 600;
  color: #303133;
}

.score-diff {
  font-size: 12px;
  padding: 2px 6px;
  border-radius: 4px;
}

.score-up {
  color: #67c23a;
  background: #f0f9ff;
}

.score-down {
  color: #f56c6c;
  background: #fef0f0;
}

.score-same {
  color: #909399;
  background: #f5f7fa;
}

.subject-details h5 {
  margin: 8px 0 4px 0;
  font-size: 14px;
  color: #606266;
}

.subject-details ul {
  margin: 0;
  padding-left: 16px;
}

.subject-details li {
  margin-bottom: 4px;
  color: #606266;
  font-size: 14px;
}

.suggestions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
}

.suggestion-item {
  padding: 16px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  background: #fff;
}

.suggestion-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.category-icon {
  color: #409eff;
}

.suggestion-header h5 {
  margin: 0;
  color: #303133;
}

.suggestion-description {
  margin: 0 0 12px 0;
  color: #606266;
  line-height: 1.5;
}

.action-items h6 {
  margin: 8px 0 4px 0;
  font-size: 14px;
  color: #303133;
}

.action-items ul {
  margin: 0 0 12px 0;
  padding-left: 16px;
}

.action-items li {
  margin-bottom: 4px;
  color: #606266;
  font-size: 14px;
}

.expected-outcome {
  font-size: 14px;
  color: #606266;
}

.next-steps {
  margin: 0;
  padding-left: 20px;
}

.next-steps li {
  margin-bottom: 8px;
  color: #606266;
  line-height: 1.5;
}

.teacher-comments {
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
  border-left: 4px solid #409eff;
}

.teacher-comments p {
  margin: 0;
  color: #606266;
  line-height: 1.6;
  font-style: italic;
}

.report-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.generated-time {
  color: #909399;
  font-size: 14px;
}

.footer-actions {
  display: flex;
  gap: 8px;
}

@media (max-width: 768px) {
  .performance-overview {
    flex-direction: column;
    text-align: center;
  }
  
  .subject-grid,
  .suggestions-grid {
    grid-template-columns: 1fr;
  }
  
  .report-footer {
    flex-direction: column;
    gap: 12px;
    text-align: center;
  }
}
</style>