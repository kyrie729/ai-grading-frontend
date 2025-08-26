<template>
  <el-form 
    ref="formRef" 
    :model="form" 
    :rules="rules" 
    label-width="100px"
    @submit.prevent="handleSubmit"
  >
    <el-form-item label="建议标题" prop="title">
      <el-input
        v-model="form.title"
        placeholder="请输入建议标题"
        maxlength="100"
        show-word-limit
      />
    </el-form-item>

    <el-form-item label="建议内容" prop="content">
      <el-input
        v-model="form.content"
        type="textarea"
        :rows="6"
        placeholder="请输入建议内容"
        maxlength="1000"
        show-word-limit
      />
    </el-form-item>

    <el-form-item label="优先级" prop="priority">
      <el-radio-group v-model="form.priority">
        <el-radio 
          v-for="option in priorityOptions"
          :key="option.value"
          :label="option.value"
        >
          <span :style="{ color: option.color }">{{ option.label }}</span>
        </el-radio>
      </el-radio-group>
    </el-form-item>

    <el-form-item label="相关标签" prop="tags">
      <div class="tags-input">
        <div class="current-tags" v-if="form.tags && form.tags.length > 0">
          <el-tag
            v-for="tag in (form.tags || [])"
            :key="tag"
            closable
            @close="removeTag(tag)"
            size="small"
          >
            {{ tag }}
          </el-tag>
        </div>
        
        <div class="tag-input-section">
          <el-input
            v-model="newTag"
            placeholder="输入标签后按回车添加"
            size="small"
            @keyup.enter="addTag"
            @blur="addTag"
            style="width: 200px"
          />
          <el-button @click="addTag" size="small" type="primary">添加</el-button>
        </div>
        
        <div class="suggested-tags" v-if="suggestedTags.length > 0">
          <span class="suggested-label">建议标签：</span>
          <el-tag
            v-for="tag in suggestedTags"
            :key="tag"
            @click="addSuggestedTag(tag)"
            size="small"
            type="info"
            effect="plain"
            class="clickable-tag"
          >
            {{ tag }}
          </el-tag>
        </div>
      </div>
    </el-form-item>

    <!-- 学习建议特有字段 -->
    <template v-if="suggestion.type === 'learning'">
      <el-form-item label="学科领域">
        <el-select v-model="form.subjectArea" placeholder="请选择学科">
          <el-option label="语文" value="chinese" />
          <el-option label="数学" value="math" />
          <el-option label="英语" value="english" />
          <el-option label="物理" value="physics" />
          <el-option label="化学" value="chemistry" />
          <el-option label="生物" value="biology" />
        </el-select>
      </el-form-item>
      
      <el-form-item label="知识点">
        <el-select
          v-model="form.knowledgePoints"
          multiple
          placeholder="请选择相关知识点"
          style="width: 100%"
        >
          <el-option
            v-for="point in knowledgePointOptions"
            :key="point"
            :label="point"
            :value="point"
          />
        </el-select>
      </el-form-item>
      
      <el-form-item label="难度等级">
        <el-radio-group v-model="form.difficulty">
          <el-radio label="easy">简单</el-radio>
          <el-radio label="medium">中等</el-radio>
          <el-radio label="hard">困难</el-radio>
        </el-radio-group>
      </el-form-item>
      
      <el-form-item label="预计时间">
        <el-input-number
          v-model="form.estimatedTime"
          :min="1"
          :max="300"
          placeholder="分钟"
        />
        <span style="margin-left: 8px; color: #909399;">分钟</span>
      </el-form-item>
    </template>

    <!-- 教学建议特有字段 -->
    <template v-if="suggestion.type === 'teaching'">
      <el-form-item label="教学方法">
        <el-input
          v-model="form.teachingMethod"
          placeholder="请输入教学方法"
        />
      </el-form-item>
      
      <el-form-item label="适用场景">
        <el-select
          v-model="form.applicableScenarios"
          multiple
          placeholder="请选择适用场景"
          style="width: 100%"
        >
          <el-option label="课堂教学" value="classroom" />
          <el-option label="课后辅导" value="tutoring" />
          <el-option label="在线教学" value="online" />
          <el-option label="小组讨论" value="group" />
          <el-option label="实验教学" value="experiment" />
        </el-select>
      </el-form-item>
    </template>

    <!-- 个性化推荐特有字段 -->
    <template v-if="suggestion.type === 'personalized'">
      <el-form-item label="推荐类型">
        <el-radio-group v-model="form.recommendationType">
          <el-radio label="exercise">练习推荐</el-radio>
          <el-radio label="reading">阅读推荐</el-radio>
          <el-radio label="practice">实践推荐</el-radio>
          <el-radio label="review">复习推荐</el-radio>
        </el-radio-group>
      </el-form-item>
      
      <el-form-item label="个性化程度">
        <el-rate
          v-model="form.customizationLevel"
          :max="5"
          show-score
          score-template="{value} 级"
        />
      </el-form-item>
    </template>

    <div class="form-actions">
      <el-button @click="$emit('cancel')">取消</el-button>
      <el-button @click="resetForm">重置</el-button>
      <el-button 
        type="primary" 
        @click="handleSubmit"
        :loading="loading"
      >
        保存修改
      </el-button>
    </div>
  </el-form>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import type { 
  Suggestion, 
  LearningSuggestion, 
  TeachingSuggestion, 
  PersonalizedSuggestion 
} from '@/types/suggestion'
import { useSuggestion } from '@/composables/useSuggestion'

interface Props {
  suggestion: Suggestion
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

const { priorityOptions, availableTags } = useSuggestion()

const formRef = ref<FormInstance>()
const newTag = ref('')

// 表单数据
const form = ref({
  title: '',
  content: '',
  priority: 'medium' as any,
  tags: [] as string[],
  // 学习建议字段
  subjectArea: '',
  knowledgePoints: [] as string[],
  difficulty: 'medium' as any,
  estimatedTime: 30,
  // 教学建议字段
  teachingMethod: '',
  applicableScenarios: [] as string[],
  // 个性化推荐字段
  recommendationType: 'exercise' as any,
  customizationLevel: 3,
})

// 知识点选项（模拟数据）
const knowledgePointOptions = ref([
  '函数与方程',
  '几何图形',
  '数据统计',
  '概率计算',
  '代数运算',
  '三角函数',
])

// 建议标签
const suggestedTags = computed(() => {
  return (availableTags || []).filter((tag: string) => !form.value.tags.includes(tag)).slice(0, 5)
})

// 表单验证规则
const rules: FormRules = {
  title: [
    { required: true, message: '请输入建议标题', trigger: 'blur' },
    { min: 5, max: 100, message: '标题长度应在 5 到 100 个字符', trigger: 'blur' }
  ],
  content: [
    { required: true, message: '请输入建议内容', trigger: 'blur' },
    { min: 10, max: 1000, message: '内容长度应在 10 到 1000 个字符', trigger: 'blur' }
  ],
  priority: [
    { required: true, message: '请选择优先级', trigger: 'change' }
  ],
}

// 添加标签
const addTag = () => {
  const tag = newTag.value.trim()
  if (tag && !form.value.tags.includes(tag)) {
    form.value.tags.push(tag)
    newTag.value = ''
  }
}

// 添加建议标签
const addSuggestedTag = (tag: string) => {
  if (!form.value.tags.includes(tag)) {
    form.value.tags.push(tag)
  }
}

// 移除标签
const removeTag = (tag: string) => {
  const index = form.value.tags.indexOf(tag)
  if (index > -1) {
    form.value.tags.splice(index, 1)
  }
}

// 重置表单
const resetForm = () => {
  initializeForm()
}

// 初始化表单数据
const initializeForm = () => {
  form.value.title = props.suggestion.title
  form.value.content = props.suggestion.content
  form.value.priority = props.suggestion.priority
  form.value.tags = [...props.suggestion.tags]

  // 根据建议类型初始化特定字段
  if (props.suggestion.type === 'learning') {
    const learningSuggestion = props.suggestion as LearningSuggestion
    form.value.subjectArea = learningSuggestion.subjectArea || ''
    form.value.knowledgePoints = [...(learningSuggestion.knowledgePoints || [])]
    form.value.difficulty = learningSuggestion.difficulty || 'medium'
    form.value.estimatedTime = learningSuggestion.estimatedTime || 30
  } else if (props.suggestion.type === 'teaching') {
    const teachingSuggestion = props.suggestion as TeachingSuggestion
    form.value.teachingMethod = teachingSuggestion.teachingMethod || ''
    form.value.applicableScenarios = [...(teachingSuggestion.applicableScenarios || [])]
  } else if (props.suggestion.type === 'personalized') {
    const personalizedSuggestion = props.suggestion as PersonalizedSuggestion
    form.value.recommendationType = personalizedSuggestion.recommendationType || 'exercise'
    form.value.customizationLevel = personalizedSuggestion.customizationLevel || 3
  }
}

// 处理提交
const handleSubmit = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    
    const data = {
      id: props.suggestion.id,
      title: form.value.title,
      content: form.value.content,
      priority: form.value.priority,
      tags: form.value.tags,
    }

    // 根据建议类型添加特定字段
    if (props.suggestion.type === 'learning') {
      Object.assign(data, {
        subjectArea: form.value.subjectArea,
        knowledgePoints: form.value.knowledgePoints,
        difficulty: form.value.difficulty,
        estimatedTime: form.value.estimatedTime,
      })
    } else if (props.suggestion.type === 'teaching') {
      Object.assign(data, {
        teachingMethod: form.value.teachingMethod,
        applicableScenarios: form.value.applicableScenarios,
      })
    } else if (props.suggestion.type === 'personalized') {
      Object.assign(data, {
        recommendationType: form.value.recommendationType,
        customizationLevel: form.value.customizationLevel,
      })
    }
    
    emit('submit', data)
  } catch (error) {
    console.error('表单验证失败:', error)
  }
}

// 初始化
onMounted(() => {
  initializeForm()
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

.tags-input {
  width: 100%;
}

.current-tags {
  margin-bottom: 12px;
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.tag-input-section {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 12px;
}

.suggested-tags {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.suggested-label {
  color: #909399;
  font-size: 12px;
  margin-right: 6px;
}

.clickable-tag {
  cursor: pointer;
  transition: all 0.3s;
}

.clickable-tag:hover {
  background-color: #409eff;
  color: white;
}

:deep(.el-form-item__label) {
  font-weight: 500;
}

:deep(.el-textarea__inner) {
  resize: vertical;
}
</style>