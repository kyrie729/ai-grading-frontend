<template>
  <el-card class="suggestion-card" :class="{ 'is-custom': suggestion.isCustom }">
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <el-tag :type="getTypeTagType(suggestion.type)" size="small">
            {{ getSuggestionTypeLabel(suggestion.type) }}
          </el-tag>
          <el-tag 
            :color="getPriorityInfo(suggestion.priority).color" 
            size="small" 
            effect="dark"
            class="priority-tag"
          >
            {{ getPriorityInfo(suggestion.priority).label }}
          </el-tag>
        </div>
        <div class="header-right">
          <el-dropdown @command="handleCommand" trigger="click">
            <el-button link :icon="MoreFilled" />
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="edit" :icon="Edit">编辑</el-dropdown-item>
                <el-dropdown-item command="copy" :icon="CopyDocument">复制</el-dropdown-item>
                <el-dropdown-item command="delete" :icon="Delete" divided>删除</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
    </template>

    <div class="card-content">
      <h4 class="suggestion-title">{{ suggestion.title }}</h4>
      <p class="suggestion-content">{{ formatSuggestionContent(suggestion.content, 150) }}</p>
      
      <div class="suggestion-meta">
        <div class="meta-item">
          <el-icon><User /></el-icon>
          <span>{{ getTargetAudienceLabel(suggestion.targetAudience) }}</span>
        </div>
        <div class="meta-item">
          <el-icon><Clock /></el-icon>
          <span>{{ formatDate(suggestion.createdAt) }}</span>
        </div>
        <div class="meta-item" v-if="suggestion.isCustom">
          <el-icon><EditPen /></el-icon>
          <span>自定义</span>
        </div>
      </div>

      <div class="suggestion-tags" v-if="suggestion.tags && suggestion.tags.length > 0">
        <el-tag 
          v-for="tag in (suggestion.tags || [])" 
          :key="tag" 
          size="small" 
          type="info" 
          effect="plain"
        >
          {{ tag }}
        </el-tag>
      </div>
    </div>

    <template #footer v-if="showActions">
      <div class="card-actions">
        <el-button size="small" @click="$emit('view', suggestion)">
          查看详情
        </el-button>
        <el-button size="small" type="primary" @click="$emit('apply', suggestion)">
          应用建议
        </el-button>
      </div>
    </template>
  </el-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  MoreFilled, 
  Edit, 
  Delete, 
  CopyDocument, 
  User, 
  Clock, 
  EditPen 
} from '@element-plus/icons-vue'
import type { Suggestion, SuggestionType } from '@/types/suggestion'
import { useSuggestion } from '@/composables/useSuggestion'
import { formatDate } from '@/utils/date'

interface Props {
  suggestion: Suggestion
  showActions?: boolean
}

interface Emits {
  (e: 'view', suggestion: Suggestion): void
  (e: 'edit', suggestion: Suggestion): void
  (e: 'apply', suggestion: Suggestion): void
  (e: 'delete', suggestion: Suggestion): void
}

const props = withDefaults(defineProps<Props>(), {
  showActions: true,
})

const emit = defineEmits<Emits>()

const { 
  getSuggestionTypeLabel, 
  getPriorityInfo, 
  getTargetAudienceLabel, 
  formatSuggestionContent,
  deleteSuggestion 
} = useSuggestion()

// 获取建议类型对应的标签类型
const getTypeTagType = (type: SuggestionType) => {
  const typeMap = {
    learning: 'success',
    teaching: 'primary',
    personalized: 'warning',
    parent_communication: 'info',
  }
  return typeMap[type] || 'info'
}

// 处理下拉菜单命令
const handleCommand = async (command: string) => {
  switch (command) {
    case 'edit':
      emit('edit', props.suggestion)
      break
    case 'copy':
      await copyToClipboard()
      break
    case 'delete':
      await handleDelete()
      break
  }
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

// 处理删除
const handleDelete = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要删除这条建议吗？',
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
    
    await deleteSuggestion(props.suggestion.id)
    emit('delete', props.suggestion)
    ElMessage.success('删除成功')
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}
</script>

<style scoped>
.suggestion-card {
  margin-bottom: 16px;
  transition: all 0.3s ease;
}

.suggestion-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.suggestion-card.is-custom {
  border-left: 4px solid #409eff;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  gap: 8px;
  align-items: center;
}

.priority-tag {
  color: white !important;
}

.card-content {
  padding: 0;
}

.suggestion-title {
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  line-height: 1.4;
}

.suggestion-content {
  margin: 0 0 12px 0;
  color: #606266;
  line-height: 1.6;
  font-size: 14px;
}

.suggestion-meta {
  display: flex;
  gap: 16px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #909399;
  font-size: 12px;
}

.suggestion-tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.card-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

@media (max-width: 768px) {
  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .suggestion-meta {
    flex-direction: column;
    gap: 8px;
  }
  
  .card-actions {
    justify-content: center;
  }
}
</style>