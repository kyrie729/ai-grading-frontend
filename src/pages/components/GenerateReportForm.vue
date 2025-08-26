<template>
  <el-form 
    ref="formRef" 
    :model="form" 
    :rules="rules" 
    label-width="100px"
    @submit.prevent="handleSubmit"
  >
    <el-form-item label="选择学生" prop="studentId">
      <el-select
        v-model="form.studentId"
        placeholder="请选择学生"
        style="width: 100%"
        filterable
      >
        <el-option
          v-for="student in students"
          :key="student.id"
          :label="student.name"
          :value="student.id"
        >
          <div class="student-option">
            <span>{{ student.name }}</span>
            <span class="student-class">{{ student.className }}</span>
          </div>
        </el-option>
      </el-select>
    </el-form-item>

    <el-form-item label="报告周期" prop="reportPeriod">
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

    <el-form-item label="报告类型">
      <el-radio-group v-model="form.reportType">
        <el-radio label="comprehensive">综合报告</el-radio>
        <el-radio label="subject">学科专项</el-radio>
        <el-radio label="behavior">行为表现</el-radio>
      </el-radio-group>
    </el-form-item>

    <el-form-item 
      v-if="form.reportType === 'subject'" 
      label="选择学科"
    >
      <el-select
        v-model="form.subjectFilter"
        multiple
        placeholder="请选择学科"
        style="width: 100%"
      >
        <el-option label="语文" value="chinese" />
        <el-option label="数学" value="math" />
        <el-option label="英语" value="english" />
        <el-option label="物理" value="physics" />
        <el-option label="化学" value="chemistry" />
        <el-option label="生物" value="biology" />
      </el-select>
    </el-form-item>

    <el-form-item label="包含内容">
      <el-checkbox-group v-model="form.includeContent">
        <el-checkbox value="performance">成绩表现</el-checkbox>
        <el-checkbox value="analysis">学情分析</el-checkbox>
        <el-checkbox value="suggestions">改进建议</el-checkbox>
        <el-checkbox value="comparison">同期对比</el-checkbox>
        <el-checkbox value="trends">趋势分析</el-checkbox>
      </el-checkbox-group>
    </el-form-item>

    <el-form-item label="报告语言">
      <el-radio-group v-model="form.language">
        <el-radio label="formal">正式语言</el-radio>
        <el-radio label="friendly">亲和语言</el-radio>
        <el-radio label="detailed">详细说明</el-radio>
      </el-radio-group>
    </el-form-item>

    <el-form-item label="特殊说明">
      <el-input
        v-model="form.specialNotes"
        type="textarea"
        :rows="3"
        placeholder="如有特殊情况需要在报告中说明，请在此填写..."
        maxlength="200"
        show-word-limit
      />
    </el-form-item>

    <div class="form-actions">
      <el-button @click="$emit('cancel')">取消</el-button>
      <el-button 
        type="primary" 
        @click="handleSubmit"
        :loading="loading"
      >
        生成报告
      </el-button>
    </div>
  </el-form>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'

interface Props {
  loading?: boolean
}

interface Emits {
  (e: 'submit', data: any): void
  (e: 'cancel'): void
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
})

const emit = defineEmits<Emits>()

const formRef = ref<FormInstance>()

// 表单数据
const form = ref({
  studentId: '',
  reportType: 'comprehensive',
  subjectFilter: [] as string[],
  includeContent: ['performance', 'analysis', 'suggestions'] as string[],
  language: 'friendly',
  specialNotes: '',
})

// 日期范围
const dateRange = ref<[string, string]>([
  new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  new Date().toISOString().split('T')[0],
])

// 模拟学生数据
const students = ref([
  { id: '1', name: '张三', className: '高一(1)班' },
  { id: '2', name: '李四', className: '高一(1)班' },
  { id: '3', name: '王五', className: '高一(2)班' },
  { id: '4', name: '赵六', className: '高一(2)班' },
  { id: '5', name: '钱七', className: '高二(1)班' },
])

// 表单验证规则
const rules: FormRules = {
  studentId: [
    { required: true, message: '请选择学生', trigger: 'change' }
  ],
  reportPeriod: [
    { required: true, message: '请选择报告周期', trigger: 'change' }
  ],
}

// 处理提交
const handleSubmit = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    
    const data = {
      studentId: form.value.studentId,
      reportPeriod: {
        startDate: dateRange.value[0],
        endDate: dateRange.value[1],
      },
      reportType: form.value.reportType,
      subjectFilter: form.value.subjectFilter,
      includeContent: form.value.includeContent,
      language: form.value.language,
      specialNotes: form.value.specialNotes,
    }
    
    emit('submit', data)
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

.student-option {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.student-class {
  color: #909399;
  font-size: 12px;
}

:deep(.el-form-item__label) {
  font-weight: 500;
}

:deep(.el-checkbox-group) {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
</style>