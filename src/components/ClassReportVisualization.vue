<template>
  <div class="class-report-visualization">
    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="8" animated />
    </div>
    
    <div v-else-if="reportData" class="visualization-content">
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
              <div ref="scoreDistributionChart" class="chart"></div>
            </div>
          </el-col>
          
          <!-- 各分数段柱状图 -->
          <el-col :span="12">
            <div class="chart-container">
              <h3>各分数段人数</h3>
              <div ref="scoreRangeChart" class="chart"></div>
            </div>
          </el-col>
        </el-row>
        
        <el-row :gutter="20" style="margin-top: 20px;">
          <!-- 薄弱知识点雷达图 -->
          <el-col :span="12">
            <div class="chart-container">
              <h3>薄弱知识点分析</h3>
              <div ref="weaknessChart" class="chart"></div>
            </div>
          </el-col>
          
          <!-- 学生成绩趋势折线图 -->
          <el-col :span="12">
            <div class="chart-container">
              <h3>学生成绩趋势</h3>
              <div ref="scoreTrendChart" class="chart"></div>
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
import { ref, onMounted, nextTick, watch } from 'vue'
import * as echarts from 'echarts'
import type { CompleteReportData } from '@/types/report'

interface Props {
  reportData: CompleteReportData | null
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  loading: false
})

// 图表引用
const scoreDistributionChart = ref<HTMLDivElement | null>(null)
const scoreRangeChart = ref<HTMLDivElement | null>(null)
const weaknessChart = ref<HTMLDivElement | null>(null)
const scoreTrendChart = ref<HTMLDivElement | null>(null)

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

// 渲染成绩分布饼图
function renderScoreDistributionChart() {
  if (!scoreDistributionChart.value || !props.reportData) return
  
  const chart = echarts.init(scoreDistributionChart.value)
  
  const option = {
    title: {
      text: '成绩分布',
      left: 'center'
    },
    tooltip: {
      trigger: 'item'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        type: 'pie',
        radius: '50%',
        data: [
          { value: 15, name: '90-100分 (优秀)' },
          { value: 20, name: '80-89分 (良好)' },
          { value: 8, name: '70-79分 (中等)' },
          { value: 3, name: '60-69分 (及格)' },
          { value: 2, name: '0-59分 (不及格)' }
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  }
  
  chart.setOption(option)
}

// 渲染各分数段柱状图
function renderScoreRangeChart() {
  if (!scoreRangeChart.value || !props.reportData) return
  
  const chart = echarts.init(scoreRangeChart.value)
  
  const option = {
    title: {
      text: '各分数段人数',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'category',
      data: ['90-100', '80-89', '70-79', '60-69', '0-59']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        data: [15, 20, 8, 3, 2],
        type: 'bar',
        itemStyle: {
          color: '#409EFF'
        }
      }
    ]
  }
  
  chart.setOption(option)
}

// 渲染薄弱知识点雷达图
function renderWeaknessChart() {
  if (!weaknessChart.value || !props.reportData) return
  
  const chart = echarts.init(weaknessChart.value)
  
  const option = {
    title: {
      text: '薄弱知识点分析',
      left: 'center'
    },
    radar: {
      indicator: [
        { name: '函数', max: 100 },
        { name: '几何', max: 100 },
        { name: '概率', max: 100 },
        { name: '数列', max: 100 },
        { name: '解析几何', max: 100 }
      ]
    },
    series: [
      {
        type: 'radar',
        data: [
          {
            value: [75, 60, 80, 65, 55],
            name: '班级平均水平'
          }
        ]
      }
    ]
  }
  
  chart.setOption(option)
}

// 渲染学生成绩趋势折线图
function renderScoreTrendChart() {
  if (!scoreTrendChart.value || !props.reportData) return
  
  const chart = echarts.init(scoreTrendChart.value)
  
  const option = {
    title: {
      text: '学生成绩趋势',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'category',
      data: ['第一次', '第二次', '第三次', '第四次', '第五次']
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: 100
    },
    series: [
      {
        data: [75, 78, 82, 85, 88],
        type: 'line',
        smooth: true,
        itemStyle: {
          color: '#67C23A'
        }
      }
    ]
  }
  
  chart.setOption(option)
}

// 渲染所有图表
function renderCharts() {
  nextTick(() => {
    renderScoreDistributionChart()
    renderScoreRangeChart()
    renderWeaknessChart()
    renderScoreTrendChart()
  })
}

// 监听数据变化
watch(() => props.reportData, (newData) => {
  if (newData) {
    renderCharts()
  }
})

onMounted(() => {
  if (props.reportData) {
    renderCharts()
  }
  
  // 窗口大小变化时重新渲染图表
  window.addEventListener('resize', () => {
    renderCharts()
  })
})
</script>

<style scoped>
.class-report-visualization {
  height: 100%;
  overflow-y: auto;
}

.loading-container {
  padding: 24px;
}

.visualization-content {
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

.chart {
  width: 100%;
  height: 300px;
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