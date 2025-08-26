<template>
  <div class="suggestion-detail">
    <!-- 建议头部信息 -->
    <div class="detail-header">
      <div class="header-tags">
        <el-tag :type="getTypeTagType(suggestion.type)" size="large">
          {{ getSuggestionTypeLabel(suggestion.type) }}
        </el-tag>
        <el-tag 
          :color="getPriorityInfo(suggestion.priority).color"
          effect="dark"
          size="large"
        >
          {{ getPriorityInfo(suggestion.priority).label }}
        </el-tag>
        <el-tag size="large" type="info">
          {{ getTargetAudienceLabel(suggestion.targetAudience) }}
        </el-tag>
        <el-tag v-if="suggestion.isCustom" size="large" type="warning">
          自定义
        </el-tag>
      </div>
      
      <div class="header-actions">
        <el-button @click="$emit('edit', suggestion)">
          <el-icon><Edit /></el-icon>
          编辑
        </el-button>
        <el-button type="primary" @click="handleApply">
          <el-icon><Check /></el-icon>
          应用建议
        </el-button>
      </div>
    </div>

    <!-- 建议内容 -->
    <div class="detail-content">
      <div class="content-section">
        <h3>建议内容</h3>
        <div class="content-text" v-html="formatContent(suggestion.content)"></div>
      </div>

      <!-- 特定类型的详细信息 -->
      <div v-if="isLearningSuggestion" class="content-section">
        <h3>学习建议详情</h3>
        <div class="learning-details">
          <div class="detail-item">
            <label>学科领域：</label>
            <span>{{ learningSuggestion.subjectArea || '' }}</span>
          </div>
          <div class="detail-item">
            <label>知识点：</label>
            <div class="knowledge-points">
              <el-tag 
                v-for="point in (learningSuggestion.knowledgePoints || [])" 
                :key="point"
                size="small"
                type="success"
              >
                {{ point }}
              </el-tag>
            </div>
          </div>
          <div class="detail-item">
            <label>难度等级：</label>
            <el-rate 
              v-model="difficultyRating" 
              :max="3" 
              disabled 
              show-text
              :texts="['简单', '中等', '困难']"
            />
          </div>
          <div class="detail-item">
            <label>预计学习时间：</label>
            <span>{{ learningSuggestion.estimatedTime || 30 }} 分钟</span>
          </div>
        </div>
      </div>

      <div v-if="isTeachingSuggestion" class="content-section">
        <h3>教学建议详情</h3>
        <div class="teaching-details">
          <div class="detail-item">
            <label>学科领域：</label>
            <span>{{ teachingSuggestion.subjectArea || '' }}</span>
          </div>
          <div class="detail-item">
            <label>教学方法：</label>
            <span>{{ teachingSuggestion.teachingMethod || '' }}</span>
          </div>
          <div class="detail-item">
            <label>适用场景：</label>
            <div class="scenarios">
              <el-tag 
                v-for="scenario in (teachingSuggestion.applicableScenarios || [])" 
                :key="scenario"
                size="small"
                type="primary"
              >
                {{ scenario }}
              </el-tag>
            </div>
          </div>
          <div class="detail-item" v-if="teachingSuggestion.resources && teachingSuggestion.resources.length > 0">
            <label>教学资源：</label>
            <div class="resources">
              <div 
                v-for="resource in (teachingSuggestion.resources || [])" 
                :key="resource.title"
                class="resource-item"
              >
                <div class="resource-header">
                  <el-icon class="resource-icon">
                    <component :is="getResourceIcon(resource.type)" />
                  </el-icon>
                  <span class="resource-title">{{ resource.title }}</span>
                  <el-tag size="small">{{ getResourceTypeLabel(resource.type) }}</el-tag>
                </div>
                <p class="resource-description">{{ resource.description || '' }}</p>
                <div class="resource-meta">
                  <span v-if="resource.duration">时长: {{ resource.duration }}分钟</span>
                  <el-button 
                    v-if="resource.url" 
                    type="text" 
                    @click="openResource(resource.url)"
                  >
                    查看资源
                  </el-button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="isPersonalizedSuggestion" class="content-section">
        <h3>个性化推荐详情</h3>
        <div class="personalized-details">
          <div class="detail-item">
            <label>推荐类型：</label>
            <span>{{ getRecommendationTypeLabel(personalizedSuggestion.recommendationType || '') }}</span>
          </div>
          <div class="detail-item">
            <label>个性化程度：</label>
            <el-rate 
              :model-value="personalizedSuggestion.customizationLevel || 3" 
              :max="5" 
              disabled 
              show-score
            />
          </div>
          <div class="detail-item">
            <label>适应性因素：</label>
            <div class="adaptive-factors">
              <el-tag 
                v-for="factor in (personalizedSuggestion.adaptiveFactors || [])" 
                :key="factor"
                size="small"
                type="warning"
              >
                {{ factor }}
              </el-tag>
            </div>
          </div>
        </div>
      </div>

      <!-- 标签 -->
              <div class="content-section" v-if="suggestion.tags && suggestion.tags.length > 0">
          <h3>相关标签</h3>
          <div class="tags-container">
            <el-tag 
              v-for="tag in (suggestion.tags || [])" 
              :key="tag"
            size="large"
            type="info"
            effect="plain"
          >
            {{ tag }}
          </el-tag>
        </div>
      </div>

      <!-- 时间信息 -->
      <div class="content-section">
        <h3>时间信息</h3>
        <div class="time-info">
          <div class="time-item">
            <label>创建时间：</label>
            <span>{{ formatDate(suggestion.createdAt) }}</span>
          </div>
          <div class="time-item">
            <label>更新时间：</label>
            <span>{{ formatDate(suggestion.updatedAt) }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="detail-footer">
      <el-button @click="$emit('close')">关闭</el-button>
      <el-button @click="copyToClipboard">复制内容</el-button>
      <el-button @click="$emit('edit', suggestion)">编辑</el-button>
      <el-button type="primary" @click="handleApply">应用建议</el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { ElMessage } from 'element-plus'
import { 
  Edit, 
  Check, 
  VideoPlay, 
  Document, 
  EditPen, 
  Trophy 
} from '@element-plus/icons-vue'
import type { 
  Suggestion, 
  LearningSuggestion, 
  TeachingSuggestion, 
  PersonalizedSuggestion 
} from '@/types/suggestion'
import { useSuggestion } from '@/composables/useSuggestion'
import { formatDate } from '@/utils/date'

interface Props {
  suggestion: Suggestion
}

interface Emits {
  (e: 'edit', suggestion: Suggestion): void
  (e: 'close'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const { 
  getSuggestionTypeLabel, 
  getPriorityInfo, 
  getTargetAudienceLabel 
} = useSuggestion()

// 类型判断
const isLearningSuggestion = computed(() => props.suggestion.type === 'learning')
const isTeachingSuggestion = computed(() => props.suggestion.type === 'teaching')
const isPersonalizedSuggestion = computed(() => props.suggestion.type === 'personalized')

// 类型转换
const learningSuggestion = computed(() => props.suggestion as LearningSuggestion)
const teachingSuggestion = computed(() => props.suggestion as TeachingSuggestion)
const personalizedSuggestion = computed(() => props.suggestion as PersonalizedSuggestion)

// 难度等级转换
const difficultyRating = computed(() => {
  if (!isLearningSuggestion.value) return 0
  const difficultyMap = { easy: 1, medium: 2, hard: 3 }
  return difficultyMap[learningSuggestion.value.difficulty || 'medium'] || 0
})

// 获取建议类型标签类型
const getTypeTagType = (type: string) => {
  const typeMap = {
    learning: 'success',
    teaching: 'primary',
    personalized: 'warning',
    parent_communication: 'info',
  }
  return typeMap[type as keyof typeof typeMap] || 'info'
}

// 获取资源图标
const getResourceIcon = (type: string) => {
  const iconMap = {
    video: VideoPlay,
    document: Document,
    exercise: EditPen,
    game: Trophy,
  }
  return iconMap[type as keyof typeof iconMap] || Document
}

// 获取资源类型标签
const getResourceTypeLabel = (type: string) => {
  const labelMap = {
    video: '视频',
    document: '文档',
    exercise: '练习',
    game: '游戏',
  }
  return labelMap[type as keyof typeof labelMap] || type
}

// 获取推荐类型标签
const getRecommendationTypeLabel = (type: string) => {
  const labelMap = {
    exercise: '练习推荐',
    reading: '阅读推荐',
    practice: '实践推荐',
    review: '复习推荐',
  }
  return labelMap[type as keyof typeof labelMap] || type
}

// 格式化内容
const formatContent = (content: string) => {
  // 简单的格式化，将换行符转换为 <br>
  return content.replace(/\n/g, '<br>')
}

// 打开资源
const openResource = (url: string) => {
  window.open(url, '_blank')
}

// 复制到剪贴板
const copyToClipboard = async () => {
  try {
    const text = `${props.suggestion.title}\n\n${props.suggestion.content}`
    await navigator.clipboard.writeText(text)
    ElMessage.success('已复制到剪贴板')
  } catch (error) {
    ElMessage.error('复制失败')
  }
}

// 应用建议
const handleApply = () => {
  ElMessage.success(`已应用建议：${props.suggestion.title}`)
}
</script>

<style scoped>
.suggestion-detail {
  max-height: 70vh;
  overflow-y: auto;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #ebeef5;
}

.header-tags {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.detail-content {
  margin-bottom: 24px;
}

.content-section {
  margin-bottom: 24px;
}

.content-section h3 {
  margin: 0 0 12px 0;
  color: #303133;
  font-size: 16px;
  font-weight: 600;
  border-left: 4px solid #409eff;
  padding-left: 12px;
}

.content-text {
  color: #606266;
  line-height: 1.8;
  font-size: 14px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
  border-left: 4px solid #409eff;
}

.detail-item {
  display: flex;
  align-items: flex-start;
  margin-bottom: 12px;
  gap: 12px;
}

.detail-item label {
  font-weight: 500;
  color: #303133;
  min-width: 100px;
  flex-shrink: 0;
}

.knowledge-points,
.scenarios,
.adaptive-factors {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.resources {
  width: 100%;
}

.resource-item {
  padding: 12px;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  margin-bottom: 8px;
  background: #fafafa;
}

.resource-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.resource-icon {
  color: #409eff;
}

.resource-title {
  font-weight: 500;
  flex: 1;
}

.resource-description {
  margin: 0 0 8px 0;
  color: #606266;
  font-size: 14px;
  line-height: 1.5;
}

.resource-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: #909399;
}

.tags-container {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.time-info {
  display: flex;
  gap: 24px;
}

.time-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.time-item label {
  font-weight: 500;
  color: #303133;
}

.detail-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
}

@media (max-width: 768px) {
  .detail-header {
    flex-direction: column;
    gap: 12px;
  }
  
  .header-actions {
    width: 100%;
    justify-content: center;
  }
  
  .detail-item {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .detail-item label {
    min-width: auto;
  }
  
  .time-info {
    flex-direction: column;
    gap: 8px;
  }
  
  .detail-footer {
    flex-wrap: wrap;
    justify-content: center;
  }
}
</style>