<template>
  <div class="report-preview">
    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="8" animated />
    </div>
    
    <div v-else-if="preview" class="preview-content">
      <!-- 报告标题 -->
      <div class="report-header">
        <h2 class="report-title">{{ preview.title }}</h2>
        <p class="report-summary">{{ preview.summary }}</p>
      </div>
      
      <!-- 报告章节 -->
      <div class="report-sections">
        <div 
          v-for="section in sortedSections" 
          :key="section.id"
          class="report-section"
        >
          <h3 class="section-title">{{ section.title }}</h3>
          
          <!-- 文本内容 -->
          <div 
            v-if="section.type === 'text'" 
            class="section-content"
            v-html="section.content"
          />
          
          <!-- 图表内容 -->
          <div v-else-if="section.type === 'chart'" class="chart-container">
            <div :id="`chart-${section.id}`" class="chart" />
          </div>
          
          <!-- 表格内容 -->
          <div v-else-if="section.type === 'table'" class="table-container">
            <el-table 
              :data="getTableData(section.id)"
              border
              size="small"
            >
              <el-table-column
                v-for="(header, index) in getTableHeaders(section.id)"
                :key="index"
                :prop="`col${index}`"
                :label="header"
                min-width="100"
              />
            </el-table>
          </div>
          
          <!-- 图片内容 -->
          <div v-else-if="section.type === 'image'" class="image-container">
            <img :src="section.content" :alt="section.title" class="section-image" />
          </div>
        </div>
      </div>
    </div>
    
    <div v-else class="empty-state">
      <el-empty description="暂无预览数据" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, nextTick, watch } from 'vue'
import * as echarts from 'echarts'
import type { ReportPreview, ReportSection } from '@/types/report'

interface Props {
  preview: ReportPreview | null
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  loading: false
})

// 按顺序排序的章节
const sortedSections = computed(() => {
  if (!props.preview?.sections) return []
  return [...props.preview.sections].sort((a, b) => a.order - b.order)
})

// 获取表格数据
function getTableData(sectionId: string) {
  const table = props.preview?.tables.find(t => t.id === sectionId)
  if (!table) return []
  
  return table.rows.map(row => {
    const obj: Record<string, any> = {}
    row.forEach((cell, index) => {
      obj[`col${index}`] = cell
    })
    return obj
  })
}

// 获取表格头部
function getTableHeaders(sectionId: string) {
  const table = props.preview?.tables.find(t => t.id === sectionId)
  return table?.headers || []
}

// 渲染图表
function renderCharts() {
  if (!props.preview?.charts) return
  
  nextTick(() => {
    props.preview?.charts.forEach(chart => {
      const element = document.getElementById(`chart-${chart.id}`)
      if (element) {
        const chartInstance = echarts.init(element)
        
        const option = {
          title: {
            text: chart.title,
            left: 'center'
          },
          tooltip: {
            trigger: 'axis'
          },
          ...chart.options,
          series: chart.data
        }
        
        chartInstance.setOption(option)
        
        // 响应式调整
        window.addEventListener('resize', () => {
          chartInstance.resize()
        })
      }
    })
  })
}

onMounted(() => {
  if (props.preview) {
    renderCharts()
  }
})

// 监听预览数据变化
watch(() => props.preview, (newPreview) => {
  if (newPreview) {
    renderCharts()
  }
}, { deep: true })
</script>

<style scoped>
.report-preview {
  background: white;
  border-radius: 8px;
  overflow: hidden;
}

.loading-container {
  padding: 24px;
}

.preview-content {
  padding: 24px;
}

.report-header {
  margin-bottom: 32px;
  text-align: center;
  border-bottom: 2px solid #f0f0f0;
  padding-bottom: 24px;
}

.report-title {
  font-size: 24px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 12px 0;
}

.report-summary {
  font-size: 16px;
  color: #6b7280;
  margin: 0;
  line-height: 1.6;
}

.report-sections {
  space-y: 32px;
}

.report-section {
  margin-bottom: 32px;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #374151;
  margin: 0 0 16px 0;
  padding-bottom: 8px;
  border-bottom: 1px solid #e5e7eb;
}

.section-content {
  font-size: 14px;
  line-height: 1.8;
  color: #4b5563;
}

.chart-container {
  margin: 16px 0;
}

.chart {
  width: 100%;
  height: 400px;
}

.table-container {
  margin: 16px 0;
}

.image-container {
  margin: 16px 0;
  text-align: center;
}

.section-image {
  max-width: 100%;
  height: auto;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.empty-state {
  padding: 64px 24px;
  text-align: center;
}

/* 深色模式支持 */
@media (prefers-color-scheme: dark) {
  .report-preview {
    background: #1f2937;
  }
  
  .report-title {
    color: #f9fafb;
  }
  
  .report-summary {
    color: #d1d5db;
  }
  
  .section-title {
    color: #e5e7eb;
    border-bottom-color: #374151;
  }
  
  .section-content {
    color: #d1d5db;
  }
}
</style>