<template>
  <div class="analytics-filter">
    <el-card class="filter-card">
      <template #header>
        <div class="card-header">
          <span>筛选条件</span>
          <el-button type="primary" size="small" @click="handleApplyFilter">
            应用筛选
          </el-button>
        </div>
      </template>

      <el-form :model="filterForm" label-width="80px" size="small">
        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="时间范围">
              <el-date-picker
                v-model="dateRange"
                type="daterange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
                @change="handleDateRangeChange"
              />
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item label="班级">
              <el-select
                v-model="filterForm.classId"
                placeholder="请选择班级"
                clearable
                filterable
              >
                <el-option
                  v-for="cls in classList"
                  :key="cls.id"
                  :label="`${cls.name} (${cls.studentCount}人)`"
                  :value="cls.id"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item label="作业类型">
              <el-select
                v-model="filterForm.assignmentType"
                placeholder="请选择作业类型"
                clearable
              >
                <el-option
                  v-for="type in assignmentTypes"
                  :key="type.id"
                  :label="`${type.name} (${type.count}份)`"
                  :value="type.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="分析维度">
              <el-checkbox-group v-model="filterForm.dimensions">
                        <el-checkbox value="knowledgePoints">知识点分析</el-checkbox>
        <el-checkbox value="errorAnalysis">错题分析</el-checkbox>
        <el-checkbox value="trends">趋势分析</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item label="对比分析">
              <el-switch
                v-model="filterForm.enableComparison"
                active-text="启用"
                inactive-text="关闭"
              />
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item label="快速筛选">
              <el-button-group>
                <el-button
                  size="small"
                  :type="quickFilter === 'week' ? 'primary' : 'default'"
                  @click="handleQuickFilter('week')"
                >
                  近一周
                </el-button>
                <el-button
                  size="small"
                  :type="quickFilter === 'month' ? 'primary' : 'default'"
                  @click="handleQuickFilter('month')"
                >
                  近一月
                </el-button>
                <el-button
                  size="small"
                  :type="quickFilter === 'semester' ? 'primary' : 'default'"
                  @click="handleQuickFilter('semester')"
                >
                  本学期
                </el-button>
              </el-button-group>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { analyticsAPI } from '@/api/analytics'
import type { AnalyticsParams, TimeRange } from '@/types'

interface FilterForm {
  classId: string
  assignmentType: string
  dimensions: string[]
  enableComparison: boolean
}

interface Emits {
  (e: 'filter-change', params: AnalyticsParams): void
}

const emit = defineEmits<Emits>()

// 响应式数据
const filterForm = reactive<FilterForm>({
  classId: '',
  assignmentType: '',
  dimensions: ['knowledgePoints', 'errorAnalysis', 'trends'],
  enableComparison: false,
})

const dateRange = ref<[string, string]>([
  new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  new Date().toISOString().split('T')[0],
])

const quickFilter = ref<string>('')
const classList = ref<Array<{ id: string; name: string; studentCount: number }>>([])
const assignmentTypes = ref<Array<{ id: string; name: string; count: number }>>([])

// 计算属性
const timeRange = computed<TimeRange>(() => ({
  start: new Date(dateRange.value[0]),
  end: new Date(dateRange.value[1]),
}))

// 方法
async function loadFilterOptions() {
  try {
    const [classes, types] = await Promise.all([
      analyticsAPI.getClassList(),
      analyticsAPI.getAssignmentTypes(),
    ])
    classList.value = classes
    assignmentTypes.value = types
  } catch (error) {
    console.error('加载筛选选项失败:', error)
    ElMessage.error('加载筛选选项失败')
  }
}

function handleDateRangeChange(value: [string, string] | null) {
  if (value) {
    dateRange.value = value
    quickFilter.value = ''
  }
}

function handleQuickFilter(type: string) {
  quickFilter.value = type
  const now = new Date()
  let startDate: Date

  switch (type) {
    case 'week':
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
      break
    case 'month':
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
      break
    case 'semester':
      // 假设学期从9月1日开始
      const currentYear = now.getFullYear()
      const semesterStart = now.getMonth() >= 8 ? 
        new Date(currentYear, 8, 1) : 
        new Date(currentYear - 1, 8, 1)
      startDate = semesterStart
      break
    default:
      return
  }

  dateRange.value = [
    startDate.toISOString().split('T')[0],
    now.toISOString().split('T')[0],
  ]
}

function handleApplyFilter() {
  const params: AnalyticsParams = {
    timeRange: timeRange.value,
    classId: filterForm.classId || undefined,
    assignmentType: filterForm.assignmentType || undefined,
    includeKnowledgePoints: filterForm.dimensions.includes('knowledgePoints'),
    includeErrorAnalysis: filterForm.dimensions.includes('errorAnalysis'),
    includeTrends: filterForm.dimensions.includes('trends'),
  }

  emit('filter-change', params)
}

// 生命周期
onMounted(() => {
  loadFilterOptions()
  // 初始化时应用默认筛选
  handleApplyFilter()
})
</script>

<style scoped>
.analytics-filter {
  margin-bottom: 20px;
}

.filter-card {
  border-radius: 8px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.el-form-item {
  margin-bottom: 16px;
}

.el-checkbox-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.el-button-group {
  width: 100%;
}

.el-button-group .el-button {
  flex: 1;
}
</style>