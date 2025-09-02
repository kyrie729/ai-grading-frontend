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
      <div class="recommendations-list">
        <el-table :data="filteredRecommendations" style="width: 100%">
          <el-table-column prop="content.title" label="推荐内容" min-width="300">
            <template #default="{ row }">
              <div class="table-content-info">
                <div class="table-content-title">{{ row.content.title }}</div>
                <div class="table-content-meta">
                  <el-tag size="small" :type="getContentTypeTag(row.content.type)">
                    {{ getContentTypeLabel(row.content.type) }}
                  </el-tag>
                  <el-tag size="small" :type="getDifficultyTag(row.content.difficulty)">
                    {{ row.content.difficulty }}
                  </el-tag>
                  <span class="table-duration">{{ row.content.duration }}分钟</span>
                </div>
                <div class="table-content-description">{{ row.content.description }}</div>
                <div class="table-content-tags">
                  <el-tag
                    v-for="tag in row.content.tags"
                    :key="tag"
                    size="small"
                    class="table-tag"
                  >
                    {{ tag }}
                  </el-tag>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column prop="priority" label="优先级" width="100">
            <template #default="{ row }">
              <el-tag size="small" :type="getPriorityTag(row.priority)">
                {{ getPriorityLabel(row.priority) }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column label="状态" width="100">
            <template #default="{ row }">
              <el-tag
                size="small"
                :type="row.completed ? 'success' : (row.viewed ? 'warning' : 'info')"
              >
                {{ row.completed ? '已完成' : (row.viewed ? '已查看' : '未查看') }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column label="推荐理由" width="200">
            <template #default="{ row }">
              <div class="table-reasons">
                <div
                  v-for="reason in row.reasons"
                  :key="reason.type"
                  class="table-reason-item"
                >
                  {{ reason.description }}
                  <span class="table-confidence">({{ Math.round(reason.confidence * 100) }}%)</span>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="操作" width="200" fixed="right">
            <template #default="{ row }">
              <el-button
                v-if="!row.viewed"
                size="small"
                @click="markAsViewed(row.id)"
              >
                标记已查看
              </el-button>

              <el-button
                v-if="!row.completed"
                type="primary"
                size="small"
                @click="startLearning(row)"
              >
                开始学习
              </el-button>

              <el-button
                v-if="row.viewed && !row.completed"
                size="small"
                @click="completeRecommendation(row.id)"
              >
                标记完成
              </el-button>

              <span v-if="row.completed" class="completed-text">已完成</span>
            </template>
          </el-table-column>
        </el-table>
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

const getPriorityTag = (priority: string) => {
  const map: Record<string, string> = {
    high: 'danger',
    medium: 'warning',
    low: 'info'
  }
  return map[priority] || ''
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

.recommendations-list {
  background-color: #fff;
  border-radius: 8px;
  overflow: hidden;
}

.table-content-info {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.table-content-title {
  font-weight: 600;
  color: #303133;
}

.table-content-meta {
  display: flex;
  gap: 8px;
  align-items: center;
}

.table-duration {
  color: #909399;
  font-size: 12px;
}

.table-content-description {
  color: #606266;
  font-size: 13px;
  line-height: 1.4;
}

.table-content-tags {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.table-tag {
  margin-right: 0;
}

.table-reasons {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.table-reason-item {
  font-size: 12px;
  color: #606266;
}

.table-confidence {
  color: #909399;
  font-size: 11px;
}

.completed-text {
  color: #67c23a;
  font-size: 12px;
}

.loading {
  padding: 20px;
}

.error {
  margin-bottom: 20px;
}

.no-data {
  text-align: center;
  padding: 40px;
}
</style>
