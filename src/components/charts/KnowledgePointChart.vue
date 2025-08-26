<template>
  <div class="knowledge-point-chart">
    <v-chart
      :option="chartOption"
      :style="{ height: height, width: '100%' }"
      autoresize
      @click="handleChartClick"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import VChart from 'vue-echarts'
import type { KnowledgePoint } from '@/types'

interface Props {
  data: KnowledgePoint[]
  height?: string
  title?: string
  chartType?: 'radar' | 'bar'
}

interface Emits {
  (e: 'click', data: KnowledgePoint): void
}

const props = withDefaults(defineProps<Props>(), {
  height: '400px',
  title: '知识点掌握情况',
  chartType: 'radar',
})

const emit = defineEmits<Emits>()

const chartOption = computed(() => {
  if (props.chartType === 'radar') {
    return {
      title: {
        text: props.title,
        left: 'center',
        textStyle: {
          fontSize: 16,
          fontWeight: 'bold',
        },
      },
      tooltip: {
        formatter: (params: any) => {
          const data = params.data
          const point = props.data[params.dataIndex]
          return `
            <div>
              <strong>${point.name}</strong><br/>
              掌握率: ${data.value}%<br/>
              平均分: ${(point.averageScore || 0).toFixed(1)}<br/>
              正确率: ${((point.correctAnswers / point.totalQuestions) * 100).toFixed(1)}%
            </div>
          `
        },
      },
      radar: {
        indicator: props.data.map(item => ({
          name: item.name,
          max: 100,
        })),
        radius: '70%',
      },
      series: [
        {
          name: '知识点掌握情况',
          type: 'radar',
          data: [
            {
              value: props.data.map(item => item.masteryRate || 0),
              name: '掌握率',
              itemStyle: {
                color: '#409EFF',
              },
              areaStyle: {
                color: 'rgba(64, 158, 255, 0.3)',
              },
            },
          ],
        },
      ],
    }
  } else {
    return {
      title: {
        text: props.title,
        left: 'center',
        textStyle: {
          fontSize: 16,
          fontWeight: 'bold',
        },
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
        },
        formatter: (params: any) => {
          const data = params[0]
          const point = props.data.find(item => item.name === data.name)
          return `
            <div>
              <strong>${point?.name}</strong><br/>
              掌握率: ${data.value}%<br/>
              平均分: ${(point?.averageScore || 0).toFixed(1)}<br/>
              正确率: ${((point?.correctAnswers || 0) / (point?.totalQuestions || 1) * 100).toFixed(1)}%
            </div>
          `
        },
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: props.data.map(item => item.name),
        axisLabel: {
          rotate: 45,
        },
      },
      yAxis: {
        type: 'value',
        name: '掌握率(%)',
        min: 0,
        max: 100,
      },
      series: [
        {
          name: '掌握率',
          type: 'bar',
          data: props.data.map(item => ({
            value: item.masteryRate || 0,
            itemStyle: {
              color: getMasteryColor(item.masteryRate || 0),
            },
          })),
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)',
            },
          },
        },
      ],
    }
  }
})

function getMasteryColor(masteryRate: number): string {
  if (masteryRate >= 80) return '#67C23A' // 绿色 - 优秀
  if (masteryRate >= 60) return '#E6A23C' // 橙色 - 良好
  if (masteryRate >= 40) return '#F56C6C' // 红色 - 需要提高
  return '#909399' // 灰色 - 较差
}

function handleChartClick(params: any) {
  let clickedData: KnowledgePoint | undefined
  
  if (props.chartType === 'radar') {
    clickedData = props.data[params.dataIndex]
  } else {
    clickedData = props.data.find(item => item.name === params.name)
  }
  
  if (clickedData) {
    emit('click', clickedData)
  }
}
</script>

<style scoped>
.knowledge-point-chart {
  width: 100%;
}
</style>