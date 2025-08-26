<template>
  <div class="score-distribution-chart">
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
import type { ScoreDistribution } from '@/types'

interface Props {
  data: ScoreDistribution[]
  height?: string
  title?: string
}

interface Emits {
  (e: 'click', data: { range: string; count: number }): void
}

const props = withDefaults(defineProps<Props>(), {
  height: '300px',
  title: '成绩分布',
})

const emit = defineEmits<Emits>()

const chartOption = computed(() => ({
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
      return `
        <div>
          <strong>${data.name}</strong><br/>
          人数: ${data.value}<br/>
          占比: ${(props.data.find(item => item.range === data.name)?.percentage || 0).toFixed(1)}%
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
            data: props.data.map(item => item.range || ''),
    axisLabel: {
      rotate: 45,
    },
  },
  yAxis: {
    type: 'value',
    name: '人数',
  },
  series: [
    {
      name: '人数',
      type: 'bar',
      data: props.data.map(item => ({
        value: item.count,
        itemStyle: {
                      color: getBarColor(item.percentage || 0),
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
}))

function getBarColor(percentage: number): string {
  if (percentage >= 30) return '#67C23A' // 绿色 - 高频
  if (percentage >= 20) return '#E6A23C' // 橙色 - 中频
  if (percentage >= 10) return '#F56C6C' // 红色 - 低频
  return '#909399' // 灰色 - 极低频
}

function handleChartClick(params: any) {
  const clickedData = props.data.find(item => item.range === params.name)
  if (clickedData) {
    emit('click', {
              range: clickedData.range || '',
      count: clickedData.count,
    })
  }
}
</script>

<style scoped>
.score-distribution-chart {
  width: 100%;
}
</style>