<template>
  <el-card class="filter-card">
    <template #header>
      <div class="filter-header">
        <span>筛选条件</span>
        <el-button link @click="resetFilters" size="small">
          重置
        </el-button>
      </div>
    </template>

    <el-form :model="localFilter" label-width="80px" size="small">
      <el-row :gutter="16">
        <el-col :span="12" :md="8">
          <el-form-item label="建议类型">
            <el-select 
              v-model="localFilter.type" 
              placeholder="选择类型"
              clearable
              @change="handleFilterChange"
            >
              <el-option
                v-for="option in suggestionTypeOptions"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
          </el-form-item>
        </el-col>

        <el-col :span="12" :md="8">
          <el-form-item label="优先级">
            <el-select 
              v-model="localFilter.priority" 
              placeholder="选择优先级"
              clearable
              @change="handleFilterChange"
            >
              <el-option
                v-for="option in priorityOptions"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              >
                <span :style="{ color: option.color }">{{ option.label }}</span>
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>

        <el-col :span="12" :md="8">
          <el-form-item label="目标受众">
            <el-select 
              v-model="localFilter.targetAudience" 
              placeholder="选择受众"
              clearable
              @change="handleFilterChange"
            >
              <el-option
                v-for="option in targetAudienceOptions"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
          </el-form-item>
        </el-col>

        <el-col :span="24" :md="12">
          <el-form-item label="标签">
            <el-select 
              v-model="localFilter.tags" 
              placeholder="选择标签"
              multiple
              clearable
              collapse-tags
              collapse-tags-tooltip
              @change="handleFilterChange"
            >
              <el-option
                v-for="tag in (availableTags || [])"
                :key="tag"
                :label="tag"
                :value="tag"
              />
            </el-select>
          </el-form-item>
        </el-col>

        <el-col :span="24" :md="12">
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

        <el-col :span="24">
          <el-form-item label="关键词">
            <el-input
              v-model="localFilter.searchKeyword"
              placeholder="搜索标题或内容"
              clearable
              @input="handleSearchInput"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </el-form-item>
        </el-col>
      </el-row>

      <div class="filter-actions">
        <el-button type="primary" @click="applyFilters" size="small">
          应用筛选
        </el-button>
        <el-button @click="resetFilters" size="small">
          重置
        </el-button>
      </div>
    </el-form>
  </el-card>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { Search } from '@element-plus/icons-vue'
import type { SuggestionFilter } from '@/types/suggestion'
import { useSuggestion } from '@/composables/useSuggestion'
import { debounce } from '@/utils/common'

interface Props {
  modelValue: SuggestionFilter
}

interface Emits {
  (e: 'update:modelValue', value: SuggestionFilter): void
  (e: 'filter-change', value: SuggestionFilter): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const { 
  suggestionTypeOptions, 
  priorityOptions, 
  targetAudienceOptions,
  availableTags,
  fetchTags
} = useSuggestion()

// 本地筛选条件
const localFilter = ref<SuggestionFilter>({ ...props.modelValue })

// 日期范围
const dateRange = ref<[string, string] | null>(
  props.modelValue.dateRange 
    ? [props.modelValue.dateRange.startDate, props.modelValue.dateRange.endDate]
    : null
)

// 监听外部变化
watch(
  () => props.modelValue,
  (newValue) => {
    localFilter.value = { ...newValue }
    dateRange.value = newValue.dateRange 
      ? [newValue.dateRange.startDate, newValue.dateRange.endDate]
      : null
  },
  { deep: true }
)

// 防抖搜索
const debouncedSearch = debounce((keyword: string) => {
  localFilter.value.searchKeyword = keyword
  handleFilterChange()
}, 300)

// 处理搜索输入
const handleSearchInput = (value: string) => {
  debouncedSearch(value)
}

// 处理日期范围变化
const handleDateRangeChange = (value: [string, string] | null) => {
  if (value) {
    localFilter.value.dateRange = {
      startDate: value[0],
      endDate: value[1],
    }
  } else {
    localFilter.value.dateRange = undefined
  }
  handleFilterChange()
}

// 处理筛选条件变化
const handleFilterChange = () => {
  const newFilter = { ...localFilter.value }
  emit('update:modelValue', newFilter)
  emit('filter-change', newFilter)
}

// 应用筛选
const applyFilters = () => {
  handleFilterChange()
}

// 重置筛选条件
const resetFilters = () => {
  localFilter.value = {
    type: undefined,
    priority: undefined,
    targetAudience: undefined,
    tags: [],
    dateRange: undefined,
    searchKeyword: '',
  }
  dateRange.value = null
  handleFilterChange()
}

// 初始化时获取标签
fetchTags()
</script>

<style scoped>
.filter-card {
  margin-bottom: 16px;
}

.filter-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.filter-actions {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
}

:deep(.el-form-item) {
  margin-bottom: 16px;
}

:deep(.el-form-item__label) {
  font-weight: 500;
}

@media (max-width: 768px) {
  .filter-actions {
    flex-direction: column;
  }
  
  .filter-actions .el-button {
    width: 100%;
  }
}
</style>