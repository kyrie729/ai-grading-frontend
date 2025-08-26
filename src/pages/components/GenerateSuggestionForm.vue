<template>
  <el-form 
    ref="formRef" 
    :model="form" 
    :rules="rules" 
    label-width="100px"
    @submit.prevent="handleSubmit"
  >
    <el-form-item label="分析类型" prop="analysisType">
      <el-radio-group v-model="form.analysisType">
        <el-radio label="individual">个人分析</el-radio>
        <el-radio label="class">班级分析</el-radio>
        <el-radio label="comparative">对比分析</el-radio>
      </el-radio-group>
    </el-form-item>

    <el-form-item 
      v-if="form.analysisType === 'individual'" 
      label="选择学生" 
      prop="studentIds"
    >
      <el-select
        v-model="form.studentIds"
        multiple
        placeholder="请选择学生"
        style="width: 100%"
        filterable
      >
        <el-option
          v-for="student in students"
          :key="student.id"
          :label="student.name"
          :value="student.id"
        />
      </el-select>
    </el-form-item>

    <el-form-item 
      v-if="form.analysisType !== 'individual'" 
      label="选择班级" 
      prop="classId"
    >
      <el-select
        v-model="form.classId"
        placeholder="请选择班级"
        style="width: 100%"
      >
        <el-option
          v-for="cls in classes"
          :key="cls.id"
          :label="cls.name"
          :value="cls.id"
        />
      </el-select>
    </el-form-item>

    <el-form-item label="学科领域" prop="subjectArea">
      <el-select
        v-model="form.subjectArea"
        placeholder="请选择学科"
        style="width: 100%"
        clearable
      >
        <el-option label="语文" value="chinese" />
        <el-option label="数学" value="math" />
        <el-option label="英语" value="english" />
        <el-option label="物理" value="physics" />
        <el-option label="化学" value="chemistry" />
        <el-option label="生物" value="biology" />
        <el-option label="历史" value="history" />
        <el-option label="地理" value="geography" />
        <el-option label="政治" value="politics" />
      </el-select>
    </el-form-item>

    <el-form-item label="时间范围" prop="timeRange">
      <el-date-picker
        v-model="dateRange"
        type="daterange"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        format="YYYY-MM-DD"
        value-format="YYYY-MM-DD"
        style="width: 100%"
      />
    </el-form-item>

    <el-form-item label="建议类型" prop="includeTypes">
      <el-checkbox-group v-model="form.includeTypes">
        <el-checkbox 
          v-for="option in suggestionTypeOptions"
          :key="option.value"
          :label="option.value"
        >
          {{ option.label }}
        </el-checkbox>
      </el-checkbox-group>
    </el-form-item>

    <el-form-item label="高级选项">
      <el-collapse>
        <el-collapse-item title="详细配置" name="advanced">
          <el-form-item label="优先级筛选">
            <el-checkbox-group v-model="form.priorityFilter">
              <el-checkbox 
                v-for="option in priorityOptions"
                :key="option.value"
                :label="option.value"
              >
                {{ option.label }}
              </el-checkbox>
            </el-checkbox-group>
          </el-form-item>
          
          <el-form-item label="目标受众">
            <el-checkbox-group v-model="form.targetAudienceFilter">
              <el-checkbox 
                v-for="option in targetAudienceOptions"
                :key="option.value"
                :label="option.value"
              >
                {{ option.label }}
              </el-checkbox>
            </el-checkbox-group>
          </el-form-item>
          
          <el-form-item label="生成数量">
            <el-input-number
              v-model="form.maxSuggestions"
              :min="1"
              :max="50"
              placeholder="最多生成建议数量"
            />
          </el-form-item>
        </el-collapse-item>
      </el-collapse>
    </el-form-item>

    <div class="form-actions">
      <el-button @click="$emit('cancel')">取消</el-button>
      <el-button 
        type="primary" 
        @click="handleSubmit"
        :loading="loading"
      >
        生成建议
      </el-button>
    </div>
  </el-form>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import type { SuggestionGenerationRequest, SuggestionType } from '@/types/suggestion'
import { useSuggestion } from '@/composables/useSuggestion'

interface Props {
  loading?: boolean
}

interface Emits {
  (e: 'submit', data: SuggestionGenerationRequest): void
  (e: 'cancel'): void
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
})

const emit = defineEmits<Emits>()

const { suggestionTypeOptions, priorityOptions, targetAudienceOptions } = useSuggestion()

const formRef = ref<FormInstance>()

// 表单数据
const form = ref({
  analysisType: 'class' as 'individual' | 'class' | 'comparative',
  studentIds: [] as string[],
  classId: '',
  subjectArea: '',
  includeTypes: ['learning', 'teaching', 'personalized'] as SuggestionType[],
  priorityFilter: [] as string[],
  targetAudienceFilter: [] as string[],
  maxSuggestions: 20,
})

// 日期范围
const dateRange = ref<[string, string]>([
  new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  new Date().toISOString().split('T')[0],
])

// 模拟数据
const students = ref([
  { id: '1', name: '张三' },
  { id: '2', name: '李四' },
  { id: '3', name: '王五' },
  { id: '4', name: '赵六' },
])

const classes = ref([
  { id: '1', name: '高一(1)班' },
  { id: '2', name: '高一(2)班' },
  { id: '3', name: '高二(1)班' },
])

// 表单验证规则
const rules: FormRules = {
  analysisType: [
    { required: true, message: '请选择分析类型', trigger: 'change' }
  ],
  studentIds: [
    { 
      validator: (rule, value, callback) => {
        if (form.value.analysisType === 'individual' && (!value || value.length === 0)) {
          callback(new Error('请选择至少一个学生'))
        } else {
          callback()
        }
      }, 
      trigger: 'change' 
    }
  ],
  classId: [
    { 
      validator: (rule, value, callback) => {
        if (form.value.analysisType !== 'individual' && !value) {
          callback(new Error('请选择班级'))
        } else {
          callback()
        }
      }, 
      trigger: 'change' 
    }
  ],
  includeTypes: [
    { 
      type: 'array', 
      min: 1, 
      message: '请至少选择一种建议类型', 
      trigger: 'change' 
    }
  ],
}

// 处理提交
const handleSubmit = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    
    const request: SuggestionGenerationRequest = {
      analysisType: form.value.analysisType,
      studentIds: form.value.analysisType === 'individual' ? form.value.studentIds : undefined,
      classId: form.value.analysisType !== 'individual' ? form.value.classId : undefined,
      subjectArea: form.value.subjectArea || undefined,
      timeRange: {
        startDate: dateRange.value[0],
        endDate: dateRange.value[1],
      },
      includeTypes: form.value.includeTypes,
    }
    
    emit('submit', request)
  } catch (error) {
    console.error('表单验证失败:', error)
  }
}

// 初始化默认时间范围
onMounted(() => {
  // 设置默认时间范围为最近30天
  const endDate = new Date()
  const startDate = new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000)
  
  dateRange.value = [
    startDate.toISOString().split('T')[0],
    endDate.toISOString().split('T')[0],
  ]
})
</script>

<style scoped>
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
}

:deep(.el-form-item__label) {
  font-weight: 500;
}

:deep(.el-checkbox-group) {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

:deep(.el-collapse-item__header) {
  font-size: 14px;
}
</style>