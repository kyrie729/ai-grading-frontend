<template>
  <div class="analytics-page">
    <!-- 页面标题和操作栏 -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">数据分析与可视化</h1>
        <p class="page-description">查看学生成绩趋势和知识点掌握情况的可视化分析</p>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="handleRefresh" :loading="isLoading" class="ai-button">
          <el-icon><Refresh /></el-icon>
          刷新数据
        </el-button>
        <el-button @click="saveAsImage" class="ai-button">
          保存为图片
        </el-button>
        <DataExport
          v-if="analyticsData"
          :params="currentParams"
          filename="analytics-report"
          class="ai-button"
        />
      </div>
    </div>

    <!-- 导航栏 -->
    <el-card class="navigation-card custom-card" shadow="never">
      <el-tabs v-model="activeDimension" @tab-change="handleDimensionChange" class="navigation-tabs">
        <el-tab-pane label="班级维度" name="class"></el-tab-pane>
        <el-tab-pane label="年级维度" name="grade"></el-tab-pane>
      </el-tabs>
    </el-card>

    <!-- 班级维度内容 -->
    <div v-if="activeDimension === 'class'" class="data-display" ref="contentRef">
      <el-card class="navigation-card custom-card" shadow="never">
        <el-tabs v-model="classActiveTab" @tab-change="handleClassTabChange" class="navigation-tabs">
          <el-tab-pane label="本次考试学情" name="current-exam"></el-tab-pane>
          <el-tab-pane label="最近阶段考试学情" name="recent-exams"></el-tab-pane>
        </el-tabs>
      </el-card>

      <!-- 本次考试学情 -->
      <div v-if="classActiveTab === 'current-exam'" class="tab-content">
        <el-row :gutter="24" class="summary-cards">
          <el-col :span="6" :xs="24" :sm="12" :md="12" :lg="6">
            <el-card class="stat-card custom-card" shadow="never">
              <template #header>
                <div class="card-header">
                  <span>参考人数</span>
                </div>
              </template>
              <div class="card-content">
                <div class="stat-value">{{ classCurrentExamStats?.totalStudents || 0 }}</div>
                <div class="stat-unit">人</div>
              </div>
            </el-card>
          </el-col>

          <el-col :span="6" :xs="24" :sm="12" :md="12" :lg="6">
            <el-card class="stat-card custom-card" shadow="never">
              <template #header>
                <div class="card-header">
                  <span>平均分</span>
                </div>
              </template>
              <div class="card-content">
                <div class="stat-value">{{ classCurrentExamStats?.averageScore?.toFixed(1) || 0 }}</div>
                <div class="stat-unit">分</div>
              </div>
            </el-card>
          </el-col>

          <el-col :span="6" :xs="24" :sm="12" :md="12" :lg="6">
            <el-card class="stat-card custom-card" shadow="never">
              <template #header>
                <div class="card-header">
                  <span>最高分</span>
                </div>
              </template>
              <div class="card-content">
                <div class="stat-value">{{ classCurrentExamStats?.highestScore || 0 }}</div>
                <div class="stat-unit">分</div>
              </div>
            </el-card>
          </el-col>

          <el-col :span="6" :xs="24" :sm="12" :md="12" :lg="6">
            <el-card class="stat-card custom-card" shadow="never">
              <template #header>
                <div class="card-header">
                  <span>最低分</span>
                </div>
              </template>
              <div class="card-content">
                <div class="stat-value">{{ classCurrentExamStats?.lowestScore || 0 }}</div>
                <div class="stat-unit">分</div>
              </div>
            </el-card>
          </el-col>
        </el-row>

        <el-row :gutter="24">
          <el-col :span="16" :xs="24" :sm="24" :md="24" :lg="16">
            <el-card class="section-card custom-card" shadow="never">
              <template #header>
                <div class="section-header">
                  <h3>各学科成绩分析</h3>
                </div>
              </template>
              <el-table
                :data="classCurrentExamSubjectData"
                border
                stripe
                style="width: 100%"
              >
                <el-table-column prop="subject" label="学科" width="120"></el-table-column>
                <el-table-column prop="averageScore" label="平均分" width="120">
                  <template #default="{ row }">
                    {{ row.averageScore.toFixed(1) }}
                  </template>
                </el-table-column>
                <el-table-column prop="highestScore" label="最高分" width="120"></el-table-column>
                <el-table-column prop="lowestScore" label="最低分" width="120"></el-table-column>
                <el-table-column prop="passRate" label="及格率" width="120">
                  <template #default="{ row }">
                    {{ row.passRate.toFixed(1) }}%
                  </template>
                </el-table-column>
              </el-table>
            </el-card>
          </el-col>

          <el-col :span="8" :xs="24" :sm="24" :md="24" :lg="8">
            <el-card class="section-card custom-card" shadow="never">
              <template #header>
                <div class="section-header">
                  <h3>成绩分布</h3>
                </div>
              </template>
              <div class="chart-wrapper" style="height: 300px;">
                <v-chart class="chart" :option="getClassCurrentExamScoreDistributionChart()" autoresize />
              </div>
            </el-card>
          </el-col>
        </el-row>

        <el-row :gutter="24">
          <el-col :span="12" :xs="24" :sm="24" :md="12" :lg="12">
            <el-card class="section-card custom-card" shadow="never">
              <template #header>
                <div class="section-header">
                  <h3>各学科平均分对比</h3>
                </div>
              </template>
              <div class="chart-wrapper" style="height: 300px;">
                <v-chart class="chart" :option="getClassCurrentExamSubjectAverageChart()" autoresize />
              </div>
            </el-card>
          </el-col>

          <el-col :span="12" :xs="24" :sm="24" :md="12" :lg="12">
            <el-card class="section-card custom-card" shadow="never">
              <template #header>
                <div class="section-header">
                  <h3>成绩段人数分布</h3>
                </div>
              </template>
              <div class="chart-wrapper" style="height: 300px;">
                <v-chart class="chart" :option="getClassCurrentExamScoreRangeChart()" autoresize />
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>

      <!-- 最近阶段考试学情 -->
      <div v-else class="tab-content">
        <el-row :gutter="24" class="summary-cards">
          <el-col :span="6" :xs="24" :sm="12" :md="12" :lg="6">
            <el-card class="stat-card custom-card" shadow="never">
              <template #header>
                <div class="card-header">
                  <span>考试次数</span>
                </div>
              </template>
              <div class="card-content">
                <div class="stat-value">{{ classRecentExamsStats?.totalExams || 0 }}</div>
                <div class="stat-unit">次</div>
              </div>
            </el-card>
          </el-col>

          <el-col :span="6" :xs="24" :sm="12" :md="12" :lg="6">
            <el-card class="stat-card custom-card" shadow="never">
              <template #header>
                <div class="card-header">
                  <span>平均分趋势</span>
                </div>
              </template>
              <div class="card-content">
                <div class="stat-value">{{ classRecentExamsStats?.averageScoreTrend || 0 }}</div>
                <div class="trend" :class="classRecentExamsStats?.averageScoreTrend >= 0 ? 'trend-up' : 'trend-down'">
                  {{ classRecentExamsStats?.averageScoreTrend >= 0 ? '↑' : '↓' }} {{ Math.abs(classRecentExamsStats?.averageScoreTrend || 0) }}%
                </div>
              </div>
            </el-card>
          </el-col>

          <el-col :span="6" :xs="24" :sm="12" :md="12" :lg="6">
            <el-card class="stat-card custom-card" shadow="never">
              <template #header>
                <div class="card-header">
                  <span>最高分提升</span>
                </div>
              </template>
              <div class="card-content">
                <div class="stat-value">{{ classRecentExamsStats?.highestScoreImprovement || 0 }}</div>
                <div class="trend trend-up">↑ {{ classRecentExamsStats?.highestScoreImprovement || 0 }}分</div>
              </div>
            </el-card>
          </el-col>

          <el-col :span="6" :xs="24" :sm="12" :md="12" :lg="6">
            <el-card class="stat-card custom-card" shadow="never">
              <template #header>
                <div class="card-header">
                  <span>最低分提升</span>
                </div>
              </template>
              <div class="card-content">
                <div class="stat-value">{{ classRecentExamsStats?.lowestScoreImprovement || 0 }}</div>
                <div class="trend trend-up">↑ {{ classRecentExamsStats?.lowestScoreImprovement || 0 }}分</div>
              </div>
            </el-card>
          </el-col>
        </el-row>

        <el-row :gutter="24">
          <el-col :span="24" :xs="24" :sm="24" :md="24" :lg="24">
            <el-card class="section-card custom-card" shadow="never">
              <template #header>
                <div class="section-header">
                  <h3>成绩趋势分析</h3>
                </div>
              </template>
              <div class="chart-wrapper" style="height: 400px;">
                <v-chart class="chart" :option="getClassRecentExamsTrendChart()" autoresize />
              </div>
            </el-card>
          </el-col>
        </el-row>

        <el-row :gutter="24">
          <el-col :span="12" :xs="24" :sm="24" :md="12" :lg="12">
            <el-card class="section-card custom-card" shadow="never">
              <template #header>
                <div class="section-header">
                  <h3>各学科趋势对比</h3>
                </div>
              </template>
              <div class="chart-wrapper" style="height: 350px;">
                <v-chart class="chart" :option="getClassRecentExamsSubjectTrendChart()" autoresize />
              </div>
            </el-card>
          </el-col>

          <el-col :span="12" :xs="24" :sm="24" :md="12" :lg="12">
            <el-card class="section-card custom-card" shadow="never">
              <template #header>
                <div class="section-header">
                  <h3>标准差变化趋势</h3>
                </div>
              </template>
              <div class="chart-wrapper" style="height: 350px;">
                <v-chart class="chart" :option="getClassRecentExamsStdDevTrendChart()" autoresize />
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>
    </div>

    <!-- 年级维度内容 -->
    <div v-else class="data-display" ref="contentRef">
      <el-card class="navigation-card custom-card" shadow="never">
        <el-tabs v-model="gradeActiveTab" @tab-change="handleGradeTabChange" class="navigation-tabs">
          <el-tab-pane label="本次考试学情" name="current-exam"></el-tab-pane>
          <el-tab-pane label="最近阶段考试学情" name="recent-exams"></el-tab-pane>
        </el-tabs>
      </el-card>

      <!-- 本次考试学情 -->
      <div v-if="gradeActiveTab === 'current-exam'" class="tab-content">
        <el-row :gutter="24" class="summary-cards">
          <el-col :span="6" :xs="24" :sm="12" :md="12" :lg="6">
            <el-card class="stat-card custom-card" shadow="never">
              <template #header>
                <div class="card-header">
                  <span>参考班级数</span>
                </div>
              </template>
              <div class="card-content">
                <div class="stat-value">{{ gradeCurrentExamStats?.totalClasses || 0 }}</div>
                <div class="stat-unit">个</div>
              </div>
            </el-card>
          </el-col>

          <el-col :span="6" :xs="24" :sm="12" :md="12" :lg="6">
            <el-card class="stat-card custom-card" shadow="never">
              <template #header>
                <div class="card-header">
                  <span>平均分</span>
                </div>
              </template>
              <div class="card-content">
                <div class="stat-value">{{ gradeCurrentExamStats?.averageScore?.toFixed(1) || 0 }}</div>
                <div class="stat-unit">分</div>
              </div>
            </el-card>
          </el-col>

          <el-col :span="6" :xs="24" :sm="12" :md="12" :lg="6">
            <el-card class="stat-card custom-card" shadow="never">
              <template #header>
                <div class="card-header">
                  <span>最高分</span>
                </div>
              </template>
              <div class="card-content">
                <div class="stat-value">{{ gradeCurrentExamStats?.highestScore || 0 }}</div>
                <div class="stat-unit">分</div>
              </div>
            </el-card>
          </el-col>

          <el-col :span="6" :xs="24" :sm="12" :md="12" :lg="6">
            <el-card class="stat-card custom-card" shadow="never">
              <template #header>
                <div class="card-header">
                  <span>最低分</span>
                </div>
              </template>
              <div class="card-content">
                <div class="stat-value">{{ gradeCurrentExamStats?.lowestScore || 0 }}</div>
                <div class="stat-unit">分</div>
              </div>
            </el-card>
          </el-col>
        </el-row>

        <el-row :gutter="24">
          <el-col :span="16" :xs="24" :sm="24" :md="24" :lg="16">
            <el-card class="section-card custom-card" shadow="never">
              <template #header>
                <div class="section-header">
                  <h3>各班级成绩对比</h3>
                </div>
              </template>
              <el-table
                :data="gradeCurrentExamClassData"
                border
                stripe
                style="width: 100%"
                :default-sort="{ prop: 'averageScore', order: 'descending' }"
              >
                <el-table-column prop="className" label="班级" width="150"></el-table-column>
                <el-table-column prop="averageScore" label="平均分" sortable width="120">
                  <template #default="{ row }">
                    {{ row.averageScore.toFixed(1) }}
                  </template>
                </el-table-column>
                <el-table-column prop="highestScore" label="最高分" sortable width="120"></el-table-column>
                <el-table-column prop="lowestScore" label="最低分" sortable width="120"></el-table-column>
                <el-table-column prop="passRate" label="及格率" sortable width="120">
                  <template #default="{ row }">
                    {{ row.passRate.toFixed(1) }}%
                  </template>
                </el-table-column>
                <el-table-column prop="excellentRate" label="优秀率" sortable width="120">
                  <template #default="{ row }">
                    {{ row.excellentRate.toFixed(1) }}%
                  </template>
                </el-table-column>
              </el-table>
            </el-card>
          </el-col>

          <el-col :span="8" :xs="24" :sm="24" :md="24" :lg="8">
            <el-card class="section-card custom-card" shadow="never">
              <template #header>
                <div class="section-header">
                  <h3>年级成绩分布</h3>
                </div>
              </template>
              <div class="chart-wrapper" style="height: 300px;">
                <v-chart class="chart" :option="getGradeCurrentExamScoreDistributionChart()" autoresize />
              </div>
            </el-card>
          </el-col>
        </el-row>

        <el-row :gutter="24">
          <el-col :span="12" :xs="24" :sm="24" :md="12" :lg="12">
            <el-card class="section-card custom-card" shadow="never">
              <template #header>
                <div class="section-header">
                  <h3>各班级平均分对比</h3>
                </div>
              </template>
              <div class="chart-wrapper" style="height: 300px;">
                <v-chart class="chart" :option="getGradeCurrentExamClassAverageChart()" autoresize />
              </div>
            </el-card>
          </el-col>

          <el-col :span="12" :xs="24" :sm="24" :md="12" :lg="12">
            <el-card class="section-card custom-card" shadow="never">
              <template #header>
                <div class="section-header">
                  <h3>班级成绩段分布</h3>
                </div>
              </template>
              <div class="chart-wrapper" style="height: 300px;">
                <v-chart class="chart" :option="getGradeCurrentExamClassScoreRangeChart()" autoresize />
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>

      <!-- 最近阶段考试学情 -->
      <div v-else class="tab-content">
        <el-row :gutter="24" class="summary-cards">
          <el-col :span="6" :xs="24" :sm="12" :md="12" :lg="6">
            <el-card class="stat-card custom-card" shadow="never">
              <template #header>
                <div class="card-header">
                  <span>考试次数</span>
                </div>
              </template>
              <div class="card-content">
                <div class="stat-value">{{ gradeRecentExamsStats?.totalExams || 0 }}</div>
                <div class="stat-unit">次</div>
              </div>
            </el-card>
          </el-col>

          <el-col :span="6" :xs="24" :sm="12" :md="12" :lg="6">
            <el-card class="stat-card custom-card" shadow="never">
              <template #header>
                <div class="card-header">
                  <span>平均分趋势</span>
                </div>
              </template>
              <div class="card-content">
                <div class="stat-value">{{ gradeRecentExamsStats?.averageScoreTrend || 0 }}</div>
                <div class="trend" :class="gradeRecentExamsStats?.averageScoreTrend >= 0 ? 'trend-up' : 'trend-down'">
                  {{ gradeRecentExamsStats?.averageScoreTrend >= 0 ? '↑' : '↓' }} {{ Math.abs(gradeRecentExamsStats?.averageScoreTrend || 0) }}%
                </div>
              </div>
            </el-card>
          </el-col>

          <el-col :span="6" :xs="24" :sm="12" :md="12" :lg="6">
            <el-card class="stat-card custom-card" shadow="never">
              <template #header>
                <div class="card-header">
                  <span>最高分提升</span>
                </div>
              </template>
              <div class="card-content">
                <div class="stat-value">{{ gradeRecentExamsStats?.highestScoreImprovement || 0 }}</div>
                <div class="trend trend-up">↑ {{ gradeRecentExamsStats?.highestScoreImprovement || 0 }}分</div>
              </div>
            </el-card>
          </el-col>

          <el-col :span="6" :xs="24" :sm="12" :md="12" :lg="6">
            <el-card class="stat-card custom-card" shadow="never">
              <template #header>
                <div class="card-header">
                  <span>最低分提升</span>
                </div>
              </template>
              <div class="card-content">
                <div class="stat-value">{{ gradeRecentExamsStats?.lowestScoreImprovement || 0 }}</div>
                <div class="trend trend-up">↑ {{ gradeRecentExamsStats?.lowestScoreImprovement || 0 }}分</div>
              </div>
            </el-card>
          </el-col>
        </el-row>

        <el-row :gutter="24">
          <el-col :span="24" :xs="24" :sm="24" :md="24" :lg="24">
            <el-card class="section-card custom-card" shadow="never">
              <template #header>
                <div class="section-header">
                  <h3>成绩趋势分析</h3>
                </div>
              </template>
              <div class="chart-wrapper" style="height: 400px;">
                <v-chart class="chart" :option="getGradeRecentExamsTrendChart()" autoresize />
              </div>
            </el-card>
          </el-col>
        </el-row>

        <el-row :gutter="24">
          <el-col :span="12" :xs="24" :sm="24" :md="12" :lg="12">
            <el-card class="section-card custom-card" shadow="never">
              <template #header>
                <div class="section-header">
                  <h3>各班级趋势对比</h3>
                </div>
              </template>
              <div class="chart-wrapper" style="height: 350px;">
                <v-chart class="chart" :option="getGradeRecentExamsClassTrendChart()" autoresize />
              </div>
            </el-card>
          </el-col>

          <el-col :span="12" :xs="24" :sm="24" :md="12" :lg="12">
            <el-card class="section-card custom-card" shadow="never">
              <template #header>
                <div class="section-header">
                  <h3>年级排名分布变化</h3>
                </div>
              </template>
              <div class="chart-wrapper" style="height: 350px;">
                <v-chart class="chart" :option="getGradeRecentExamsRankDistributionChart()" autoresize />
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'
import { DataExport } from '@/components'
import { useAnalytics } from '@/composables/useAnalytics'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart, BarChart, PieChart } from 'echarts/charts'
import {
  GridComponent,
  TooltipComponent,
  LegendComponent,
  TitleComponent
} from 'echarts/components'
import html2canvas from 'html2canvas'

use([
  CanvasRenderer,
  LineChart,
  BarChart,
  PieChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  TitleComponent
])

// 使用组合式函数
const {
  analyticsData,
  isLoading,
  loadAnalyticsData,
  refreshData,
} = useAnalytics()

// 响应式数据
const currentParams = ref({
  timeRange: {
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    end: new Date(),
  },
})

// 维度切换
const activeDimension = ref('class')

// 班级维度标签页
const classActiveTab = ref('current-exam')

// 年级维度标签页
const gradeActiveTab = ref('current-exam')

// 内容引用，用于保存为图片
const contentRef = ref<HTMLElement | null>(null)

// 班级本次考试统计数据
const classCurrentExamStats = ref({
  totalStudents: 45,
  averageScore: 76.5,
  highestScore: 98,
  lowestScore: 42
})

// 班级最近阶段考试统计数据
const classRecentExamsStats = ref({
  totalExams: 5,
  averageScoreTrend: 3.2,
  highestScoreImprovement: 5,
  lowestScoreImprovement: 8
})

// 班级本次考试各学科数据
const classCurrentExamSubjectData = ref([
  { subject: '语文', averageScore: 78.5, highestScore: 96, lowestScore: 52, passRate: 86.7 },
  { subject: '数学', averageScore: 72.3, highestScore: 98, lowestScore: 42, passRate: 72.2 },
  { subject: '英语', averageScore: 81.2, highestScore: 97, lowestScore: 58, passRate: 91.1 },
  { subject: '物理', averageScore: 68.7, highestScore: 92, lowestScore: 45, passRate: 65.5 },
  { subject: '化学', averageScore: 74.8, highestScore: 95, lowestScore: 48, passRate: 78.9 },
  { subject: '生物', averageScore: 79.4, highestScore: 94, lowestScore: 55, passRate: 84.3 }
])

// 年级本次考试统计数据
const gradeCurrentExamStats = ref({
  totalClasses: 8,
  averageScore: 75.8,
  highestScore: 98,
  lowestScore: 38
})

// 年级最近阶段考试统计数据
const gradeRecentExamsStats = ref({
  totalExams: 5,
  averageScoreTrend: 2.7,
  highestScoreImprovement: 7,
  lowestScoreImprovement: 12
})

// 年级本次考试各班级数据
const gradeCurrentExamClassData = ref([
  { className: '高一(1)班', averageScore: 78.5, highestScore: 96, lowestScore: 52, passRate: 86.7, excellentRate: 32.5 },
  { className: '高一(2)班', averageScore: 72.3, highestScore: 98, lowestScore: 42, passRate: 72.2, excellentRate: 25.8 },
  { className: '高一(3)班', averageScore: 81.2, highestScore: 97, lowestScore: 58, passRate: 91.1, excellentRate: 38.2 },
  { className: '高一(4)班', averageScore: 68.7, highestScore: 92, lowestScore: 45, passRate: 65.5, excellentRate: 21.7 },
  { className: '高一(5)班', averageScore: 74.8, highestScore: 95, lowestScore: 48, passRate: 78.9, excellentRate: 29.3 },
  { className: '高一(6)班', averageScore: 79.4, highestScore: 94, lowestScore: 55, passRate: 84.3, excellentRate: 35.6 },
  { className: '高一(7)班', averageScore: 71.6, highestScore: 93, lowestScore: 41, passRate: 69.8, excellentRate: 23.1 },
  { className: '高一(8)班', averageScore: 77.9, highestScore: 96, lowestScore: 50, passRate: 83.4, excellentRate: 31.7 }
])

// 方法
async function handleRefresh() {
  await refreshData()
  ElMessage.success('数据刷新成功')
}

function handleDimensionChange(dimension: string) {
  console.log('切换到维度:', dimension)
}

function handleClassTabChange(tab: string) {
  console.log('班级维度切换到标签:', tab)
}

function handleGradeTabChange(tab: string) {
  console.log('年级维度切换到标签:', tab)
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
      backgroundColor: '#f8f9fa'
    })

    const image = canvas.toDataURL('image/png')
    const link = document.createElement('a')
    link.href = image
    link.download = `数据分析报告_${new Date().toISOString().slice(0, 10)}.png`
    link.click()

    ElMessage.success('图片保存成功！')
  } catch (error) {
    console.error('保存图片失败:', error)
    ElMessage.error('图片保存失败，请稍后重试')
  }
}

// 班级本次考试成绩分布图表
function getClassCurrentExamScoreDistributionChart() {
  return {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c}人 ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '成绩分布',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: '14',
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: [
          { value: 5, name: '优秀(90-100)', itemStyle: { color: '#52c41a' } },
          { value: 12, name: '良好(80-89)', itemStyle: { color: '#1890ff' } },
          { value: 18, name: '中等(70-79)', itemStyle: { color: '#faad14' } },
          { value: 7, name: '及格(60-69)', itemStyle: { color: '#ff7875' } },
          { value: 3, name: '不及格(0-59)', itemStyle: { color: '#f5222d' } }
        ]
      }
    ]
  }
}

// 班级本次考试各学科平均分对比图表
function getClassCurrentExamSubjectAverageChart() {
  return {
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
      data: classCurrentExamSubjectData.value.map(item => item.subject)
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '平均分',
        type: 'bar',
        data: classCurrentExamSubjectData.value.map(item => item.averageScore),
        itemStyle: {
          color: '#1890ff'
        }
      }
    ]
  }
}

// 班级本次考试成绩段人数分布图表
function getClassCurrentExamScoreRangeChart() {
  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['优秀(90-100)', '良好(80-89)', '中等(70-79)', '及格(60-69)', '不及格(0-59)']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['语文', '数学', '英语', '物理', '化学', '生物']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '优秀(90-100)',
        type: 'bar',
        stack: '总量',
        itemStyle: { color: '#52c41a' },
        data: [2, 3, 4, 1, 2, 3]
      },
      {
        name: '良好(80-89)',
        type: 'bar',
        stack: '总量',
        itemStyle: { color: '#1890ff' },
        data: [8, 6, 9, 5, 7, 8]
      },
      {
        name: '中等(70-79)',
        type: 'bar',
        stack: '总量',
        itemStyle: { color: '#faad14' },
        data: [12, 15, 10, 14, 13, 12]
      },
      {
        name: '及格(60-69)',
        type: 'bar',
        stack: '总量',
        itemStyle: { color: '#ff7875' },
        data: [3, 2, 4, 5, 2, 3]
      },
      {
        name: '不及格(0-59)',
        type: 'bar',
        stack: '总量',
        itemStyle: { color: '#f5222d' },
        data: [0, 1, 0, 1, 1, 0]
      }
    ]
  }
}

// 班级最近阶段考试趋势图表
function getClassRecentExamsTrendChart() {
  return {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['平均分', '最高分', '最低分']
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
      data: ['期中考试', '月考1', '月考2', '月考3', '期末考试']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '平均分',
        type: 'line',
        data: [72.3, 73.8, 75.2, 75.9, 76.5],
        smooth: true,
        itemStyle: { color: '#1890ff' },
        areaStyle: { opacity: 0.3 }
      },
      {
        name: '最高分',
        type: 'line',
        data: [92, 94, 95, 97, 98],
        smooth: true,
        itemStyle: { color: '#52c41a' }
      },
      {
        name: '最低分',
        type: 'line',
        data: [42, 45, 48, 50, 52],
        smooth: true,
        itemStyle: { color: '#f5222d' }
      }
    ]
  }
}

// 班级最近阶段各学科趋势对比图表
function getClassRecentExamsSubjectTrendChart() {
  return {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['语文', '数学', '英语', '物理', '化学', '生物']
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
      data: ['期中考试', '月考1', '月考2', '月考3', '期末考试']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '语文',
        type: 'line',
        data: [76.2, 77.5, 78.1, 78.3, 78.5],
        smooth: true,
        itemStyle: { color: '#1890ff' }
      },
      {
        name: '数学',
        type: 'line',
        data: [68.5, 70.2, 71.5, 71.9, 72.3],
        smooth: true,
        itemStyle: { color: '#52c41a' }
      },
      {
        name: '英语',
        type: 'line',
        data: [79.8, 80.5, 80.8, 81.0, 81.2],
        smooth: true,
        itemStyle: { color: '#faad14' }
      },
      {
        name: '物理',
        type: 'line',
        data: [65.2, 66.8, 67.5, 68.1, 68.7],
        smooth: true,
        itemStyle: { color: '#ff7875' }
      },
      {
        name: '化学',
        type: 'line',
        data: [72.5, 73.8, 74.2, 74.5, 74.8],
        smooth: true,
        itemStyle: { color: '#f5222d' }
      },
      {
        name: '生物',
        type: 'line',
        data: [77.2, 78.1, 78.6, 79.0, 79.4],
        smooth: true,
        itemStyle: { color: '#722ed1' }
      }
    ]
  }
}

// 班级最近阶段标准差变化趋势图表
function getClassRecentExamsStdDevTrendChart() {
  return {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['成绩标准差']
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
      data: ['期中考试', '月考1', '月考2', '月考3', '期末考试']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '成绩标准差',
        type: 'line',
        data: [12.5, 11.8, 11.2, 10.8, 10.3],
        smooth: true,
        itemStyle: { color: '#1890ff' },
        areaStyle: { opacity: 0.3 }
      }
    ]
  }
}

// 年级本次考试成绩分布图表
function getGradeCurrentExamScoreDistributionChart() {
  return {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c}人 ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '成绩分布',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: '14',
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: [
          { value: 42, name: '优秀(90-100)', itemStyle: { color: '#52c41a' } },
          { value: 102, name: '良好(80-89)', itemStyle: { color: '#1890ff' } },
          { value: 158, name: '中等(70-79)', itemStyle: { color: '#faad14' } },
          { value: 57, name: '及格(60-69)', itemStyle: { color: '#ff7875' } },
          { value: 28, name: '不及格(0-59)', itemStyle: { color: '#f5222d' } }
        ]
      }
    ]
  }
}

// 年级本次考试各班级平均分对比图表
function getGradeCurrentExamClassAverageChart() {
  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: gradeCurrentExamClassData.value.map(item => item.className),
      axisLabel: {
        rotate: 45
      }
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '平均分',
        type: 'bar',
        data: gradeCurrentExamClassData.value.map(item => item.averageScore),
        itemStyle: {
          color: '#1890ff'
        }
      }
    ]
  }
}

// 年级本次考试班级成绩段分布图表
function getGradeCurrentExamClassScoreRangeChart() {
  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['优秀(90-100)', '良好(80-89)', '中等(70-79)', '及格(60-69)', '不及格(0-59)']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: gradeCurrentExamClassData.value.map(item => item.className),
      axisLabel: {
        rotate: 45
      }
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '优秀(90-100)',
        type: 'bar',
        stack: '总量',
        itemStyle: { color: '#52c41a' },
        data: [3, 4, 5, 2, 3, 4, 2, 3]
      },
      {
        name: '良好(80-89)',
        type: 'bar',
        stack: '总量',
        itemStyle: { color: '#1890ff' },
        data: [12, 8, 14, 6, 10, 13, 9, 12]
      },
      {
        name: '中等(70-79)',
        type: 'bar',
        stack: '总量',
        itemStyle: { color: '#faad14' },
        data: [18, 22, 15, 20, 18, 16, 21, 19]
      },
      {
        name: '及格(60-69)',
        type: 'bar',
        stack: '总量',
        itemStyle: { color: '#ff7875' },
        data: [5, 3, 6, 7, 4, 5, 6, 5]
      },
      {
        name: '不及格(0-59)',
        type: 'bar',
        stack: '总量',
        itemStyle: { color: '#f5222d' },
        data: [2, 1, 0, 1, 1, 0, 1, 1]
      }
    ]
  }
}

// 年级最近阶段考试趋势图表
function getGradeRecentExamsTrendChart() {
  return {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['平均分', '最高分', '最低分']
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
      data: ['期中考试', '月考1', '月考2', '月考3', '期末考试']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '平均分',
        type: 'line',
        data: [71.8, 73.2, 74.5, 75.1, 75.8],
        smooth: true,
        itemStyle: { color: '#1890ff' },
        areaStyle: { opacity: 0.3 }
      },
      {
        name: '最高分',
        type: 'line',
        data: [90, 93, 94, 96, 98],
        smooth: true,
        itemStyle: { color: '#52c41a' }
      },
      {
        name: '最低分',
        type: 'line',
        data: [38, 40, 43, 45, 48],
        smooth: true,
        itemStyle: { color: '#f5222d' }
      }
    ]
  }
}

// 年级最近阶段各班级趋势对比图表
function getGradeRecentExamsClassTrendChart() {
  return {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['高一(1)班', '高一(2)班', '高一(3)班', '高一(4)班', '高一(5)班', '高一(6)班', '高一(7)班', '高一(8)班']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['期中考试', '月考1', '月考2', '月考3', '期末考试'],
      axisLabel: {
        rotate: 45
      }
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '高一(1)班',
        type: 'line',
        data: [75.2, 76.8, 77.5, 78.1, 78.5],
        smooth: true
      },
      {
        name: '高一(2)班',
        type: 'line',
        data: [69.5, 70.8, 71.5, 71.9, 72.3],
        smooth: true
      },
      {
        name: '高一(3)班',
        type: 'line',
        data: [78.2, 79.5, 80.1, 80.8, 81.2],
        smooth: true
      },
      {
        name: '高一(4)班',
        type: 'line',
        data: [66.5, 67.8, 68.2, 68.5, 68.7],
        smooth: true
      },
      {
        name: '高一(5)班',
        type: 'line',
        data: [72.5, 73.8, 74.2, 74.6, 74.8],
        smooth: true
      },
      {
        name: '高一(6)班',
        type: 'line',
        data: [76.8, 77.9, 78.6, 79.1, 79.4],
        smooth: true
      },
      {
        name: '高一(7)班',
        type: 'line',
        data: [68.9, 70.2, 70.8, 71.2, 71.6],
        smooth: true
      },
      {
        name: '高一(8)班',
        type: 'line',
        data: [75.1, 76.5, 77.2, 77.6, 77.9],
        smooth: true
      }
    ]
  }
}

// 年级最近阶段排名分布变化图表
function getGradeRecentExamsRankDistributionChart() {
  return {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['前20%', '20%-40%', '40%-60%', '60%-80%', '后20%']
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
      data: ['期中考试', '月考1', '月考2', '月考3', '期末考试']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '前20%',
        type: 'line',
        stack: '总量',
        areaStyle: {},
        data: [20, 22, 24, 25, 26],
        itemStyle: { color: '#52c41a' }
      },
      {
        name: '20%-40%',
        type: 'line',
        stack: '总量',
        areaStyle: {},
        data: [20, 20, 19, 19, 18],
        itemStyle: { color: '#1890ff' }
      },
      {
        name: '40%-60%',
        type: 'line',
        stack: '总量',
        areaStyle: {},
        data: [20, 20, 20, 20, 20],
        itemStyle: { color: '#faad14' }
      },
      {
        name: '60%-80%',
        type: 'line',
        stack: '总量',
        areaStyle: {},
        data: [20, 19, 18, 18, 18],
        itemStyle: { color: '#ff7875' }
      },
      {
        name: '后20%',
        type: 'line',
        stack: '总量',
        areaStyle: {},
        data: [20, 19, 19, 18, 18],
        itemStyle: { color: '#f5222d' }
      }
    ]
  }
}

// 生命周期
onMounted(() => {
  // 初始化时会通过 AnalyticsFilter 组件自动加载数据
})
</script>

<style scoped>
.analytics-page {
  padding: 24px;
  background-color: #f8f9fa;
  min-height: 100vh;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  background: white;
  padding: 24px;
  border-radius: 6px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.page-title {
  margin: 0 0 8px 0;
  color: #2d3748;
  font-size: 24px;
  font-weight: 600;
}

.page-description {
  margin: 0;
  color: #718096;
  font-size: 14px;
  line-height: 1.5;
}

.header-actions {
  display: flex;
  gap: 16px;
  align-items: center;
}

/* 导航栏样式 */
.navigation-card {
  margin-bottom: 24px;
  border-radius: 6px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.navigation-tabs :deep(.el-tabs__header) {
  margin-bottom: 0;
}

.navigation-tabs :deep(.el-tabs__item) {
  font-weight: 500;
  color: #718096;
}

.navigation-tabs :deep(.el-tabs__item.is-active) {
  color: #4299e1;
  font-weight: 600;
}

.navigation-tabs :deep(.el-tabs__active-bar) {
  background-color: #4299e1;
}

/* 数据展示区域 */
.data-display {
  margin-top: 24px;
}

.data-display h2 {
  margin: 0 0 20px 0;
  color: #2d3748;
  font-size: 20px;
  font-weight: 600;
}

.stat-card {
  border-radius: 6px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  overflow: hidden;
  border: 1px solid #e2e8f0;
}

.stat-card:hover {
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.card-header {
  padding: 16px 20px;
  border-bottom: 1px solid #e2e8f0;
  font-size: 14px;
  color: #4a5568;
  font-weight: 600;
  background-color: #f8f9fa;
}

.card-content {
  padding: 20px;
  text-align: center;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #2d3748;
  margin-bottom: 8px;
}

.stat-unit {
  font-size: 14px;
  color: #718096;
  font-weight: 500;
}

.trend {
  font-size: 14px;
  font-weight: 500;
}

.trend-up {
  color: #52c41a;
}

.trend-down {
  color: #f5222d;
}

.chart-container {
  position: relative;
  height: 80px;
  margin-bottom: 12px;
}

.chart {
  width: 100%;
  height: 100%;
}

.chart-wrapper {
  width: 100%;
  height: 100%;
}

.summary-cards {
  margin-bottom: 24px;
}

.section-card {
  border-radius: 6px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  margin-bottom: 24px;
}

.section-header h3 {
  margin: 0;
  color: #2d3748;
  font-size: 18px;
  font-weight: 600;
}

/* 表格样式 */
:deep(.el-table) {
  border-radius: 6px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

:deep(.el-table__header th) {
  background-color: #f8f9fa;
  color: #4a5568;
  font-weight: 600;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .analytics-page {
    padding: 16px;
  }

  .page-header {
    flex-direction: column;
    gap: 16px;
    padding: 20px;
  }

  .header-actions {
    width: 100%;
    justify-content: center;
  }

  .stat-card {
    margin-bottom: 16px;
  }
}

@media (max-width: 768px) {
  .analytics-page {
    padding: 12px;
  }

  .page-header {
    padding: 16px;
    margin-bottom: 16px;
  }

  .page-title {
    font-size: 20px;
  }

  .navigation-card {
    margin-bottom: 16px;
  }

  .stat-card {
    margin-bottom: 12px;
  }

  .card-content {
    padding: 16px;
  }

  .stat-value {
    font-size: 24px;
  }

  :deep(.el-table) {
    overflow-x: auto;
  }

  :deep(.el-table__inner-wrapper) {
    overflow-x: auto;
  }

  .chart-wrapper {
    height: 240px !important;
  }
}

@media (max-width: 480px) {
  .analytics-page {
    padding: 8px;
  }

  .page-header {
    padding: 12px;
  }

  .page-title {
    font-size: 18px;
  }

  .header-actions {
    flex-direction: column;
    gap: 8px;
  }

  .header-actions .el-button {
    width: 100%;
  }

  .stat-value {
    font-size: 20px;
  }
}
</style>
