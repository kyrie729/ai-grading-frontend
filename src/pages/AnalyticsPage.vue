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
      <el-tabs v-model="activeTab" @tab-change="handleTabChange" class="navigation-tabs">
        <el-tab-pane label="年级学情" name="grade"></el-tab-pane>
        <el-tab-pane label="年级学科学情" name="grade-subject"></el-tab-pane>
        <el-tab-pane label="班级学情" name="class"></el-tab-pane>
        <el-tab-pane label="班内学科学情" name="class-subject"></el-tab-pane>
      </el-tabs>
    </el-card>

    <!-- 数据展示区域 -->
    <div v-if="activeTab === 'grade'" class="data-display">
      <!-- 原有统计卡片 -->
      <el-row :gutter="24">
        <!-- 布置任务 -->
        <el-col :span="6">
          <el-card class="stat-card custom-card" shadow="never">
            <template #header>
              <div class="card-header">
                <span>布置任务</span>
              </div>
            </template>
            <div class="card-content">
              <div class="stat-value">{{ gradeStats?.assignedTasks || 0 }}</div>
              <div class="stat-unit">次</div>
              <div class="chart-container">
                <v-chart class="chart" :option="getLineChartOption(gradeStats?.taskTrend || [])" autoresize />
              </div>
            </div>
          </el-card>
        </el-col>

        <!-- 完成率 -->
        <el-col :span="6">
          <el-card class="stat-card custom-card" shadow="never">
            <template #header>
              <div class="card-header">
                <span>完成率</span>
              </div>
            </template>
            <div class="card-content">
              <div class="stat-value">{{ (gradeStats?.completionRate || 0).toFixed(1) }}%</div>
              <div class="chart-container">
                <v-chart class="chart" :option="getLineChartOption(gradeStats?.completionTrend || [])" autoresize />
              </div>
            </div>
          </el-card>
        </el-col>

        <!-- 阅卷率 -->
        <el-col :span="6">
          <el-card class="stat-card custom-card" shadow="never">
            <template #header>
              <div class="card-header">
                <span>阅卷率</span>
              </div>
            </template>
            <div class="card-content">
              <div class="stat-value">{{ (gradeStats?.gradingRate || 0).toFixed(1) }}%</div>
              <div class="chart-container">
                <v-chart class="chart" :option="getLineChartOption(gradeStats?.gradingTrend || [])" autoresize />
              </div>
            </div>
          </el-card>
        </el-col>

        <!-- 得分率 -->
        <el-col :span="6">
          <el-card class="stat-card custom-card" shadow="never">
            <template #header>
              <div class="card-header">
                <span>得分率</span>
              </div>
            </template>
            <div class="card-content">
              <div class="stat-value">{{ (gradeStats?.scoreRate || 0).toFixed(1) }}%</div>
              <div class="chart-container">
                <v-chart class="chart" :option="getLineChartOption(gradeStats?.scoreTrend || [])" autoresize />
              </div>
            </div>
          </el-card>
        </el-col>

        <!-- 任务题量 -->
        <el-col :span="6">
          <el-card class="stat-card custom-card" shadow="never">
            <template #header>
              <div class="card-header">
                <span>任务题量</span>
              </div>
            </template>
            <div class="card-content">
              <div class="stat-value">{{ gradeStats?.totalQuestions || 0 }}</div>
              <div class="stat-unit">道</div>
              <div class="chart-container">
                <v-chart class="chart" :option="getLineChartOption(gradeStats?.questionTrend || [])" autoresize />
              </div>
            </div>
          </el-card>
        </el-col>

        <!-- 自学 -->
        <el-col :span="6">
          <el-card class="stat-card custom-card" shadow="never">
            <template #header>
              <div class="card-header">
                <span>自学</span>
              </div>
            </template>
            <div class="card-content">
              <div class="stat-value">{{ gradeStats?.selfStudyCount || 0 }}</div>
              <div class="stat-unit">次</div>
              <div class="chart-container">
                <v-chart class="chart" :option="getLineChartOption(gradeStats?.selfStudyTrend || [])" autoresize />
              </div>
            </div>
          </el-card>
        </el-col>

        <!-- 视频观看 -->
        <el-col :span="6">
          <el-card class="stat-card custom-card" shadow="never">
            <template #header>
              <div class="card-header">
                <span>视频观看</span>
              </div>
            </template>
            <div class="card-content">
              <div class="stat-value">{{ gradeStats?.videoWatchCount || 0 }}</div>
              <div class="stat-unit">次</div>
              <div class="chart-container">
                <v-chart class="chart" :option="getLineChartOption(gradeStats?.videoWatchTrend || [])" autoresize />
              </div>
            </div>
          </el-card>
        </el-col>

        <!-- 观看时长 -->
        <el-col :span="6">
          <el-card class="stat-card custom-card" shadow="never">
            <template #header>
              <div class="card-header">
                <span>观看时长</span>
              </div>
            </template>
            <div class="card-content">
              <div class="stat-value">{{ formatDuration(gradeStats?.totalWatchTime || 0) }}</div>
              <div class="chart-container">
                <v-chart class="chart" :option="getLineChartOption(gradeStats?.watchTimeTrend || [])" autoresize />
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 新增：学科分析模块 -->
      <el-card class="section-card custom-card" shadow="never">
        <template #header>
          <div class="section-header">
            <h2>学科分析</h2>
          </div>
        </template>
        <el-row :gutter="24">
          <!-- 表格 -->
          <el-col :span="16">
            <el-table
              :data="subjectData"
              border
              stripe
              style="width: 100%"
              :default-sort="{ prop: 'tasks', order: 'descending' }"
            >
              <el-table-column prop="subject" label="学科" width="120">
                <template #default="{ row }">
                  <el-button type="text" @click="handleSubjectClick(row.subject)" class="subject-link">{{ row.subject }}</el-button>
                </template>
              </el-table-column>
              <el-table-column prop="tasks" label="任务数" sortable width="100">
                <template #default="{ row }">
                  {{ row.tasks }}
                </template>
              </el-table-column>
              <el-table-column prop="completionRate" label="完成率" sortable width="120">
                <template #default="{ row }">
                  {{ row.completionRate.toFixed(1) }}%
                </template>
              </el-table-column>
              <el-table-column prop="gradingRate" label="阅卷率" sortable width="120">
                <template #default="{ row }">
                  {{ row.gradingRate.toFixed(1) }}%
                </template>
              </el-table-column>
              <el-table-column prop="scoreRate" label="得分率" sortable width="120">
                <template #default="{ row }">
                  {{ row.scoreRate.toFixed(1) }}%
                </template>
              </el-table-column>
              <el-table-column prop="videoTime" label="视频" width="120">
                <template #default="{ row }">
                  {{ formatDuration(row.videoTime) }}
                </template>
              </el-table-column>
            </el-table>
          </el-col>

          <!-- 环形图 -->
          <el-col :span="8">
            <el-card class="chart-card custom-card" shadow="never">
              <div class="chart-wrapper" style="height: 400px;">
                <v-chart class="chart" :option="getPieChartOption(subjectData)" autoresize />
              </div>
            </el-card>
          </el-col>
        </el-row>
      </el-card>

      <!-- 新增：班级对比分析模块 -->
      <el-card class="section-card custom-card" shadow="never">
        <template #header>
          <div class="section-header">
            <h2>班级对比分析</h2>
          </div>
        </template>
        <el-row :gutter="24">
          <!-- 班级数据表格 -->
          <el-col :span="12">
            <el-table
              :data="classData"
              border
              stripe
              style="width: 100%"
              :default-sort="{ prop: 'tasks', order: 'descending' }"
            >
              <el-table-column prop="className" label="班级名称" width="120"></el-table-column>
              <el-table-column prop="tasks" label="任务数" width="100"></el-table-column>
              <el-table-column prop="completionRate" label="完成率" width="120">
                <template #default="{ row }">
                  {{ row.completionRate.toFixed(1) }}%
                </template>
              </el-table-column>
              <el-table-column prop="gradingRate" label="阅卷率" width="120">
                <template #default="{ row }">
                  {{ row.gradingRate.toFixed(1) }}%
                </template>
              </el-table-column>
              <el-table-column prop="scoreRate" label="得分率" width="120">
                <template #default="{ row }">
                  {{ row.scoreRate.toFixed(1) }}%
                </template>
              </el-table-column>
            </el-table>
          </el-col>
          <!-- 柱状图 -->
          <el-col :span="12">
            <el-card class="chart-card custom-card" shadow="never">
              <div class="chart-wrapper" style="height: 400px;">
                <v-chart class="chart" :option="getBarChartOption(classData)" autoresize />
              </div>
            </el-card>
          </el-col>
        </el-row>
      </el-card>
    </div>

    <!-- 其他维度的数据展示区域 -->
    <div v-else-if="activeTab === 'grade-subject'" class="data-display">
      <h2>年级学科学情</h2>
      <div class="comparison-controls">
        <el-radio-group v-model="selectedMetric" size="small">
          <el-radio-button label="任务量">任务量</el-radio-button>
          <el-radio-button label="完成率">完成率</el-radio-button>
          <el-radio-button label="阅卷率">阅卷率</el-radio-button>
          <el-radio-button label="得分率">得分率</el-radio-button>
        </el-radio-group>
      </div>

      <div class="chart-wrapper" style="height: 400px;">
        <v-chart class="chart" :option="getSubjectBarChartOption(classData, selectedMetric)" autoresize />
      </div>
    </div>
    <div v-else-if="activeTab === 'class'" class="data-display">
      <h2>班级学情</h2>

      <!-- 班级总体统计卡片 -->
      <el-row :gutter="24" style="margin-bottom: 30px;">
        <!-- 布置任务 -->
        <el-col :span="6">
          <el-card class="stat-card custom-card">
            <div class="card-header">
              <span>布置任务</span>
            </div>
            <div class="card-content">
              <div class="stat-value">{{ classStats?.assignedTasks || 0 }}</div>
              <div class="stat-unit">次</div>
              <div class="chart-container">
                <v-chart class="chart" :option="getLineChartOption(classStats?.taskTrend || [])" autoresize />
              </div>
            </div>
          </el-card>
        </el-col>

        <!-- 完成率 -->
        <el-col :span="6">
          <el-card class="stat-card custom-card">
            <div class="card-header">
              <span>完成率</span>
            </div>
            <div class="card-content">
              <div class="stat-value">{{ (classStats?.completionRate || 0).toFixed(1) }}%</div>
              <div class="chart-container">
                <v-chart class="chart" :option="getLineChartOption(classStats?.completionTrend || [])" autoresize />
              </div>
            </div>
          </el-card>
        </el-col>

        <!-- 阅卷率 -->
        <el-col :span="6">
          <el-card class="stat-card custom-card">
            <div class="card-header">
              <span>阅卷率</span>
            </div>
            <div class="card-content">
              <div class="stat-value">{{ (classStats?.gradingRate || 0).toFixed(1) }}%</div>
              <div class="chart-container">
                <v-chart class="chart" :option="getLineChartOption(classStats?.gradingTrend || [])" autoresize />
              </div>
            </div>
          </el-card>
        </el-col>

        <!-- 得分率 -->
        <el-col :span="6">
          <el-card class="stat-card custom-card">
            <div class="card-header">
              <span>得分率</span>
            </div>
            <div class="card-content">
              <div class="stat-value">{{ (classStats?.scoreRate || 0).toFixed(1) }}%</div>
              <div class="chart-container">
                <v-chart class="chart" :option="getLineChartOption(classStats?.scoreTrend || [])" autoresize />
              </div>
            </div>
          </el-card>
        </el-col>
        <!-- 新增：任务题量 -->
        <el-col :span="6">
          <el-card class="stat-card custom-card">
            <div class="card-header">
              <span>任务题量</span>
            </div>
            <div class="card-content">
              <div class="stat-value">{{ classStats?.totalQuestions || 0 }}</div>
              <div class="stat-unit">道</div>
              <div class="chart-container">
                <v-chart class="chart" :option="getLineChartOption(classStats?.questionTrend || [])" autoresize />
              </div>
            </div>
          </el-card>
        </el-col>

        <!-- 新增：自学 -->
        <el-col :span="6">
          <el-card class="stat-card custom-card">
            <div class="card-header">
              <span>自学</span>
            </div>
            <div class="card-content">
              <div class="stat-value">{{ classStats?.selfStudyCount || 0 }}</div>
              <div class="stat-unit">次</div>
              <div class="chart-container">
                <v-chart class="chart" :option="getLineChartOption(classStats?.selfStudyTrend || [])" autoresize />
              </div>
            </div>
          </el-card>
        </el-col>

        <!-- 新增：视频观看 -->
        <el-col :span="6">
          <el-card class="stat-card custom-card">
            <div class="card-header">
              <span>视频观看</span>
            </div>
            <div class="card-content">
              <div class="stat-value">{{ classStats?.videoWatchCount || 0 }}</div>
              <div class="stat-unit">次</div>
              <div class="chart-container">
                <v-chart class="chart" :option="getLineChartOption(classStats?.videoWatchTrend || [])" autoresize />
              </div>
            </div>
          </el-card>
        </el-col>

        <!-- 新增：观看时长 -->
        <el-col :span="6">
          <el-card class="stat-card custom-card">
            <div class="card-header">
              <span>观看时长</span>
            </div>
            <div class="card-content">
              <div class="stat-value">{{ formatDuration(classStats?.totalWatchTime || 0) }}</div>
              <div class="chart-container">
                <v-chart class="chart" :option="getLineChartOption(classStats?.watchTimeTrend || [])" autoresize />
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 班级详细数据表格 -->
      <el-card class="section-card custom-card" shadow="never">
        <template #header>
          <div class="section-header">
            <h2>班级详细数据</h2>
          </div>
        </template>
        <el-row :gutter="24">
          <!-- 表格 -->
          <el-col :span="16">
            <el-table
              :data="classData"
              border
              style="width: 100%"
              :default-sort="{ prop: 'tasks', order: 'descending' }"
            >
              <el-table-column prop="className" label="班级名称" width="180"></el-table-column>
              <el-table-column prop="tasks" label="任务数" width="100"></el-table-column>
              <el-table-column prop="completionRate" label="完成率" width="120">
                <template #default="{ row }">
                  {{ row.completionRate.toFixed(1) }}%
                </template>
              </el-table-column>
              <el-table-column prop="gradingRate" label="阅卷率" width="120">
                <template #default="{ row }">
                  {{ row.gradingRate.toFixed(1) }}%
                </template>
              </el-table-column>
              <el-table-column prop="scoreRate" label="得分率" width="120">
                <template #default="{ row }">
                  {{ row.scoreRate.toFixed(1) }}%
                </template>
              </el-table-column>
            </el-table>
          </el-col>

          <!-- 饼图 -->
          <el-col :span="8">
            <el-card class="chart-card custom-card" shadow="never">
              <div class="chart-wrapper" style="height: 400px;">
                <v-chart class="chart" :option="getClassPieChartOption(classData)" autoresize />
              </div>
            </el-card>
          </el-col>
        </el-row>
      </el-card>
    </div>
    <div v-else-if="activeTab === 'class-subject'" class="data-display">
      <h2>班内学科学情</h2>

      <!-- 学科分析模块 -->
      <div class="subject-analysis" style="margin-top: 30px;">
        <el-row :gutter="24">
          <!-- 表格 -->
          <el-col :span="16">
            <el-table
              :data="classSubjectData"
              border
              style="width: 100%"
              :default-sort="{ prop: 'tasks', order: 'descending' }"
            >
              <el-table-column prop="subject" label="学科" width="120">
                <template #default="{ row }">
                  <a href="#" @click.prevent="handleSubjectClick(row.subject)" class="subject-link">{{ row.subject }}</a>
                </template>
              </el-table-column>
              <el-table-column prop="tasks" label="任务数" sortable width="100">
                <template #default="{ row }">
                  {{ row.tasks }}
                </template>
              </el-table-column>
              <el-table-column prop="completionRate" label="完成率" sortable width="120">
                <template #default="{ row }">
                  {{ row.completionRate.toFixed(1) }}%
                </template>
              </el-table-column>
              <el-table-column prop="gradingRate" label="阅卷率" sortable width="120">
                <template #default="{ row }">
                  {{ row.gradingRate.toFixed(1) }}%
                </template>
              </el-table-column>
              <el-table-column prop="scoreRate" label="得分率" sortable width="120">
                <template #default="{ row }">
                  {{ row.scoreRate.toFixed(1) }}%
                </template>
              </el-table-column>
              <el-table-column prop="videoTime" label="视频" width="120">
                <template #default="{ row }">
                  {{ formatDuration(row.videoTime) }}
                </template>
              </el-table-column>
            </el-table>
          </el-col>

          <!-- 饼图 -->
          <el-col :span="8">
            <div class="chart-wrapper" style="height: 400px;">
              <v-chart class="chart" :option="getPieChartOption(classSubjectData)" autoresize />
            </div>
          </el-col>
        </el-row>
      </div>

      <!-- 柱状图对比不同学科的得分率 -->
      <div class="comparison-chart" style="margin-top: 30px; height: 400px;">
        <v-chart class="chart" :option="getSubjectScoreBarChart(classSubjectData)" autoresize />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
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

// 模拟班级总体数据
const classStats = ref({
  assignedTasks: 7,
  avgDailyTasks: 1,
  taskTrend: [1, 1, 1, 1, 1, 1, 1],
  completionRate: 6.7,
  completionTrend: [6, 7, 6, 7, 6, 7, 6],
  gradingRate: 0,
  gradingTrend: [0, 0, 0, 0, 0, 0, 0],
  scoreRate: 39.3,
  scoreTrend: [39, 40, 39, 40, 39, 40, 39],

  // 新增：任务题量
  totalQuestions: 28,
  avgDailyQuestions: 6,
  questionTrend: [28, 1, 2, 1, 1], // 示例趋势

  // 新增：自学
  selfStudyCount: 0,
  avgDailySelfStudy: 0,
  selfStudyTrend: [0, 0, 0, 0, 0],

  // 新增：视频观看
  videoWatchCount: 0,
  avgDailyVideoWatch: 0,
  videoWatchTrend: [0, 0, 0, 0, 0],

  // 新增：观看时长
  totalWatchTime: 0,
  avgDailyWatchTime: 0,
  watchTimeTrend: [0, 0, 0, 0, 0]
})

// 响应式数据
const currentParams = ref({
  timeRange: {
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    end: new Date(),
  },
})

// 模拟班内学科数据（以某个班级为例）
const classSubjectData = ref([
  { subject: '高中语文', tasks: 1, completionRate: 0, gradingRate: 0, scoreRate: 0, videoTime: 12 * 60 + 29 },
  { subject: '高中数学', tasks: 63, completionRate: 26.9, gradingRate: 33.3, scoreRate: 25.4, videoTime: 44 * 60 + 20 },
  { subject: '高中英语', tasks: 6, completionRate: 16.7, gradingRate: 16.7, scoreRate: 8.7, videoTime: 0 * 60 + 12 },
  { subject: '高中化学', tasks: 4, completionRate: 100, gradingRate: 66.7, scoreRate: 1.4, videoTime: 12 * 60 + 23 },
  { subject: '高中物理', tasks: 3, completionRate: 85, gradingRate: 80, scoreRate: 72.5, videoTime: 20 * 60 + 15 },
  { subject: '高中生物', tasks: 5, completionRate: 75, gradingRate: 70, scoreRate: 68.3, videoTime: 22 * 60 + 10 },
  { subject: '高中历史', tasks: 1, completionRate: 100, gradingRate: 100, scoreRate: 66.2, videoTime: 0 * 60 + 2 },
  { subject: '高中地理', tasks: 2, completionRate: 100, gradingRate: 100, scoreRate: 63.5, videoTime: 0 * 60 + 2 },
  { subject: '高中政治', tasks: 1, completionRate: 100, gradingRate: 100, scoreRate: 64.2, videoTime: 0 * 60 + 2 }
])

// 计算属性
const totalClassTasks = computed(() => classSubjectData.value.reduce((sum, item) => sum + item.tasks, 0))
const activeTab = ref('grade')

// 模拟年级学情数据
const gradeStats = ref({
  assignedTasks: 78,
  avgDailyTasks: 6,
  taskTrend: [10, 2, 5, 1, 3, 8, 2, 4, 1, 6, 3, 2, 5, 1, 4, 7, 2, 3, 1, 5, 4, 2, 6, 3, 1, 4, 2, 5, 3, 1],
  completionRate: 32.1,
  completionTrend: [30, 28, 29, 27, 26, 25, 24, 23, 22, 21, 20, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1],
  gradingRate: 41.4,
  gradingTrend: [40, 42, 41, 40, 39, 38, 37, 36, 35, 34, 33, 32, 31, 30, 29, 28, 27, 26, 25, 24, 23, 22, 21, 20, 19, 18, 17, 16, 15, 14],
  scoreRate: 24.6,
  scoreTrend: [25, 24, 23, 22, 21, 20, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 2, 3, 4, 5, 6],
  totalQuestions: 820,
  avgDailyQuestions: 59,
  questionTrend: [100, 120, 80, 60, 90, 110, 70, 80, 60, 100, 90, 70, 80, 60, 90, 110, 70, 80, 60, 100, 90, 70, 80, 60, 90, 110, 70, 80, 60, 100],
  selfStudyCount: 13,
  avgDailySelfStudy: 2,
  selfStudyTrend: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
  videoWatchCount: 31,
  avgDailyVideoWatch: 4,
  videoWatchTrend: [4, 5, 3, 4, 5, 4, 3, 4, 5, 4, 3, 4, 5, 4, 3, 4, 5, 4, 3, 4, 5, 4, 3, 4, 5, 4, 3, 4, 5, 4],
  totalWatchTime: 5436,
  avgDailyWatchTime: 1812,
  watchTimeTrend: [1800, 1900, 1700, 1800, 1900, 1800, 1700, 1800, 1900, 1800, 1700, 1800, 1900, 1800, 1700, 1800, 1900, 1800, 1700, 1800, 1900, 1800, 1700, 1800, 1900, 1800, 1700, 1800, 1900, 1800]
})

// 学科数据模拟
const subjectData = ref([
  { subject: '高中语文', tasks: 1, completionRate: 0, gradingRate: 0, scoreRate: 0, videoTime: 12 * 60 + 29 },
  { subject: '高中数学', tasks: 63, completionRate: 26.9, gradingRate: 33.3, scoreRate: 25.4, videoTime: 44 * 60 + 20 },
  { subject: '高中英语', tasks: 6, completionRate: 16.7, gradingRate: 16.7, scoreRate: 8.7, videoTime: 0 * 60 + 12 },
  { subject: '高中化学', tasks: 4, completionRate: 100, gradingRate: 66.7, scoreRate: 1.4, videoTime: 12 * 60 + 23 },
  { subject: '高中物理', tasks: 3, completionRate: 80, gradingRate: 75, scoreRate: 65.2, videoTime: 15 * 60 + 30 },
  { subject: '高中生物', tasks: 5, completionRate: 70, gradingRate: 60, scoreRate: 58.7, videoTime: 18 * 60 + 45 },
  { subject: '高中历史', tasks: 1, completionRate: 100, gradingRate: 100, scoreRate: 66.2, videoTime: 0 * 60 + 2 },
  { subject: '高中地理', tasks: 2, completionRate: 100, gradingRate: 100, scoreRate: 63.5, videoTime: 0 * 60 + 2 },
  { subject: '高中政治', tasks: 1, completionRate: 100, gradingRate: 100, scoreRate: 64.2, videoTime: 0 * 60 + 2 }
])

// 模拟班级数据
const classData = ref([
  { className: 'dm演示', tasks: 7, completionRate: 6.7, gradingRate: 0.0, scoreRate: 39.3 },
  { className: '体验班', tasks: 1, completionRate: 0.0, gradingRate: 0.0, scoreRate: 0.0 },
  { className: '全能王知识竞赛班', tasks: 1, completionRate: 0.0, gradingRate: 0.0, scoreRate: 0.0 },
  { className: '录入1班', tasks: 1, completionRate: 0.0, gradingRate: 0.0, scoreRate: 0.0 },
  { className: '正使用班级1（勿删）', tasks: 1, completionRate: 0.0, gradingRate: 0.0, scoreRate: 0.0 },
  { className: '每日一题', tasks: 19, completionRate: 80.0, gradingRate: 64.3, scoreRate: 51.7 },
  { className: '测试05', tasks: 1, completionRate: 0.0, gradingRate: 0.0, scoreRate: 0.0 },
  { className: '测试123班', tasks: 1, completionRate: 0.0, gradingRate: 0.0, scoreRate: 0.0 },
  { className: '测试班级1胡', tasks: 1, completionRate: 0.0, gradingRate: 0.0, scoreRate: 0.0 },
  { className: '测试班级0425', tasks: 1, completionRate: 0.0, gradingRate: 0.0, scoreRate: 0.0 },
  { className: '测试笔1班', tasks: 1, completionRate: 0.0, gradingRate: 0.0, scoreRate: 0.0 },
  { className: '考试', tasks: 2, completionRate: 0.0, gradingRate: 0.0, scoreRate: 0.0 },
]);

// 计算属性
const totalTasks = computed(() => subjectData.value.reduce((sum, item) => sum + item.tasks, 0))
const maxTasks = computed(() => {
  return classData.value.reduce((max, item) => (item.tasks > max ? item.tasks : max), 0);
});

// 方法
async function handleRefresh() {
  await refreshData()
  ElMessage.success('数据刷新成功')
}

function handleTabChange(tab: string) {
  console.log('切换到标签:', tab)
}

function handleSubjectClick(subject: string) {
  ElMessage.info(`点击了学科：${subject}`)
}

function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60

  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

// 获取环形图路径
function getArcPath(item: any) {
  const angle = (item.tasks / totalTasks.value) * 360
  const startAngle = (item.tasks / totalTasks.value) * 360
  const endAngle = startAngle + angle

  const radius = 120
  const centerX = 150
  const centerY = 150

  const startX = centerX + radius * Math.cos((startAngle - 90) * Math.PI / 180)
  const startY = centerY + radius * Math.sin((startAngle - 90) * Math.PI / 180)
  const endX = centerX + radius * Math.cos((endAngle - 90) * Math.PI / 180)
  const endY = centerY + radius * Math.sin((endAngle - 90) * Math.PI / 180)

  const largeArcFlag = angle > 180 ? 1 : 0

  return `M ${startX} ${startY} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${endX} ${endY} Z`
}

function getFillColor(index: number) {
  const colors = ['#409EFF', '#F56C6C', '#67C23A', '#E6A23C', '#909399', '#409EFF', '#E6A23C']
  return colors[index % colors.length]
}

function getPercentage(item: any) {
  return ((item.tasks / totalTasks.value) * 100).toFixed(1)
}

function getLabelTransform(item: any) {
  const angle = (item.tasks / totalTasks.value) * 360
  const midAngle = (angle / 2) + (item.tasks / totalTasks.value) * 360
  const x = 150 + 140 * Math.cos((midAngle - 90) * Math.PI / 180)
  const y = 150 + 140 * Math.sin((midAngle - 90) * Math.PI / 180)
  return `translate(${x}, ${y})`
}

// 给不同班级柱状图设置不同颜色
function getBarColor(index: number) {
  const colors = ['#409EFF', '#F56C6C', '#67C23A', '#E6A23C', '#909399', '#409EFF', '#E6A23C', '#67C23A', '#F56C6C', '#409EFF'];
  return colors[index % colors.length];
}

// 状态：当前选中的指标
const selectedMetric = ref('任务量')

// Tooltip 状态
const tooltipVisible = ref(false)
const tooltipX = ref(0)
const tooltipY = ref(0)
const tooltipClassName = ref('')
const tooltipLabel = ref('')
const tooltipValue = ref('')

// 获取柱状图高度（百分比）
function getBarHeight(item: any, metric: string): number {
  let value = 0
  switch (metric) {
    case '任务量':
      value = item.tasks
      break
    case '完成率':
      value = item.completionRate
      break
    case '阅卷率':
      value = item.gradingRate
      break
    case '得分率':
      value = item.scoreRate
      break
  }
  return Math.min(value, 100)
}

// 获取柱状图显示值（带单位）
function getBarValue(item: any, metric: string): string {
  let value = 0
  switch (metric) {
    case '任务量':
      value = item.tasks
      break
    case '完成率':
      value = item.completionRate.toFixed(1)
      break
    case '阅卷率':
      value = item.gradingRate.toFixed(1)
      break
    case '得分率':
      value = item.scoreRate.toFixed(1)
      break
  }
  return `${value}%`
}

// 显示 Tooltip
function showTooltip(item: any, index: number) {
  const rect = document.querySelector('.bars-container')?.getBoundingClientRect()
  const bar = document.querySelectorAll('.bar')[index]
  const barRect = bar.getBoundingClientRect()

  tooltipVisible.value = true
  tooltipX.value = barRect.left + barRect.width / 2 - 60
  tooltipY.value = barRect.top - 40

  tooltipClassName.value = item.className
  tooltipLabel.value = selectedMetric.value
  tooltipValue.value = getBarValue(item, selectedMetric.value)
}

function hideTooltip() {
  tooltipVisible.value = false
}

// 生成平滑路径
function generateSmoothPath(data: number[]): string {
  if (!data || data.length === 0) return '';

  const points = data.map((value, index) => {
    const x = (index / (data.length - 1)) * 100;
    const y = 100 - (value * 10);
    return { x, y };
  });

  if (points.length < 2) return '';

  let path = `M ${points[0].x} ${points[0].y}`;

  for (let i = 1; i < points.length; i++) {
    const current = points[i];
    const prev = points[i - 1];

    // 使用二次贝塞尔曲线创建平滑效果
    const controlX = (prev.x + current.x) / 2;
    const controlY = (prev.y + current.y) / 2;

    path += ` Q ${controlX} ${controlY} ${current.x} ${current.y}`;
  }

  return path;
}

// ECharts 图表配置
function getLineChartOption(data: number[]) {
  return {
    grid: {
      left: '5%',
      right: '5%',
      top: '5%',
      bottom: '5%'
    },
    xAxis: {
      type: 'category',
      show: false,
      boundaryGap: false
    },
    yAxis: {
      type: 'value',
      show: false
    },
    series: [{
      data: data,
      type: 'line',
      smooth: true,
      showSymbol: false,
      lineStyle: {
        color: '#409EFF',
        width: 2
      },
      areaStyle: {
        color: 'rgba(64, 158, 255, 0.3)'
      }
    }]
  }
}

function getPieChartOption(data: any[]) {
  const total = data.reduce((sum, item) => sum + item.tasks, 0);
  const chartData = data.map((item, index) => ({
    value: item.tasks,
    name: item.subject,
    itemStyle: {
      color: getFillColor(index)
    }
  }));

  return {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '学科任务分布',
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
        data: chartData
      }
    ]
  }
}

function getBarChartOption(data: any[]) {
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
      bottom: '15%', // 增加底部边距以容纳标签
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: data.map(item => item.className),
      axisLabel: {
        rotate: 45, // 旋转45度
        interval: 0, // 显示所有标签
        margin: 35, // 进一步增加标签与轴线的距离
        align: 'center', // 标签对齐方式
        verticalAlign: 'middle',
        fontSize: 12,
        formatter: function(value: string) {
          // 处理长标签，每4个字符换一行
          if (value.length > 4) {
            return value.substring(0, 4) + '\n' + value.substring(4);
          }
          return value;
        }
      }
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '任务数',
        type: 'bar',
        barWidth: '60%',
        data: data.map((item, index) => ({
          value: item.tasks === 0 ? 3 : item.tasks,
          itemStyle: {
            color: getBarColor(index)
          }
        }))
      }
    ]
  }
}

function getSubjectBarChartOption(data: any[], metric: string) {
  const seriesData = data.map(item => {
    let value = 0;
    switch (metric) {
      case '任务量': value = item.tasks; break;
      case '完成率': value = item.completionRate; break;
      case '阅卷率': value = item.gradingRate; break;
      case '得分率': value = item.scoreRate; break;
      default: value = 0;
    }
    // 如果值为0，设置一个假设的较小值以使柱状图更丰富
    return value === 0 ? 5 : value;
  });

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
      bottom: '15%', // 增加底部边距以容纳标签
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: data.map(item => item.className),
      axisLabel: {
        rotate: 45, // 旋转45度
        interval: 0, // 显示所有标签
        margin: 35, // 进一步增加标签与轴线的距离
        align: 'center', // 标签对齐方式
        verticalAlign: 'middle',
        fontSize: 12,
        formatter: function(value: string) {
          // 处理长标签，每4个字符换一行
          if (value.length > 4) {
            return value.substring(0, 4) + '\n' + value.substring(4);
          }
          return value;
        }
      }
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: metric,
        type: 'bar',
        barWidth: '60%',
        data: seriesData.map((value, index) => ({
          value: value,
          itemStyle: {
            color: getBarColor(index)
          }
        }))
      }
    ]
  }
}

function getSubjectScoreBarChart(data: any[]) {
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
      bottom: '15%', // 增加底部边距以容纳标签
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: data.map(item => item.subject),
      axisLabel: {
        rotate: 45, // 旋转45度
        interval: 0, // 显示所有标签
        margin: 35, // 进一步增加标签与轴线的距离
        align: 'center', // 标签对齐方式
        verticalAlign: 'middle',
        fontSize: 12,
        formatter: function(value: string) {
          // 处理长标签，每4个字符换一行
          if (value.length > 4) {
            return value.substring(0, 4) + '\n' + value.substring(4);
          }
          return value;
        }
      }
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '得分率',
        type: 'bar',
        barWidth: '60%',
        data: data.map((item, index) => ({
          value: item.scoreRate === 0 ? 4 : item.scoreRate,
          itemStyle: {
            color: getBarColor(index)
          }
        }))
      }
    ]
  }
}

function getClassPieChartOption(data: any[]) {
  const total = data.reduce((sum, item) => sum + item.tasks, 0);
  const chartData = data.map((item, index) => ({
    value: item.tasks,
    name: item.className,
    itemStyle: {
      color: getBarColor(index)
    }
  }));

  return {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      type: 'scroll',
      maxLines: 10
    },
    series: [
      {
        name: '班级任务分布',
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
        data: chartData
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
  margin-bottom: 20px;
  font-weight: 500;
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

.comparison-controls {
  margin-bottom: 24px;
  padding: 20px;
  background: white;
  border-radius: 6px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.comparison-chart {
  position: relative;
  background: white;
  border-radius: 6px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  padding: 24px;
  min-height: 400px;
}

.chart-axis {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
  padding: 0 20px;
  position: relative;
}

.chart-axis::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  height: 1px;
  background-color: #e2e8f0;
  z-index: 1;
}

.axis-label {
  position: relative;
  z-index: 2;
  background: white;
  padding: 0 8px;
  color: #718096;
  font-size: 12px;
}

.bars-container {
  display: flex;
  justify-content: space-around;
  align-items: flex-end;
  height: 300px;
  padding: 0 20px;
  position: relative;
}

.bar-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 80px;
  margin: 0 10px;
}

.bar-label {
  margin-bottom: 12px;
  text-align: center;
  font-size: 14px;
  color: #4a5568;
  word-break: break-all;
  line-height: 1.4;
}

.bar-container {
  position: relative;
  height: 100%;
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: flex-end;
}

.bar {
  width: 60%;
  min-width: 20px;
  border-radius: 4px 4px 0 0;
  transition: all 0.3s ease;
  position: relative;
  background: #4299e1;
}

.bar:hover {
  opacity: 0.9;
  transform: scale(1.05);
  z-index: 10;
}

.bar-value {
  position: absolute;
  top: -25px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 12px;
  color: #4a5568;
  font-weight: 500;
  white-space: nowrap;
}

.tooltip {
  position: fixed;
  background: #4299e1;
  color: white;
  padding: 12px 16px;
  border-radius: 4px;
  font-size: 14px;
  z-index: 1000;
  pointer-events: none;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.tooltip::after {
  content: '';
  position: absolute;
  bottom: -6px;
  left: 50%;
  transform: translateX(-50%);
  border-width: 6px 6px 0;
  border-style: solid;
  border-color: #4299e1 transparent transparent;
}

.placeholder {
  text-align: center;
  padding: 40px;
  color: #a0aec0;
}

/* 学科分析模块 */
.section-card {
  border-radius: 6px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  margin-bottom: 24px;
}

.section-header h2 {
  margin: 0;
  color: #2d3748;
  font-size: 20px;
  font-weight: 600;
}

.subject-link {
  color: #4299e1;
  text-decoration: none;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s ease;
}

.subject-link:hover {
  color: #3182ce;
  text-decoration: underline;
}

/* 环形图样式 */
.chart-card {
  border-radius: 6px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  height: 100%;
}

.ring-chart {
  width: 300px;
  height: 300px;
  margin: 0 auto;
  position: relative;
}

.ring-center {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  color: #2d3748;
  font-size: 16px;
  background: white;
  padding: 20px;
  border-radius: 50%;
  width: 120px;
  height: 120px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.ring-center-text {
  font-size: 14px;
  font-weight: 600;
  color: #718096;
}

.ring-center-number {
  font-size: 24px;
  font-weight: 700;
  margin-top: 4px;
  color: #4299e1;
}

.ring-segment {
  fill-opacity: 0.9;
  transition: all 0.3s ease;
  cursor: pointer;
  stroke: white;
  stroke-width: 1;
}

.ring-segment:hover {
  fill-opacity: 1;
}

.ring-label {
  font-size: 11px;
  fill: #2d3748;
  font-weight: 500;
  text-shadow: none;
}

/* 班级对比分析模块样式 */
.comparison-chart {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.comparison-bar {
  display: flex;
  flex-direction: column;
  margin-bottom: 12px;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 4px;
  transition: all 0.3s ease;
}

.comparison-bar:hover {
  background: #edf2f7;
}

.bar-label {
  font-size: 14px;
  color: #2d3748;
  margin-bottom: 8px;
  font-weight: 500;
}

.bar-container {
  position: relative;
  height: 24px;
  background-color: #e2e8f0;
  border-radius: 4px;
  overflow: hidden;
}

.bar {
  height: 100%;
  transition: width 0.6s ease;
  border-radius: 4px;
  background: #4299e1;
}

.bar-value {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 12px;
  color: #2d3748;
  font-weight: 500;
  text-shadow: none;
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

  .ring-chart {
    width: 250px;
    height: 250px;
  }

  .ring-center {
    width: 100px;
    height: 100px;
    padding: 16px;
  }

  .ring-center-number {
    font-size: 20px;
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

  .chart-container {
    height: 60px;
  }

  .data-display h2 {
    font-size: 18px;
    margin-bottom: 16px;
  }

  .comparison-chart {
    padding: 16px;
    min-height: 300px;
  }

  .bars-container {
    height: 250px;
  }

  .bar-group {
    width: 60px;
    margin: 0 6px;
  }

  .ring-chart {
    width: 200px;
    height: 200px;
  }

  .ring-center {
    width: 80px;
    height: 80px;
    padding: 12px;
  }

  .ring-center-number {
    font-size: 18px;
  }

  .comparison-bar {
    padding: 8px;
  }

  .bar-container {
    height: 20px;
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

  .chart-container {
    height: 50px;
  }

  .bars-container {
    height: 200px;
  }

  .bar-group {
    width: 40px;
    margin: 0 4px;
  }

  .bar-label {
    font-size: 12px;
  }

  .ring-chart {
    width: 180px;
    height: 180px;
  }

  .ring-center {
    width: 70px;
    height: 70px;
    padding: 10px;
  }

  .ring-center-number {
    font-size: 16px;
  }

  .comparison-chart {
    padding: 12px;
    min-height: 250px;
  }
}
</style>
