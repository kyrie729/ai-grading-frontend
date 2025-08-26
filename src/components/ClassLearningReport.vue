<template>
  <div class="class-learning-report">
    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="8" animated />
    </div>
    
    <div v-else-if="reportData" class="report-content">
      <!-- 报告头部 -->
      <div class="report-header">
        <h2 class="report-title">{{ reportData.basicInfo.title }}</h2>
        <p class="report-meta">
          班级: {{ reportData.basicInfo.className }} | 
          作业: {{ reportData.basicInfo.assignmentName }} | 
          生成时间: {{ formatDate(reportData.basicInfo.generatedAt) }}
        </p>
      </div>
      
      <!-- 关键指标概览 -->
      <div class="key-metrics">
        <el-row :gutter="20">
          <el-col :span="6">
            <div class="metric-card">
              <div class="metric-value">{{ reportData.learningData.totalStudents }}</div>
              <div class="metric-label">学生人数</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="metric-card">
              <div class="metric-value">{{ reportData.learningData.averageScore.toFixed(1) }}</div>
              <div class="metric-label">平均分</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="metric-card">
              <div class="metric-value">{{ (reportData.learningData.correctRate * 100).toFixed(1) }}%</div>
              <div class="metric-label">正确率</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="metric-card">
              <div class="metric-value">{{ (reportData.learningData.completionRate * 100).toFixed(1) }}%</div>
              <div class="metric-label">完成率</div>
            </div>
          </el-col>
        </el-row>
      </div>
      
      <!-- 可视化图表区域 -->
      <div class="charts-section">
        <el-row :gutter="20">
          <!-- 成绩分布饼图 -->
          <el-col :span="12">
            <div class="chart-container">
              <h3>成绩分布</h3>
              <ScoreDistributionChart 
                :data="scoreDistributionData" 
                height="300px"
                @click="handleScoreDistributionClick"
              />
            </div>
          </el-col>
          
          <!-- 各分数段柱状图 -->
          <el-col :span="12">
            <div class="chart-container">
              <h3>各分数段人数</h3>
              <TrendChart 
                :data="scoreRangeData" 
                height="300px"
                type="bar"
                :show-area="false"
                @click="handleScoreRangeClick"
              />
            </div>
          </el-col>
        </el-row>
        
        <el-row :gutter="20" style="margin-top: 20px;">
          <!-- 薄弱知识点雷达图 -->
          <el-col :span="12">
            <div class="chart-container">
              <h3>薄弱知识点分析</h3>
              <KnowledgePointChart 
                :data="weaknessData" 
                height="350px"
                chart-type="radar"
                @click="handleWeaknessClick"
              />
            </div>
          </el-col>
          
          <!-- 学生成绩趋势折线图 -->
          <el-col :span="12">
            <div class="chart-container">
              <h3>班级成绩趋势</h3>
              <TrendChart 
                :data="scoreTrendData" 
                height="350px"
                type="line"
                @click="handleTrendClick"
              />
            </div>
          </el-col>
        </el-row>
      </div>
      
      <!-- 详细数据表格 -->
      <div class="tables-section">
        <h3>班级成绩详情</h3>
        <el-table 
          :data="studentScoreData" 
          border 
          style="width: 100%"
          max-height="400"
        >
          <el-table-column prop="rank" label="排名" width="80" />
          <el-table-column prop="studentName" label="学生姓名" width="120" />
          <el-table-column prop="studentNumber" label="学号" width="100" />
          <el-table-column prop="score" label="得分" width="100" />
          <el-table-column prop="scoreLevel" label="等级" width="100">
            <template #default="{ row }">
              <el-tag :type="getScoreLevelType(row.scoreLevel)">
                {{ row.scoreLevel }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="weaknesses" label="薄弱知识点" />
        </el-table>
      </div>
    </div>
    
    <div v-else class="empty-state">
      <el-empty description="暂无数据" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import ScoreDistributionChart from '@/components/charts/ScoreDistributionChart.vue'
import KnowledgePointChart from '@/components/charts/KnowledgePointChart.vue'
import TrendChart from '@/components/charts/TrendChart.vue'
import type { CompleteReportData } from '@/types/report'

interface Props {
  reportData: CompleteReportData | null
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  loading: false
})

// 成绩分布数据
const scoreDistributionData = computed(() => {
  if (!props.reportData) return []
  
  // 模拟数据 - 实际项目中应从props.reportData中获取
  return [
    { range: '90-100分 (优秀)', count: 15, percentage: 31.25 },
    { range: '80-89分 (良好)', count: 20, percentage: 41.67 },
    { range: '70-79分 (中等)', count: 8, percentage: 16.67 },
    { range: '60-69分 (及格)', count: 3, percentage: 6.25 },
    { range: '0-59分 (不及格)', count: 2, percentage: 4.17 }
  ]
})

// 各分数段数据
const scoreRangeData = computed(() => {
  if (!props.reportData) return []
  
  // 模拟数据 - 实际项目中应从props.reportData中获取
  return [
    { date: '90-100', value: 15, label: '人数' },
    { date: '80-89', value: 20, label: '人数' },
    { date: '70-79', value: 8, label: '人数' },
    { date: '60-69', value: 3, label: '人数' },
    { date: '0-59', value: 2, label: '人数' }
  ]
})

// 薄弱知识点数据
const weaknessData = computed(() => {
  if (!props.reportData) return []
  
  // 模拟数据 - 实际项目中应从props.reportData中获取
  return [
    { name: '函数', masteryRate: 75, averageScore: 75, correctAnswers: 75, totalQuestions: 100 },
    { name: '几何', masteryRate: 60, averageScore: 60, correctAnswers: 60, totalQuestions: 100 },
    { name: '概率', masteryRate: 80, averageScore: 80, correctAnswers: 80, totalQuestions: 100 },
    { name: '数列', masteryRate: 65, averageScore: 65, correctAnswers: 65, totalQuestions: 100 },
    { name: '解析几何', masteryRate: 55, averageScore: 55, correctAnswers: 55, totalQuestions: 100 }
  ]
})

// 成绩趋势数据
const scoreTrendData = computed(() => {
  if (!props.reportData) return []
  
  // 模拟数据 - 实际项目中应从props.reportData中获取
  return [
    { date: '第一次', value: 75, label: '平均分' },
    { date: '第二次', value: 78, label: '平均分' },
    { date: '第三次', value: 82, label: '平均分' },
    { date: '第四次', value: 85, label: '平均分' },
    { date: '第五次', value: 88, label: '平均分' }
  ]
})

// 学生成绩数据
const studentScoreData = ref([
  {
    rank: 1,
    studentName: '张三',
    studentNumber: '001',
    score: 95,
    scoreLevel: '优秀',
    weaknesses: '几何应用,函数图像'
  },
  {
    rank: 2,
    studentName: '李四',
    studentNumber: '002',
    score: 92,
    scoreLevel: '优秀',
    weaknesses: '概率统计,数列'
  },
  {
    rank: 3,
    studentName: '王五',
    studentNumber: '003',
    score: 88,
    scoreLevel: '良好',
    weaknesses: '三角函数,解析几何'
  },
  {
    rank: 4,
    studentName: '赵六',
    studentNumber: '004',
    score: 85,
    scoreLevel: '良好',
    weaknesses: '函数,概率'
  },
  {
    rank: 5,
    studentName: '钱七',
    studentNumber: '005',
    score: 82,
    scoreLevel: '良好',
    weaknesses: '几何,数列'
  }
])

// 格式化日期
function formatDate(date: Date): string {
  return new Date(date).toLocaleDateString('zh-CN')
}

// 获取成绩等级标签类型
function getScoreLevelType(level: string): string {
  switch (level) {
    case '优秀': return 'success'
    case '良好': return 'primary'
    case '及格': return 'warning'
    case '不及格': return 'danger'
    default: return 'info'
  }
}

// 图表点击事件处理
function handleScoreDistributionClick(data: { range: string; count: number }) {
  console.log('成绩分布图表被点击:', data)
}

function handleScoreRangeClick(data: { date: string; value: number }) {
  console.log('分数段图表被点击:', data)
}

function handleWeaknessClick(data: any) {
  console.log('薄弱知识点图表被点击:', data)
}

function handleTrendClick(data: { date: string; value: number }) {
  console.log('成绩趋势图表被点击:', data)
}

onMounted(() => {
  // 组件挂载时的初始化逻辑
})
</script>

<style scoped>
.class-learning-report {
  height: 100%;
  overflow-y: auto;
}

.loading-container {
  padding: 24px;
}

.report-content {
  padding: 24px;
}

.report-header {
  text-align: center;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid #ebeef5;
}

.report-title {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 10px;
}

.report-meta {
  color: #606266;
  font-size: 14px;
}

.key-metrics {
  margin-bottom: 30px;
}

.metric-card {
  background: #f5f7fa;
  border-radius: 8px;
  padding: 20px;
  text-align: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.metric-value {
  font-size: 28px;
  font-weight: 600;
  color: #409EFF;
  margin-bottom: 8px;
}

.metric-label {
  font-size: 14px;
  color: #606266;
}

.charts-section {
  margin-bottom: 30px;
}

.chart-container {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.chart-container h3 {
  margin-top: 0;
  margin-bottom: 20px;
  color: #303133;
  font-size: 18px;
}

.tables-section {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.tables-section h3 {
  margin-top: 0;
  margin-bottom: 20px;
  color: #303133;
  font-size: 18px;
}

.empty-state {
  padding: 64px 24px;
  text-align: center;
}
</style>