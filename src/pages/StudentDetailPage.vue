<template>
  <div class="student-detail-page">
    <h1 class="page-title">学生学情（{{ studentName }}）</h1>
    <el-button @click="$router.back()" class="back-button">返回上一页</el-button>

    <!-- 答题情况分析 -->
    <div class="section" v-show="activeTab === 'current' || activeTab === 'all'">
      <h2 class="section-title">
        答题情况分析
        <div class="export-buttons" v-show="activeTab === 'current' || activeTab === 'all'">
          <el-button size="small" @click="exportCurrentReport('pdf')" :loading="exportLoading.current === 'pdf'">导出PDF</el-button>
          <el-button size="small" @click="exportCurrentReport('word')" :loading="exportLoading.current === 'word'">导出Word</el-button>
        </div>
      </h2>

      <!-- 雷达图 -->
      <div class="chart-container" style="margin-bottom: 20px;">
        <v-chart :option="radarChartOption" :style="{ height: '400px', width: '100%' }" autoresize />
      </div>

      <!-- 柱状图 -->
      <div class="chart-container">
        <v-chart :option="barChartOption" :style="{ height: '400px', width: '100%' }" autoresize />
      </div>
    </div>

    <!-- 详细答题情况 -->
    <div class="section" v-show="activeTab === 'current' || activeTab === 'all'">
      <h2 class="section-title">
        详细答题情况
        <div class="export-buttons" v-show="activeTab === 'current' || activeTab === 'all'">
          <el-button size="small" @click="exportCurrentReport('pdf')" :loading="exportLoading.current === 'pdf'">导出PDF</el-button>
          <el-button size="small" @click="exportCurrentReport('word')" :loading="exportLoading.current === 'word'">导出Word</el-button>
        </div>
      </h2>
      <el-table :data="detailedAnswers" border style="width: 100%" :header-cell-style="{ background: '#e6f7ff', color: '#303133', fontWeight: '500' }">
        <el-table-column prop="questionId" label="题号" align="center" />
        <el-table-column prop="score" label="得分" align="center" />
        <el-table-column prop="maxScore" label="满分" align="center" />
        <el-table-column prop="progress" label="进度" align="center">
          <template #default="{ row }">
            <el-progress :percentage="row.progress" :status="row.status" />
          </template>
        </el-table-column>
        <el-table-column prop="comment" label="评语" align="center" />
      </el-table>
    </div>

    <!-- 成绩统计 -->
    <div class="section" v-show="activeTab === 'period' || activeTab === 'all'">
      <h2 class="section-title">
        成绩统计
        <div class="export-buttons" v-show="activeTab === 'period' || activeTab === 'all'">
          <el-button size="small" @click="exportPeriodReport('pdf')" :loading="exportLoading.period === 'pdf'">导出PDF</el-button>
          <el-button size="small" @click="exportPeriodReport('word')" :loading="exportLoading.period === 'word'">导出Word</el-button>
        </div>
      </h2>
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
          <label>作业布置时间：</label>
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator=" - "
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            style="width: 300px;"
          />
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
    <div class="section" v-show="activeTab === 'period' || activeTab === 'all'">
      <h2 class="section-title">
        知识点掌握情况统计
        <div class="export-buttons" v-show="activeTab === 'period' || activeTab === 'all'">
          <el-button size="small" @click="exportPeriodReport('pdf')" :loading="exportLoading.period === 'pdf'">导出PDF</el-button>
          <el-button size="small" @click="exportPeriodReport('word')" :loading="exportLoading.period === 'word'">导出Word</el-button>
        </div>
      </h2>
      <div class="filter-container">
        <div class="filter-item">
          <label>科目：</label>
          <el-select v-model="knowledgeSubject" placeholder="科目" style="width: 180px;">
            <el-option label="初中数学" value="math" />
          </el-select>
        </div>
        <div class="filter-item">
          <label>作业布置时间：</label>
          <el-date-picker
            v-model="knowledgeDateRange"
            type="daterange"
            range-separator=" - "
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            style="width: 300px;"
          />
        </div>
        <div class="filter-item">
          <el-button type="primary" @click="queryKnowledgePoints">查询</el-button>
          <el-button @click="resetKnowledgeFilters">重置</el-button>
        </div>
      </div>
      <el-table :data="knowledgeStats" border style="width: 100%" :header-cell-style="{ background: '#e6f7ff', color: '#303133', fontWeight: '500' }">
        <el-table-column prop="index" label="序号" width="60" align="center" />
        <el-table-column prop="knowledgePoint" label="知识点" align="center" />
        <el-table-column prop="exerciseCount" label="题数" align="center" />
        <el-table-column prop="correctCount" label="答对数" align="center" />
        <el-table-column prop="wrongCount" label="答错数" align="center" />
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
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import VChart from 'vue-echarts'
import * as echarts from 'echarts'
import { ReportExportService } from '@/services/reportExport'

const route = useRoute()
const router = useRouter()

// 控制显示哪个标签页的内容
const activeTab = ref<'current' | 'period' | 'all'>('all')

// 导出加载状态
const exportLoading = ref({
  current: '',
  period: ''
})

// 监听路由查询参数变化
watch(
  () => route.query.tab,
  (newTab) => {
    if (newTab === 'current') {
      activeTab.value = 'current'
    } else if (newTab === 'period') {
      activeTab.value = 'period'
    } else {
      activeTab.value = 'all'
    }
  },
  { immediate: true }
)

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

// 详细答题情况数据
const detailedAnswers = ref([
  { questionId: '6', score: 6, maxScore: 6, progress: 100, status: 'success', comment: '解答正确。计算了奶油冰棍每箱的销售收入（1.5×20=30元），并计算了每支水果冰棍的...' },
  { questionId: '7', score: 5, maxScore: 6, progress: 83, status: 'exception', comment: '解答基本正确。王兵家用水量计算正确（1348.5-1327.2=21.3吨），但水费计算时误用了...' },
  { questionId: '五1', score: 4, maxScore: 4, progress: 100, status: 'success', comment: '解答正确。题目要求用数字7654×组成一位小数乘一位小数的乘积算式使积最大，学生给...' },
  { questionId: '五2', score: 6, maxScore: 6, progress: 100, status: 'success', comment: '解答正确。学生先计算100克以内的费用（100÷20=5段，5×1.2=6元），然后计算超出部...' },
  { questionId: '4', score: 4, maxScore: 4, progress: 100, status: 'success', comment: '解答正确。根据37×44=1628，学生正确推导出：3.7×44=162.8，37×0.44=16.28，162...' }
])

// 雷达图配置
const radarChartOption = computed(() => {
  const categories = [
    '题号6', '题号三6', '题号三5', '题号三4', '题号三3', '题号三2', '题号三1',
    '题号11', '题号10', '题号9', '题号8', '题号7', '题号5', '题号4', '题号五2', '题号五1'
  ]
  const values = [5, 5.5, 5, 4.5, 4, 3.5, 3, 2.5, 2, 1.5, 1, 0.5, 0, 0, 0, 0]

  return {
    title: {
      text: '学生答题情况分析',
      left: 'center',
      textStyle: {
        fontSize: 16,
        fontWeight: 'bold'
      }
    },
    tooltip: {
      trigger: 'item'
    },
    legend: {
      data: ['得分情况'],
      bottom: '10%'
    },
    radar: {
      name: {
        textStyle: {
          color: '#303133'
        }
      },
      indicator: categories.map(item => ({ name: item, max: 6 }))
    },
    series: [
      {
        name: '得分情况',
        type: 'radar',
        data: [{ value: values, name: '得分情况' }],
        areaStyle: {
          opacity: 0.3
        },
        lineStyle: {
          color: '#409eff'
        },
        itemStyle: {
          color: '#409eff'
        }
      }
    ]
  }
})

// 柱状图配置
const barChartOption = computed(() => {
  const xData = ['6', '五1', '4', '6', '8', '10', '三1', '三3', '三5']
  const scores = [6, 4, 4, 3, 2, 2, 2, 2, 2]
  const fullScores = [6, 4, 4, 3, 3, 2, 2, 2, 2]

  return {
    title: {
      text: '学生答题情况分析',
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
      data: ['得分', '满分'],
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
      data: xData
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: 6
    },
    series: [
      {
        name: '得分',
        type: 'bar',
        data: scores,
        itemStyle: {
          color: '#409eff'
        }
      },
      {
        name: '满分',
        type: 'bar',
        data: fullScores,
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

// 成绩统计筛选条件
const statSubject = ref('math')
const statType = ref('all')
const statMetric = ref('correctRate')
const dateRange = ref<[string, string]>(['', ''])

// 知识点掌握情况筛选条件
const knowledgeSubject = ref('math')
const knowledgeDateRange = ref<[string, string]>(['', ''])

const queryAssignments = () => {
  console.log('查询作业数据')
}

const resetFilters = () => {
  // 无需重置，因为已移除原筛选逻辑
}

// 知识点掌握情况查询和重置功能
const queryKnowledgePoints = () => {
  console.log('查询知识点掌握情况:', {
    subject: knowledgeSubject.value,
    dateRange: knowledgeDateRange.value
  })
}

const resetKnowledgeFilters = () => {
  knowledgeSubject.value = 'math'
  knowledgeDateRange.value = ['', '']
}

const viewAssignmentDetail = (row: any) => {
  console.log('查看作业详情:', row)
}

const viewKnowledgeDetail = (row: any) => {
  console.log('查看知识点详情:', row)
}

// 创建HTML表格
const createHtmlTable = (headers: string[], data: any[], title: string) => {
  const headerRow = `<tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr>`
  const dataRows = data.map(row => {
    return `<tr>${headers.map(h => `<td>${row[h] || ''}</td>`).join('')}</tr>`
  }).join('')

  return `
    <h3>${title}</h3>
    <table border="1" cellpadding="5" cellspacing="0" style="border-collapse: collapse; width: 100%;">
      <thead>${headerRow}</thead>
      <tbody>${dataRows}</tbody>
    </table>
  `
}

// 导出当前报告
const exportCurrentReport = async (format: 'pdf' | 'word') => {
  try {
    exportLoading.value.current = format
    ElMessage.info(`正在生成${format === 'pdf' ? 'PDF' : 'Word'}报告，请稍候...`)

    // 构建报告内容
    let content = `
      <html>
        <head>
          <meta charset="UTF-8">
          <title>学生学情报告 - ${studentName.value}</title>
          <style>
            body { font-family: 'Microsoft YaHei', Arial, sans-serif; }
            h2 { color: #333; }
            h3 { color: #666; margin-top: 20px; }
            table { border-collapse: collapse; width: 100%; margin: 10px 0; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: center; }
            th { background-color: #f2f2f2; }
          </style>
        </head>
        <body>
          <h2>学生学情报告 - ${studentName.value}</h2>
          <p>报告类型：当前答题情况分析</p>
          <p>生成时间：${new Date().toLocaleString('zh-CN')}</p>
    `

    // 添加详细答题情况表格
    const detailHeaders = ['题号', '得分', '满分', '进度', '评语']
    const detailData = detailedAnswers.value.map(item => ({
      '题号': item.questionId,
      '得分': item.score,
      '满分': item.maxScore,
      '进度': item.progress + '%',
      '评语': item.comment
    }))
    content += createHtmlTable(detailHeaders, detailData, '详细答题情况')

    content += `
        </body>
      </html>
    `

    // 创建Blob对象
    const blob = new Blob([content], {
      type: format === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    })

    // 下载文件
    const filename = `学生学情报告_${studentName.value}_当前情况_${new Date().toISOString().slice(0, 10)}.${format === 'pdf' ? 'pdf' : 'docx'}`
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)

    ElMessage.success(`${format === 'pdf' ? 'PDF' : 'Word'}报告生成成功！`)
  } catch (error) {
    console.error('导出报告失败:', error)
    ElMessage.error('报告生成失败，请稍后重试')
  } finally {
    exportLoading.value.current = ''
  }
}

// 导出阶段报告
const exportPeriodReport = async (format: 'pdf' | 'word') => {
  try {
    exportLoading.value.period = format
    ElMessage.info(`正在生成${format === 'pdf' ? 'PDF' : 'Word'}报告，请稍候...`)

    // 构建报告内容
    let content = `
      <html>
        <head>
          <meta charset="UTF-8">
          <title>学生学情报告 - ${studentName.value}</title>
          <style>
            body { font-family: 'Microsoft YaHei', Arial, sans-serif; }
            h2 { color: #333; }
            h3 { color: #666; margin-top: 20px; }
            table { border-collapse: collapse; width: 100%; margin: 10px 0; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: center; }
            th { background-color: #f2f2f2; }
          </style>
        </head>
        <body>
          <h2>学生学情报告 - ${studentName.value}</h2>
          <p>报告类型：阶段学习情况分析</p>
          <p>生成时间：${new Date().toLocaleString('zh-CN')}</p>
    `

    // 添加成绩统计表格
    const scoreHeaders = ['序号', '日期区间', '作业次数', '平均分', '最高分', '最低分', '及格率', '优秀率', '平均正确率']
    const scoreData = scoreStats.value.map(item => ({
      '序号': item.index,
      '日期区间': item.dateRange,
      '作业次数': item.assignmentCount,
      '平均分': item.avgScore,
      '最高分': item.maxScore,
      '最低分': item.minScore,
      '及格率': item.passRate,
      '优秀率': item.excellentRate,
      '平均正确率': item.avgCorrectRate
    }))
    content += createHtmlTable(scoreHeaders, scoreData, '成绩统计')

    // 添加知识点掌握情况表格
    const knowledgeHeaders = ['序号', '知识点', '题数', '答对数', '答错数', '正确率', '掌握水平']
    const knowledgeData = knowledgeStats.value.map(item => ({
      '序号': item.index,
      '知识点': item.knowledgePoint,
      '题数': item.exerciseCount,
      '答对数': item.correctCount,
      '答错数': item.wrongCount,
      '正确率': item.correctRate,
      '掌握水平': item.level
    }))
    content += createHtmlTable(knowledgeHeaders, knowledgeData, '知识点掌握情况统计')

    content += `
        </body>
      </html>
    `

    // 创建Blob对象
    const blob = new Blob([content], {
      type: format === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    })

    // 下载文件
    const filename = `学生学情报告_${studentName.value}_阶段情况_${new Date().toISOString().slice(0, 10)}.${format === 'pdf' ? 'pdf' : 'docx'}`
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)

    ElMessage.success(`${format === 'pdf' ? 'PDF' : 'Word'}报告生成成功！`)
  } catch (error) {
    console.error('导出报告失败:', error)
    ElMessage.error('报告生成失败，请稍后重试')
  } finally {
    exportLoading.value.period = ''
  }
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
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.export-buttons {
  display: flex;
  gap: 8px;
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

  .section-title {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .export-buttons {
    align-self: flex-end;
  }
}
</style>
