<template>
  <div class="student-detail-page">
    <h1 class="page-title">学生学情（{{ studentName }}）</h1>
    <el-button @click="$router.back()" class="back-button">返回上一页</el-button>

    <!-- 答题情况分析与详细答题情况合并表格 -->
    <div class="section" v-show="activeTab === 'current' || activeTab === 'all'">
      <h2 class="section-title">
        答题情况分析
        <div class="export-buttons" v-show="activeTab === 'current' || activeTab === 'all'">
          <el-button size="small" @click="exportCurrentReport('pdf')" :loading="exportLoading.current === 'pdf'">导出PDF</el-button>
          <el-button size="small" @click="exportCurrentReport('word')" :loading="exportLoading.current === 'word'">导出Word</el-button>
          <el-button size="small" @click="saveAsImage">保存为图片</el-button>
        </div>
      </h2>

      <!-- 使用Python文件中的HTML模板替换原内容 -->
      <div class="hqs-container" ref="contentRef">
        <!-- 统计卡片 -->
        <div class="hqs-stats-cards">
          <div class="hqs-stat-card hqs-total">
            <div class="hqs-stat-icon-wrapper">
              <i class="fas fa-star"></i>
            </div>
            <div class="hqs-stat-content">
              <div class="hqs-stat-number" id="totalScore">{{ totalScore }}</div>
              <div class="hqs-stat-label">总得分</div>
            </div>
            <div class="hqs-decorative-element">
              <i class="fas fa-trophy"></i>
            </div>
          </div>
          <div class="hqs-stat-card hqs-scored">
            <div class="hqs-stat-icon-wrapper">
              <i class="fas fa-check-circle"></i>
            </div>
            <div class="hqs-stat-content">
              <div class="hqs-stat-number" id="fullScore">{{ fullScore }}</div>
              <div class="hqs-stat-label">满分</div>
            </div>
            <div class="hqs-decorative-element">
              <i class="fas fa-award"></i>
            </div>
          </div>
          <div class="hqs-stat-card hqs-deducted">
            <div class="hqs-stat-icon-wrapper">
              <i class="fas fa-minus-circle"></i>
            </div>
            <div class="hqs-stat-content">
              <div class="hqs-stat-number" id="deductedScore">{{ deductedScore }}</div>
              <div class="hqs-stat-label">扣分</div>
            </div>
            <div class="hqs-decorative-element">
              <i class="fas fa-exclamation-triangle"></i>
            </div>
          </div>
        </div>

        <div class="hqs-chart-container">
          <!-- 图表展示 -->
          <div class="hqs-chart-title">---------------------------- <i class="fas fa-chart-bar"></i> 答题情况分析 ----------------------------</div>
          <div class="hqs-charts-wrapper">
            <div class="hqs-chart-item" id="radarChart" ref="radarChartRef"></div>
            <div class="hqs-chart-item" id="barChart" ref="barChartRef"></div>
          </div>

         <!-- 表格展示改卷结果 -->
         <div class="hqs-chart-title">---------------------------- <i class="fas fa-table"></i> 详细答题情况 ----------------------------</div>
          <table class="hqs-table">
            <thead>
              <tr>
                <th><i class="fas fa-list-ol"></i> 题号</th>
                <th><i class="fas fa-trophy"></i> 得分</th>
                <th><i class="fas fa-star"></i> 满分</th>
                <th><i class="fas fa-chart-line"></i> 进度</th>
                <th><i class="fas fa-comment"></i> 评语</th>
              </tr>
            </thead>
            <tbody id="resultTableBody">
              <tr v-for="item in detailedAnswers" :key="item.questionId">
                <td>{{ item.questionId }}</td>
                <td :class="getScoreClass(item)">{{ item.score }}</td>
                <td>{{ item.maxScore }}</td>
                <td>
                  <div class="hqs-progress-container">
                    <div class="hqs-progress-bar" :class="getProgressClass(item)" :style="{ width: getProgressWidth(item) + '%' }"></div>
                  </div>
                  <div style="font-size: 12px; color: #666;">{{ getProgressWidth(item) }}%</div>
                </td>
                <td class="hqs-reason-cell" :data-full="item.comment">{{ item.comment }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- 卡片展示分析结果 -->
        <div class="hqs-cards-container">
          <div class="hqs-card">
            <div class="hqs-card-title"><i class="fas fa-exclamation-circle"></i> 薄弱点分析</div>
            <ul class="hqs-ul">
              <li class="hqs-li" v-for="(point, index) in weakPoints" :key="index">{{ point }}</li>
            </ul>
          </div>

          <div class="hqs-card">
            <div class="hqs-card-title"><i class="fas fa-lightbulb"></i> 提升建议</div>
            <ul class="hqs-ul">
              <li class="hqs-li" v-for="(area, index) in strengtheningAreas" :key="index">{{ area }}</li>
            </ul>
          </div>

          <div class="hqs-card">
            <div class="hqs-card-title"><i class="fas fa-tasks"></i> 学习建议</div>
            <ul class="hqs-ul">
              <li class="hqs-li" v-for="(suggestion, index) in learningSuggestions" :key="index">{{ suggestion }}</li>
            </ul>
          </div>
        </div>
      </div>
    </div>

    <!-- 阶段详情统计 -->
    <div class="section" v-show="activeTab === 'period' || activeTab === 'all'" ref="periodContentRef">
      <h2 class="section-title">
        阶段详情统计
        <div class="export-buttons" v-show="activeTab === 'period' || activeTab === 'all'">
          <el-button size="small" @click="exportPeriodReport('pdf')" :loading="exportLoading.period === 'pdf'">导出PDF</el-button>
          <el-button size="small" @click="exportPeriodReport('word')" :loading="exportLoading.period === 'word'">导出Word</el-button>
          <el-button size="small" @click="savePeriodAsImage">保存为图片</el-button>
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

      <!-- 合并后的统计表格 -->
      <div class="combined-table-container">
        <el-table :data="combinedStats" border style="width: 100%" :header-cell-style="{ background: '#e6f7ff', color: '#303133', fontWeight: '500' }">
          <el-table-column prop="type" label="类型" width="120" align="center" />
          <el-table-column prop="index" label="序号" width="60" align="center" />
          <el-table-column prop="name" label="名称" align="center" />
          <el-table-column prop="count" label="次数/题数" align="center" />
          <el-table-column prop="correct" label="正确数" align="center" />
          <el-table-column prop="incorrect" label="错误数" align="center" />
          <el-table-column prop="rate" label="正确率" align="center" />
          <el-table-column prop="level" label="掌握水平" align="center" />
          <el-table-column label="操作" align="center" width="80">
            <template #default="{ row }">
              <a href="#" class="detail-link" v-if="row.type === '知识点'" @click.prevent="viewKnowledgeDetail(row)">详情</a>
              <span v-else>--</span>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <!-- 图表展示 -->
      <div class="chart-container">
        <div class="charts-wrapper">
          <div class="chart-item">
            <v-chart :option="scoreChartOption" :style="{ height: '400px', width: '100%' }" autoresize />
          </div>
          <div class="chart-item">
            <v-chart :option="knowledgeChartOption" :style="{ height: '400px', width: '100%' }" autoresize />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import VChart from 'vue-echarts'
import * as echarts from 'echarts'
import { ReportExportService } from '@/services/reportExport'
import html2canvas from 'html2canvas'

const route = useRoute()
const router = useRouter()

// 控制显示哪个标签页的内容
const activeTab = ref<'current' | 'period' | 'all'>('all')

// 导出加载状态
const exportLoading = ref({
  current: '',
  period: ''
})

// 图表引用
const radarChartRef = ref<HTMLElement | null>(null)
const barChartRef = ref<HTMLElement | null>(null)
const contentRef = ref<HTMLElement | null>(null)
const periodContentRef = ref<HTMLElement | null>(null)
let radarChart: echarts.ECharts | null = null
let barChart: echarts.ECharts | null = null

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

// 合并后的统计数据
const combinedStats = computed(() => {
  const combined = []

  // 添加成绩统计数据
  scoreStats.value.forEach((item, index) => {
    combined.push({
      type: '成绩',
      index: item.index,
      name: item.dateRange,
      count: item.assignmentCount,
      correct: '-',
      incorrect: '-',
      rate: item.avgCorrectRate,
      level: '-'
    })
  })

  // 添加知识点掌握情况数据
  knowledgeStats.value.forEach((item, index) => {
    combined.push({
      type: '知识点',
      index: item.index,
      name: item.knowledgePoint,
      count: item.exerciseCount,
      correct: item.correctCount,
      incorrect: item.wrongCount,
      rate: item.correctRate,
      level: item.level
    })
  })

  return combined
})

// 详细答题情况数据
const detailedAnswers = ref([
  { questionId: '6', score: 6, maxScore: 6, progress: 100, status: 'success', comment: '解答正确。计算了奶油冰棍每箱的销售收入（1.5×20=30元），并计算了每支水果冰棍的...' },
  { questionId: '7', score: 5, maxScore: 6, progress: 83, status: 'exception', comment: '解答基本正确。王兵家用水量计算正确（1348.5-1327.2=21.3吨），但水费计算时误用了...' },
  { questionId: '五1', score: 4, maxScore: 4, progress: 100, status: 'success', comment: '解答正确。题目要求用数字7654×组成一位小数乘一位小数的乘积算式使积最大，学生给...' },
  { questionId: '五2', score: 6, maxScore: 6, progress: 100, status: 'success', comment: '解答正确。学生先计算100克以内的费用（100÷20=5段，5×1.2=6元），然后计算超出部...' },
  { questionId: '4', score: 4, maxScore: 4, progress: 100, status: 'success', comment: '解答正确。根据37×44=1628，学生正确推导出：3.7×44=162.8，37×0.44=16.28，162...' }
])

// 薄弱点分析数据
const weakPoints = ref([
  '在解决实际问题时，对题意理解不够深入',
  '计算过程中容易出现粗心错误',
  '对于复杂应用题的解题思路不够清晰'
])

// 提升建议数据
const strengtheningAreas = ref([
  '加强对实际问题的分析能力训练',
  '提高计算准确性，养成检查习惯',
  '多做应用题，掌握解题方法和思路'
])

// 学习建议数据
const learningSuggestions = ref([
  '建议每天进行10-15分钟的计算练习',
  '定期复习已学知识点，巩固基础',
  '针对薄弱环节，多做一些专项练习题'
])

// 计算统计数据
const totalScore = computed(() => {
  return detailedAnswers.value.reduce((sum, item) => sum + item.score, 0)
})

const fullScore = computed(() => {
  return detailedAnswers.value.reduce((sum, item) => sum + item.maxScore, 0)
})

const deductedScore = computed(() => {
  return fullScore.value - totalScore.value
})

// 获取得分的样式类
const getScoreClass = (item: any) => {
  if (item.score === item.maxScore) {
    return 'hqs-perfect-score'
  } else if (item.score >= item.maxScore * 0.8) {
    return 'hqs-partial-score'
  } else {
    return 'hqs-low-score'
  }
}

// 获取进度条的样式类
const getProgressClass = (item: any) => {
  const percentage = (item.score / item.maxScore) * 100
  if (percentage === 100) {
    return 'hqs-perfect'
  } else if (percentage >= 80) {
    return 'hqs-good'
  } else {
    return 'hqs-poor'
  }
}

// 获取进度条的宽度
const getProgressWidth = (item: any) => {
  return Math.floor((item.score / item.maxScore) * 100)
}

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

// 初始化图表
const initCharts = () => {
  if (radarChartRef.value && barChartRef.value) {
    // 销毁已存在的图表实例
    if (radarChart) {
      echarts.dispose(radarChart);
    }
    if (barChart) {
      echarts.dispose(barChart);
    }

    // 初始化雷达图
    radarChart = echarts.init(radarChartRef.value);
    radarChart.setOption(radarChartOption.value);

    // 初始化柱状图
    barChart = echarts.init(barChartRef.value);
    barChart.setOption(barChartOption.value);
  }
};

// 在组件挂载后初始化图表
onMounted(() => {
  // 等待DOM更新后再初始化图表
  setTimeout(() => {
    initCharts();
  }, 100);

  // 监听窗口大小变化，响应式调整图表
  window.addEventListener('resize', () => {
    if (radarChart) {
      radarChart.resize();
    }
    if (barChart) {
      barChart.resize();
    }
  });
});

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
            .chart-container { margin: 20px 0; }
            .progress-bar { background-color: #409eff; height: 10px; border-radius: 5px; }
            .progress-container { width: 100%; background-color: #e4e7ed; border-radius: 5px; }
          </style>
        </head>
        <body>
          <h2>学生学情报告 - ${studentName.value}</h2>
          <p>报告类型：当前答题情况分析</p>
          <p>生成时间：${new Date().toLocaleString('zh-CN')}</p>
    `

    // 添加合并后的答题情况表格（包含得分率）
    const detailHeaders = ['题号', '得分', '满分', '得分率', '进度', '评语']
    const detailData = detailedAnswers.value.map(item => ({
      '题号': item.questionId,
      '得分': item.score,
      '满分': item.maxScore,
      '得分率': ((item.score / item.maxScore) * 100).toFixed(1) + '%',
      '进度': item.progress + '%',
      '评语': item.comment
    }))
    content += createHtmlTable(detailHeaders, detailData, '答题情况分析')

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

// 保存为图片功能
const saveAsImage = async () => {
  if (!contentRef.value) {
    ElMessage.error('无法找到要保存的内容')
    return
  }

  try {
    ElMessage.info('正在生成图片，请稍候...')

    // 等待图表渲染完成
    await new Promise(resolve => setTimeout(resolve, 500))

    const canvas = await html2canvas(contentRef.value, {
      useCORS: true,
      scale: 2, // 提高图片质量
      backgroundColor: '#f5f7fa'
    })

    const image = canvas.toDataURL('image/png')
    const link = document.createElement('a')
    link.href = image
    link.download = `学生学情报告_${studentName.value}_${new Date().toISOString().slice(0, 10)}.png`
    link.click()

    ElMessage.success('图片保存成功！')
  } catch (error) {
    console.error('保存图片失败:', error)
    ElMessage.error('图片保存失败，请稍后重试')
  }
}

// 保存阶段详情为图片功能
const savePeriodAsImage = async () => {
  if (!periodContentRef.value) {
    ElMessage.error('无法找到要保存的内容')
    return
  }

  try {
    ElMessage.info('正在生成图片，请稍候...')

    // 等待图表渲染完成
    await new Promise(resolve => setTimeout(resolve, 500))

    const canvas = await html2canvas(periodContentRef.value, {
      useCORS: true,
      scale: 2, // 提高图片质量
      backgroundColor: '#f5f7fa'
    })

    const image = canvas.toDataURL('image/png')
    const link = document.createElement('a')
    link.href = image
    link.download = `阶段详情统计_${studentName.value}_${new Date().toISOString().slice(0, 10)}.png`
    link.click()

    ElMessage.success('图片保存成功！')
  } catch (error) {
    console.error('保存图片失败:', error)
    ElMessage.error('图片保存失败，请稍后重试')
  }
}
</script>

<style scoped>
.student-detail-page {
  padding: 24px;
  max-width: 100%;
  margin: 0 auto;
  background-color: #f5f7fa;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-sizing: border-box;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 16px;
  text-align: center;
}

.back-button {
  margin-bottom: 24px;
  align-self: flex-end;
}
.combined-table-container {
  width: 100%;
  max-width: 1600px;
  padding: 0 20px;
  margin: 0 auto;
  box-sizing: border-box;
}
.section {
  margin-bottom: 32px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  width: 100%;
  max-width: 1600px;
  display: flex;
  flex-direction: column;
  align-items: center;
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
  width: 100%;
  max-width: 1300px;
}

.export-buttons {
  display: flex;
  gap: 8px;
}

.filter-container {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  padding: 20px 30px;
  background: #f0f2f5;
  justify-content: center;
  width: 100%;
  max-width: 1500px;
}

.filter-item {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 220px;
  flex: 1 1 220px;
}

.filter-item label {
  font-weight: 500;
  color: #606266;
  white-space: nowrap;
}

.el-date-editor,
.el-select,
.el-button {
  width: 200px;
  max-width: 100%;
}

.el-select :deep(.el-input__wrapper) {
  box-shadow: none;
}

.el-date-editor :deep(.el-input__wrapper) {
  box-shadow: none;
}

.el-button {
  box-shadow: none;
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
  width: 100%;
  max-width: 1300px;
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

/* 新增的样式，来自Python文件 */
.hqs-container {
  max-width: 1300px;
  padding: 40px 20px;
  font-family: "Microsoft YaHei", Arial, sans-serif;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.hqs-title {
  text-align: center;
  color: #667eea;
  margin-bottom: 30px;
  font-size: 28px;
}

.hqs-chart-container {
  margin-bottom: 40px;
  padding: 20px;
  width: 100%;
}

.hqs-chart-title {
  text-align: center;
  color: #667eea;
  margin-bottom: 20px;
  font-size: 20px;
  font-weight: 600;
}

.hqs-charts-wrapper {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  width: 100%;
}

.hqs-chart-item {
  height: 400px;
}

@media (max-width: 768px) {
  .hqs-charts-wrapper {
    grid-template-columns: 1fr;
  }

  .hqs-chart-item {
    height: 300px;
  }
}

.hqs-stats-cards {
  display: flex;
  gap: 30px;
  margin-bottom: 40px;
  flex-wrap: wrap;
  justify-content: center;
  width: 100%;
}

.hqs-stat-card {
  flex: 1;
  background: white;
  border-radius: 16px;
  padding: 30px;
  display: flex;
  align-items: center;
  gap: 30px;
  box-shadow: 0 8px 25px rgba(0,0,0,0.15);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  min-width: 300px;
  max-width: 400px;
}

.hqs-stat-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 4px;
  background: rgba(255,255,255,0.3);
}

.hqs-stat-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 12px 35px rgba(0,0,0,0.25);
}

.hqs-stat-icon-wrapper {
  width: 70px;
  height: 70px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  flex-shrink: 0;
}

.hqs-stat-card.hqs-total .hqs-stat-icon-wrapper {
  background: rgba(255, 215, 0, 0.2);
  color: #ffd700;
}

.hqs-stat-card.hqs-scored .hqs-stat-icon-wrapper {
  background: rgba(76, 175, 80, 0.2);
  color: #4caf50;
}

.hqs-stat-card.hqs-deducted .hqs-stat-icon-wrapper {
  background: rgba(255, 82, 82, 0.2);
  color: #ff5252;
}

.hqs-stat-content {
  flex: 1;
}

.hqs-stat-card.hqs-total {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.hqs-stat-card.hqs-scored {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  color: white;
}

.hqs-stat-card.hqs-deducted {
  background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
  color: white;
}

.hqs-stat-number {
  font-size: 36px;
  font-weight: bold;
  margin: 8px 0;
  line-height: 1;
}

.hqs-stat-label {
  font-size: 16px;
  opacity: 0.9;
  margin-top: 8px;
}

.hqs-decorative-element {
  position: absolute;
  opacity: 0.1;
  font-size: 40px;
  right: -10px;
  bottom: -10px;
}

.hqs-table {
  width: 100%;
  border-collapse: collapse;
  background-color: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 6px 20px rgba(0,0,0,0.15);
  margin-bottom: 40px;
  table-layout: fixed;
}

.hqs-table th, .hqs-table td {
  text-align: center;
  border-bottom: 1px solid #eee;
  padding: 15px 10px;
}

.hqs-table th {
  background: linear-gradient(180deg, #667eea, #764ba2);
  color: white;
  font-weight: 600;
}

.hqs-table td {
  padding: 10px 5px;
}

.hqs-table th:nth-child(1), .hqs-table td:nth-child(1) { width: 10%; }
.hqs-table th:nth-child(2), .hqs-table td:nth-child(2) { width: 10%; }
.hqs-table th:nth-child(3), .hqs-table td:nth-child(3) { width: 10%; }
.hqs-table th:nth-child(4), .hqs-table td:nth-child(4) { width: 10%; }
.hqs-table th:nth-child(5), .hqs-table td:nth-child(5) { width: 60%; }

.hqs-table tr:nth-child(even) {
  background-color: #f8f9fa;
}

.hqs-table tr:hover {
  background-color: #e3f2fd;
  transition: background-color 0.3s ease;
}

.hqs-reason-cell {
  max-width: 200px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;
  position: relative;
}

.hqs-reason-cell:hover::after {
  content: attr(data-full);
  position: absolute;
  left: 0;
  top: 100%;
  background: #fff;
  border: 1px solid #ccc;
  padding: 12px;
  z-index: 10;
  width: 320px;
  word-wrap: break-word;
  box-shadow: 0 4px 12px rgba(0,0,0,0.2);
  border-radius: 8px;
  font-size: 14px;
  line-height: 1.4;
}

.hqs-progress-container {
  width: 100%;
  height: 8px;
  background-color: #e0e0e0;
  border-radius: 4px;
  overflow: hidden;
  margin: 8px 0;
}

.hqs-progress-bar {
  height: 100%;
  border-radius: 4px;
  transition: width 0.3s ease;
}

.hqs-progress-bar.hqs-perfect {
  background: linear-gradient(90deg, #4caf50, #8bc34a);
}

.hqs-progress-bar.hqs-good {
  background: linear-gradient(90deg, #ff9800, #ffc107);
}

.hqs-progress-bar.hqs-poor {
  background: linear-gradient(90deg, #f44336, #ff5722);
}

.hqs-cards-container {
    display: flex;
    flex-direction: column;
    gap: 35px;
    margin-top: 40px;
    align-items: stretch;
    width: 100%;
}

.hqs-card {
  background: white;
  border-radius: 16px;
  padding: 35px;
  box-shadow: 0 8px 25px rgba(0,0,0,0.15);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  width: 100%;
}

.hqs-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 4px;
  background: linear-gradient(90deg, #667eea, #764ba2);
}

.hqs-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 12px 35px rgba(0,0,0,0.25);
}

.hqs-card-title {
  font-size: 22px;
  font-weight: 600;
  margin-bottom: 20px;
  color: #667eea;
  display: flex;
  align-items: center;
  gap: 12px;
  justify-content: center;
}

.hqs-ul {
  list-style-type: none;
  padding-left: 0;
}

.hqs-li {
  margin-bottom: 15px;
  position: relative;
  padding-left: 30px;
  line-height: 1.6;
  font-size: 15px;
}

.hqs-li::before {
  content: "•";
  color: #764ba2;
  position: absolute;
  left: 0;
  top: 0;
  font-size: 20px;
}

.hqs-footer {
  text-align: center;
  margin-top: 50px;
  color: white;
  font-size: 14px;
  opacity: 0.9;
}

.hqs-perfect-score {
  color: #4caf50;
  font-weight: bold;
}

.hqs-partial-score {
  color: #ff9800;
  font-weight: bold;
}

.hqs-low-score {
  color: #f44336;
  font-weight: bold;
}

@media (max-width: 768px) {
  .hqs-stats-cards {
    flex-direction: column;
  }

  .hqs-cards-container {
    grid-template-columns: 1fr;
  }

  .hqs-table th, .hqs-table td {
    padding: 8px 4px;
    font-size: 12px;
  }

  .hqs-reason-cell {
    max-width: 100px;
  }

  .hqs-table th:nth-child(1), .hqs-table td:nth-child(1) { width: 15%; }
  .hqs-table th:nth-child(2), .hqs-table td:nth-child(2) { width: 15%; }
  .hqs-table th:nth-child(3), .hqs-table td:nth-child(3) { width: 15%; }
  .hqs-table th:nth-child(4), .hqs-table td:nth-child(4) { width: 15%; }
  .hqs-table th:nth-child(5), .hqs-table td:nth-child(5) { width: 50%; }

  .hqs-stat-card {
    min-width: auto;
  }

  .section-title {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .export-buttons {
    align-self: flex-end;
  }

  .student-detail-page {
    padding: 12px;
  }

  .combined-table-container {
    padding: 0;
  }

  .chart-container {
    padding: 8px;
  }

  .filter-container {
    flex-direction: column;
    gap: 12px;
    padding: 16px;
    align-items: stretch;
  }

  .filter-item {
    width: 100%;
    min-width: 0;
  }

  .el-date-editor,
  .el-select,
  .el-button {
    width: 100%;
  }

  /* 表格列多，小屏允许横向滚动 */
  .section :deep(.el-table) {
    overflow-x: auto;
  }

  .hqs-table {
    display: block;
    overflow-x: auto;
    width: 100%;
  }
}

@media (max-width: 480px) {
  .student-detail-page {
    padding: 8px;
  }

  .page-title {
    font-size: 18px;
  }
}
</style>
