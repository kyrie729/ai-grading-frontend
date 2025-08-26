<template>
  <div class="smart-learning-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <h1>智能学习助手</h1>
        <p>基于你的作业和试卷批改情况，为你提供个性化学习支持</p>
      </div>
      <div class="header-stats">
        <div class="stat-item">
          <div class="stat-number">{{ totalStats.totalErrors }}</div>
          <div class="stat-label">总错题</div>
        </div>
        <div class="stat-item">
          <div class="stat-number">{{ totalStats.mastered }}</div>
          <div class="stat-label">已掌握</div>
        </div>
        <div class="stat-item">
          <div class="stat-number">{{ totalStats.recommendations }}</div>
          <div class="stat-label">待学习</div>
        </div>
      </div>
    </div>

    <!-- 功能标签页 -->
    <div class="content-tabs">
      <el-tabs v-model="activeTab" type="card" @tab-click="handleTabClick">
        <el-tab-pane label="学习内容推荐" name="learning">
          <LearningRecommendations />
        </el-tab-pane>
        <el-tab-pane label="易错题相似题" name="error-questions">
          <ErrorQuestions />
        </el-tab-pane>
        <el-tab-pane label="错题本" name="error-book">
          <ErrorBook />
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import LearningRecommendations from './components/LearningRecommendations.vue'
import ErrorQuestions from './components/ErrorQuestions.vue'
import ErrorBook from './components/ErrorBook.vue'
import { useLearningStore } from '@/stores/learning'
import { useErrorQuestionStore } from '@/stores/errorQuestion'

const activeTab = ref('learning')
const learningStore = useLearningStore()
const errorQuestionStore = useErrorQuestionStore()

// 统计数据
const totalStats = computed(() => ({
  totalErrors: errorQuestionStore.errorStats.total,
  mastered: errorQuestionStore.errorStats.mastered,
  recommendations: learningStore.unviewedRecommendations.length
}))

// 标签页切换
const handleTabClick = (tab: any) => {
  const tabName = tab.props.name
  switch (tabName) {
    case 'learning':
      loadLearningData()
      break
    case 'error-questions':
      loadErrorQuestionData()
      break
    case 'error-book':
      loadErrorBookData()
      break
  }
}

// 加载学习推荐数据
const loadLearningData = async () => {
  try {
    if (learningStore.recommendations.length === 0) {
      console.log('正在加载学习推荐数据...')
      await learningStore.fetchRecommendations('student-1')
      console.log('学习推荐数据加载完成:', learningStore.recommendations)
    }
  } catch (error) {
    console.error('加载学习推荐数据失败:', error)
  }
}

// 加载易错题数据
const loadErrorQuestionData = async () => {
  if (errorQuestionStore.errorQuestions.length === 0) {
    await errorQuestionStore.fetchErrorQuestions('student-1')
  }
}

// 加载错题本数据
const loadErrorBookData = async () => {
  await Promise.all([
    errorQuestionStore.fetchErrorQuestions('student-1'),
    errorQuestionStore.fetchErrorAnalysis('student-1'),
    errorQuestionStore.fetchKnowledgeMastery('student-1')
  ])
}

// 初始化数据
onMounted(() => {
  loadLearningData()
})
</script>

<style scoped>
.smart-learning-page {
  padding: 24px;
  background: #f5f7fa;
  min-height: 100vh;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding: 24px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.header-left h1 {
  margin: 0 0 8px 0;
  color: #303133;
  font-size: 28px;
  font-weight: 600;
}

.header-left p {
  margin: 0;
  color: #606266;
  font-size: 16px;
}

.header-stats {
  display: flex;
  gap: 32px;
}

.stat-item {
  text-align: center;
}

.stat-number {
  font-size: 32px;
  font-weight: bold;
  color: #409eff;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.content-tabs {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.content-tabs :deep(.el-tabs__header) {
  margin: 0;
  background: #fafafa;
  border-bottom: 1px solid #e4e7ed;
}

.content-tabs :deep(.el-tabs__nav) {
  border: none;
}

.content-tabs :deep(.el-tabs__item) {
  border: none;
  padding: 0 24px;
  height: 48px;
  line-height: 48px;
  font-size: 15px;
  font-weight: 500;
  color: #606266;
  transition: all 0.3s ease;
}

.content-tabs :deep(.el-tabs__item:hover) {
  color: #409eff;
  background: #f0f9ff;
}

.content-tabs :deep(.el-tabs__item.is-active) {
  color: #409eff;
  background: white;
  border-bottom: 2px solid #409eff;
}

.content-tabs :deep(.el-tabs__content) {
  padding: 0;
}

.content-tabs :deep(.el-tab-pane) {
  padding: 24px;
}

@media (max-width: 768px) {
  .smart-learning-page {
    padding: 16px;
  }
  
  .page-header {
    flex-direction: column;
    gap: 16px;
    text-align: center;
    padding: 16px;
  }
  
  .header-stats {
    gap: 24px;
  }
  
  .stat-number {
    font-size: 24px;
  }
  
  .content-tabs :deep(.el-tabs__item) {
    padding: 0 16px;
    height: 44px;
    line-height: 44px;
    font-size: 14px;
  }
  
  .content-tabs :deep(.el-tab-pane) {
    padding: 16px;
  }
}
</style>