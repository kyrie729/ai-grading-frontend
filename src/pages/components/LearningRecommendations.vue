<template>
  <div class="learning-recommendations">
    <div class="section-header">
      <h3>个性化学习推荐</h3>
      <div class="header-actions">
        <el-button 
          type="primary" 
          @click="generateRecommendations"
          :loading="loading"
        >
          生成新推荐
        </el-button>
      </div>
    </div>

    <div v-if="loading" class="loading">
      <el-skeleton :rows="3" animated />
    </div>

    <div v-else-if="error" class="error">
      <el-alert 
        :title="error" 
        type="error" 
        show-icon 
        @close="error = null"
      />
    </div>

    <div v-else class="recommendations-content">
      <!-- 调试信息 -->
      <div class="debug-info">
        <p>调试信息：总推荐数量 {{ learningStore.recommendations.length }}，筛选后数量 {{ filteredRecommendations.length }}</p>
        <p>加载状态：{{ loading }}，错误：{{ error }}</p>
      </div>
      
      <!-- 筛选器 -->
      <div class="filter-section">
        <el-select v-model="selectedSubject" placeholder="选择学科" clearable>
          <el-option label="全部" value="" />
          <el-option label="数学" value="数学" />
          <el-option label="英语" value="英语" />
          <el-option label="物理" value="物理" />
        </el-select>
        
        <el-select v-model="selectedPriority" placeholder="优先级" clearable>
          <el-option label="全部" value="" />
          <el-option label="高优先级" value="high" />
          <el-option label="中优先级" value="medium" />
          <el-option label="低优先级" value="low" />
        </el-select>
      </div>

      <!-- 推荐列表 -->
      <div class="recommendations-grid">
        <div 
          v-for="recommendation in filteredRecommendations" 
          :key="recommendation.id"
          class="recommendation-card"
          :class="{
            'completed': recommendation.completed,
            'viewed': recommendation.viewed,
            'high-priority': recommendation.priority === 'high'
          }"
        >
          <div class="card-header">
            <div class="content-info">
              <h4>{{ recommendation.content.title }}</h4>
              <div class="meta-info">
                <el-tag size="small" :type="getContentTypeTag(recommendation.content.type)">
                  {{ getContentTypeLabel(recommendation.content.type) }}
                </el-tag>
                <el-tag size="small" :type="getDifficultyTag(recommendation.content.difficulty)">
                  {{ recommendation.content.difficulty }}
                </el-tag>
                <span class="duration">{{ recommendation.content.duration }}分钟</span>
              </div>
            </div>
            <div class="priority-indicator" :class="recommendation.priority">
              {{ getPriorityLabel(recommendation.priority) }}
            </div>
          </div>

          <div class="card-content">
            <p class="description">{{ recommendation.content.description }}</p>
            
            <div class="tags">
              <el-tag 
                v-for="tag in recommendation.content.tags" 
                :key="tag" 
                size="small" 
                class="tag"
              >
                {{ tag }}
              </el-tag>
            </div>

            <div class="reasons">
              <h5>推荐理由：</h5>
              <ul>
                <li v-for="reason in recommendation.reasons" :key="reason.type">
                  {{ reason.description }}
                  <span class="confidence">({{ Math.round(reason.confidence * 100) }}% 匹配)</span>
                </li>
              </ul>
            </div>
          </div>

          <div class="card-actions">
            <el-button 
              v-if="!recommendation.viewed"
              size="small" 
              @click="markAsViewed(recommendation.id)"
            >
              标记已查看
            </el-button>
            
            <el-button 
              type="primary" 
              size="small" 
              @click="startLearning(recommendation)"
              :disabled="recommendation.completed"
            >
              {{ recommendation.completed ? '已完成' : '开始学习' }}
            </el-button>
            
            <el-button 
              v-if="recommendation.viewed && !recommendation.completed"
              size="small" 
              @click="completeRecommendation(recommendation.id)"
            >
              标记完成
            </el-button>
          </div>
        </div>
      </div>

      <div v-if="filteredRecommendations.length === 0" class="no-data">
        <el-empty description="暂无推荐内容" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useLearningStore } from '@/stores/learning'
import type { LearningRecommendation } from '@/types'

const learningStore = useLearningStore()

const selectedSubject = ref('')
const selectedPriority = ref('')

// 计算属性
const loading = computed(() => learningStore.loading)
const error = computed(() => learningStore.error)

const filteredRecommendations = computed(() => {
  let recommendations = learningStore.recommendations
  
  console.log('学习推荐组件：过滤前的推荐数量:', recommendations.length)
  console.log('学习推荐组件：当前筛选条件 - 学科:', selectedSubject.value, '优先级:', selectedPriority.value)
  
  if (selectedSubject.value) {
    recommendations = recommendations.filter(r => r.content.subject === selectedSubject.value)
  }
  
  if (selectedPriority.value) {
    recommendations = recommendations.filter(r => r.priority === selectedPriority.value)
  }
  
  console.log('学习推荐组件：过滤后的推荐数量:', recommendations.length)
  
  return recommendations
})

// 方法
const loadRecommendations = async () => {
  try {
    console.log('学习推荐组件：开始加载数据')
    await learningStore.fetchRecommendations('student-1')
    console.log('学习推荐组件：数据加载完成，当前推荐数量:', learningStore.recommendations.length)
  } catch (error) {
    console.error('学习推荐组件：数据加载失败:', error)
  }
}

const generateRecommendations = async () => {
  try {
    console.log('学习推荐组件：开始生成新推荐')
    await learningStore.generatePersonalizedRecommendations('student-1')
    console.log('学习推荐组件：推荐生成完成')
  } catch (error) {
    console.error('学习推荐组件：推荐生成失败:', error)
  }
}

const markAsViewed = async (recommendationId: string) => {
  await learningStore.markAsViewed(recommendationId)
}

const startLearning = (recommendation: LearningRecommendation) => {
  // 打开学习内容
  if (recommendation.content.url) {
    window.open(recommendation.content.url, '_blank')
  }
}

const completeRecommendation = async (recommendationId: string) => {
  await learningStore.completeRecommendationContent(recommendationId)
}

// 辅助方法
const getContentTypeTag = (type: string) => {
  const map: Record<string, string> = {
    video: 'success',
    article: 'info',
    exercise: 'warning',
    book: '',
    course: 'danger'
  }
  return map[type] || ''
}

const getContentTypeLabel = (type: string) => {
  const map: Record<string, string> = {
    video: '视频',
    article: '文章',
    exercise: '练习',
    book: '书籍',
    course: '课程'
  }
  return map[type] || type
}

const getDifficultyTag = (difficulty: string) => {
  const map: Record<string, string> = {
    beginner: 'success',
    intermediate: 'warning',
    advanced: 'danger'
  }
  return map[difficulty] || ''
}

const getPriorityLabel = (priority: string) => {
  const map: Record<string, string> = {
    high: '高优先级',
    medium: '中优先级',
    low: '低优先级'
  }
  return map[priority] || priority
}

// 生命周期
onMounted(() => {
  console.log('学习推荐组件：组件挂载，开始加载数据')
  loadRecommendations()
})
</script>

<style scoped>
.learning-recommendations {
  min-height: 600px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h3 {
  margin: 0;
  color: #303133;
  font-size: 18px;
  font-weight: 600;
}

.filter-section {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.recommendations-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 20px;
}

.recommendation-card {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 16px;
  transition: all 0.3s ease;
}

.recommendation-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.recommendation-card.completed {
  background-color: #f0f9ff;
  border-color: #67c23a;
}

.recommendation-card.viewed {
  background-color: #fafafa;
}

.recommendation-card.high-priority {
  border-left: 4px solid #f56c6c;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.content-info h4 {
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 600;
}

.meta-info {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
}

.duration {
  color: #909399;
  font-size: 12px;
}

.priority-indicator {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.priority-indicator.high {
  background-color: #fef0f0;
  color: #f56c6c;
}

.priority-indicator.medium {
  background-color: #fdf6ec;
  color: #e6a23c;
}

.priority-indicator.low {
  background-color: #f0f9ff;
  color: #409eff;
}

.card-content {
  margin-bottom: 16px;
}

.description {
  color: #606266;
  margin: 0 0 12px 0;
  line-height: 1.5;
}

.tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.tag {
  margin-right: 0;
}

.reasons h5 {
  margin: 0 0 8px 0;
  font-size: 14px;
  color: #303133;
}

.reasons ul {
  margin: 0;
  padding-left: 16px;
}

.reasons li {
  margin-bottom: 4px;
  color: #606266;
}

.confidence {
  color: #909399;
  font-size: 12px;
}

.card-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

.loading {
  padding: 20px;
}

.error {
  margin-bottom: 20px;
}

.debug-info {
  background-color: #f0f9ff;
  border: 1px solid #409eff;
  border-radius: 4px;
  padding: 10px;
  margin-bottom: 16px;
  font-size: 12px;
  color: #409eff;
}

.debug-info p {
  margin: 4px 0;
}

.no-data {
  text-align: center;
  padding: 40px;
}
</style>