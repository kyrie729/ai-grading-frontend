<!-- src/pages/StudentDetailPage.vue -->
<template>
  <div class="student-detail-page">
    <h1 class="page-title">学生学情（{{ studentName }}）</h1>
    <el-button @click="$router.back()" class="back-button">返回上一页</el-button>

    <!-- 作业情况 -->
    <div class="section">
      <h2 class="section-title">作业情况</h2>
      <div class="filter-container">
        <div class="filter-item">
          <label>作业状态：</label>
          <el-select v-model="status" placeholder="全部" style="width: 180px;">
            <el-option label="全部" value="all" />
            <el-option label="已提交" value="submitted" />
            <el-option label="未提交" value="unsubmitted" />
          </el-select>
        </div>
        <div class="filter-item">
          <label>作业类型：</label>
          <el-select v-model="type" placeholder="全部" style="width: 180px;">
            <el-option label="全部" value="all" />
            <el-option label="常规作业" value="regular" />
          </el-select>
        </div>
        <div class="filter-item">
          <label>科目：</label>
          <el-select v-model="subject" placeholder="科目" style="width: 180px;">
            <el-option label="初中数学" value="math" />
          </el-select>
        </div>
        <div class="filter-item">
          <el-button type="primary" @click="queryAssignments" style="margin-right: 8px;">
            <i class="el-icon-search"></i> 查询
          </el-button>
          <el-button @click="resetFilters">
            <i class="el-icon-refresh"></i> 重置
          </el-button>
        </div>
      </div>

      <el-table :data="assignments" border style="width: 100%" :header-cell-style="{ background: '#e6f7ff', color: '#303133', fontWeight: '500' }">
        <el-table-column prop="index" label="序号" width="60" align="center" />
        <el-table-column prop="studentName" label="学生" align="center" />
        <el-table-column prop="assignmentDate" label="作业" align="center" />
        <el-table-column prop="subject" label="科目" align="center" />
        <el-table-column prop="status" label="作业状态" align="center" />
        <el-table-column prop="type" label="作业类型" align="center" />
        <el-table-column prop="submitTime" label="提交时间" align="center" />
        <el-table-column prop="answerTime" label="答题时间" align="center" />
        <el-table-column prop="questionCount" label="题量" align="center" />
        <el-table-column prop="correctRate" label="正确率" align="center" />
        <el-table-column prop="score" label="成绩" align="center" />
        <el-table-column label="操作" align="center">
          <template #default="{ row }">
            <a href="#" class="detail-link" @click.prevent="viewAssignmentDetail(row)">详情</a>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 作业提交情况统计 -->
    <div class="section">
      <h2 class="section-title">作业提交情况统计</h2>
      <el-table :data="submissionStats" border style="width: 100%" :header-cell-style="{ background: '#e6f7ff', color: '#303133', fontWeight: '500' }">
        <el-table-column prop="index" label="序号" width="60" align="center" />
        <el-table-column prop="month" label="月份" align="center" />
        <el-table-column prop="assignedCount" label="布置次数" align="center" />
        <el-table-column prop="submittedCount" label="提交次数" align="center" />
        <el-table-column prop="unsubmittedCount" label="未提交次数" align="center" />
        <el-table-column prop="submissionRate" label="提交率" align="center" />
        <el-table-column prop="gradedCount" label="已批改次数" align="center" />
        <el-table-column prop="ungradedCount" label="未批改次数" align="center" />
        <el-table-column prop="gradingRate" label="批改率" align="center" />
      </el-table>
      <!-- 作业提交情况图表 -->
      <div class="chart-container">
        <v-chart :option="submissionChartOption" :style="{ height: '400px', width: '100%' }" autoresize />
      </div>
    </div>

    <!-- 成绩统计 -->
    <div class="section">
      <h2 class="section-title">成绩统计</h2>
      <div class="filter-container">
        <div class="filter-item">
          <label>科目：</label>
          <el-select v-model="statSubject" placeholder="科目" style="width: 180px;">
            <el-option label="初中数学" value="math" />
          </el-select>
        </div>
        <div class="filter-item">
          <label>作业类型：</label>
          <el-select v-model="statType" placeholder="作业类型" style="width: 180px;">
            <el-option label="全部" value="all" />
          </el-select>
        </div>
        <div class="filter-item">
          <label>指标：</label>
          <el-select v-model="statMetric" placeholder="指标" style="width: 180px;">
            <el-option label="作业正确率" value="correctRate" />
          </el-select>
        </div>
      </div>
      <el-table :data="scoreStats" border style="width: 100%" :header-cell-style="{ background: '#e6f7ff', color: '#303133', fontWeight: '500' }">
        <el-table-column prop="index" label="序号" width="60" align="center" />
        <el-table-column prop="dateRange" label="日期区间" align="center" />
        <el-table-column prop="assignmentCount" label="作业次数" align="center" />
        <el-table-column prop="avgScore" label="平均分" align="center" />
        <el-table-column prop="maxScore" label="最高分" align="center" />
        <el-table-column prop="minScore" label="最低分" align="center" />
        <el-table-column prop="passRate" label="及格率" align="center" />
        <el-table-column prop="excellentRate" label="优秀率" align="center" />
        <el-table-column prop="avgCorrectRate" label="平均正确率" align="center" />
      </el-table>
      <!-- 成绩统计图表 -->
      <div class="chart-container">
        <v-chart :option="scoreChartOption" :style="{ height: '400px', width: '100%' }" autoresize />
      </div>
    </div>

    <!-- 知识点掌握情况统计 -->
    <div class="section">
      <h2 class="section-title">知识点掌握情况统计</h2>
      <el-table :data="knowledgeStats" border style="width: 100%" :header-cell-style="{ background: '#e6f7ff', color: '#303133', fontWeight: '500' }">
        <el-table-column prop="index" label="序号" width="60" align="center" />
        <el-table-column prop="knowledgePoint" label="知识点" align="center" />
        <el-table-column prop="exerciseCount" label="练习题数" align="center" />
        <el-table-column prop="correctCount" label="答对题数" align="center" />
        <el-table-column prop="wrongCount" label="答错题数" align="center" />
        <el-table-column prop="correctRate" label="正确率" align="center" />
        <el-table-column prop="level" label="掌握水平" align="center" />
        <el-table-column label="操作" align="center">
          <template #default="{ row }">
            <a href="#" class="detail-link" @click.prevent="viewKnowledgeDetail(row)">详情</a>
          </template>
        </el-table-column>
      </el-table>
      <!-- 知识点掌握情况图表 -->
      <div class="chart-container">
        <v-chart :option="knowledgeChartOption" :style="{ height: '400px', width: '100%' }" autoresize />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import VChart from 'vue-echarts'
import * as echarts from 'echarts'

const route = useRoute()
const router = useRouter()

// 获取学生姓名
const studentName = ref(route.params.name as string)

// 模拟数据
const assignments = ref([
  { index: 1, studentName: '小优-高中生', assignmentDate: '2025年4月30日...', subject: '数学', status: '未提交', type: '常规作业', submitTime: '--', answerTime: '--', questionCount: '4题', correctRate: '--', score: '--' },
  { index: 2, studentName: '小优-高中生', assignmentDate: '2025年5月9日...', subject: '数学', status: '未提交', type: '常规作业', submitTime: '--', answerTime: '--', questionCount: '15题', correctRate: '--', score: '--' },
])

// 作业提交情况统计数据
const submissionStats = ref([
  { index: 1, month: '2025年3月', assignedCount: 12, submittedCount: 10, unsubmittedCount: 2, submissionRate: '83.33%', gradedCount: 9, ungradedCount: 1, gradingRate: '90.00%' },
  { index: 2, month: '2025年4月', assignedCount: 15, submittedCount: 13, unsubmittedCount: 2, submissionRate: '86.67%', gradedCount: 12, ungradedCount: 1, gradingRate: '92.31%' },
  { index: 3, month: '2025年5月', assignedCount: 8, submittedCount: 6, unsubmittedCount: 2, submissionRate: '75.00%', gradedCount: 5, ungradedCount: 1, gradingRate: '83.33%' }
])

// 成绩统计数据
const scoreStats = ref([
  { index: 1, dateRange: '2025年3月1日-3月31日', assignmentCount: 12, avgScore: '78.5', maxScore: '92', minScore: '65', passRate: '83.33%', excellentRate: '25.00%', avgCorrectRate: '78.50%' },
  { index: 2, dateRange: '2025年4月1日-4月30日', assignmentCount: 15, avgScore: '82.3', maxScore: '95', minScore: '70', passRate: '86.67%', excellentRate: '33.33%', avgCorrectRate: '82.30%' },
  { index: 3, dateRange: '2025年5月1日-5月15日', assignmentCount: 8, avgScore: '75.8', maxScore: '88', minScore: '62', passRate: '75.00%', excellentRate: '12.50%', avgCorrectRate: '75.80%' }
])

// 知识点掌握情况统计数据
const knowledgeStats = ref([
  { index: 1, knowledgePoint: '一元二次方程', exerciseCount: 25, correctCount: 20, wrongCount: 5, correctRate: '80%', level: '良好' },
  { index: 2, knowledgePoint: '二次函数', exerciseCount: 30, correctCount: 18, wrongCount: 12, correctRate: '60%', level: '一般' },
  { index: 3, knowledgePoint: '相似三角形', exerciseCount: 20, correctCount: 15, wrongCount: 5, correctRate: '75%', level: '良好' },
  { index: 4, knowledgePoint: '概率初步', exerciseCount: 15, correctCount: 12, wrongCount: 3, correctRate: '80%', level: '良好' },
  { index: 5, knowledgePoint: '圆的性质', exerciseCount: 35, correctCount: 28, wrongCount: 7, correctRate: '80%', level: '良好' }
])

// 作业提交情况统计图表配置
const submissionChartOption = computed(() => {
  const months = submissionStats.value.map(item => item.month)
  const submittedData = submissionStats.value.map(item => item.submittedCount)
  const unsubmittedData = submissionStats.value.map(item => item.unsubmittedCount)
  const gradedData = submissionStats.value.map(item => item.gradedCount)
  
  return {
    title: {
      text: '作业提交情况统计',
      left: 'center',
      textStyle: {
        fontSize: 16,
        fontWeight: 'bold'
      }
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['已提交', '未提交', '已批改'],
      top: '10%'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: [
      {
        type: 'category',
        data: months
      }
    ],
    yAxis: [
      {
        type: 'value'
      }
    ],
    series: [
      {
        name: '已提交',
        type: 'bar',
        stack: '总量',
        barGap: 0,
        data: submittedData,
        itemStyle: {
          color: '#5470c6'
        }
      },
      {
        name: '未提交',
        type: 'bar',
        stack: '总量',
        data: unsubmittedData,
        itemStyle: {
          color: '#ee6666'
        }
      },
      {
        name: '已批改',
        type: 'bar',
        stack: '批改',
        data: gradedData,
        itemStyle: {
          color: '#91cc75'
        }
      }
    ]
  }
})

// 成绩统计图表配置
const scoreChartOption = computed(() => {
  const dateRanges = scoreStats.value.map(item => item.dateRange)
  const avgScores = scoreStats.value.map(item => parseFloat(item.avgScore))
  const maxScores = scoreStats.value.map(item => parseFloat(item.maxScore))
  const minScores = scoreStats.value.map(item => parseFloat(item.minScore))
  
  return {
    title: {
      text: '成绩统计',
      left: 'center',
      textStyle: {
        fontSize: 16,
        fontWeight: 'bold'
      }
    },
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['平均分', '最高分', '最低分'],
      top: '10%'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: dateRanges
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: 100
    },
    series: [
      {
        name: '平均分',
        type: 'line',
        data: avgScores,
        smooth: true,
        itemStyle: {
          color: '#5470c6'
        },
        areaStyle: {
          opacity: 0.3
        }
      },
      {
        name: '最高分',
        type: 'line',
        data: maxScores,
        smooth: true,
        itemStyle: {
          color: '#91cc75'
        }
      },
      {
        name: '最低分',
        type: 'line',
        data: minScores,
        smooth: true,
        itemStyle: {
          color: '#fac858'
        }
      }
    ]
  }
})

// 知识点掌握情况图表配置
const knowledgeChartOption = computed(() => {
  const knowledgePoints = knowledgeStats.value.map(item => item.knowledgePoint)
  const correctRates = knowledgeStats.value.map(item => parseFloat(item.correctRate))
  
  return {
    title: {
      text: '知识点掌握情况',
      left: 'center',
      textStyle: {
        fontSize: 16,
        fontWeight: 'bold'
      }
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: knowledgePoints
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: 100,
      axisLabel: {
        formatter: '{value}%'
      }
    },
    series: [
      {
        data: correctRates,
        type: 'bar',
        itemStyle: {
          color: (params: any) => {
            const rate = correctRates[params.dataIndex]
            if (rate >= 80) return '#91cc75'
            if (rate >= 60) return '#fac858'
            return '#ee6666'
          }
        },
        label: {
          show: true,
          position: 'top',
          formatter: '{c}%'
        }
      }
    ]
  }
})

// 筛选条件
const status = ref('all')
const type = ref('all')
const subject = ref('math')
const statSubject = ref('math')
const statType = ref('all')
const statMetric = ref('correctRate')

const queryAssignments = () => {
  console.log('查询作业数据')
}

const resetFilters = () => {
  status.value = 'all'
  type.value = 'all'
  subject.value = 'math'
}

const viewAssignmentDetail = (row: any) => {
  console.log('查看作业详情:', row)
}

const viewKnowledgeDetail = (row: any) => {
  console.log('查看知识点详情:', row)
}
</script>

<style scoped>
.student-detail-page {
  padding: 24px;
  max-width: 1200px;
  margin: 0 auto;
  background-color: #f5f7fa;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 16px;
}

.back-button {
  margin-bottom: 24px;
}

.section {
  margin-bottom: 32px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.section-title {
  padding: 16px 24px;
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  border-bottom: 1px solid #e4e7ed;
}

.filter-container {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  padding: 16px 24px;
  background: #f0f2f5;
}

.filter-item {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 200px;
}

.filter-item label {
  font-weight: 500;
  color: #606266;
}

.el-date-editor,
.el-select,
.el-button {
  width: 180px;
}

/* 操作链接样式 */
.detail-link {
  color: #409eff;
  text-decoration: none;
  font-size: 12px;
}

.detail-link:hover {
  text-decoration: underline;
}

/* 表格列头样式 */
.el-table th {
  background-color: #e6f7ff;
  color: #303133;
  font-weight: 500;
}

.el-table .cell {
  font-size: 14px;
  text-align: center;
}

/* 按钮图标 */
.el-button i {
  margin-right: 4px;
}

.chart-container {
  padding: 20px;
}

.no-data {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 200px;
  color: #999;
}

.no-data img {
  width: 120px;
  height: 120px;
}

@media (max-width: 768px) {
  .filter-container {
    flex-direction: column;
    gap: 8px;
  }

  .filter-item {
    width: 100%;
  }

  .el-date-editor,
  .el-select,
  .el-button {
    width: 100%;
  }
}
</style>