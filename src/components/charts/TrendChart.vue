<template>
  <div class="trend-chart">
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
import type { TrendData } from '@/types'

interface Props {
  data: TrendData[]
  height?: string
  title?: string
  type?: 'line' | 'bar'
  showArea?: boolean
}

interface Emits {
  (e: 'click', data: { date: string; value: number }): void
}

const props = withDefaults(defineProps<Props>(), {
  height: '300px',
  title: '成绩趋势',
  type: 'line',
  showArea: true,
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
    formatter: (params: any) => {
      const data = params[0]
      const trendItem = props.data.find(item => item.date === data.name)
      return `
        <div>
          <strong>${data.name}</strong><br/>
          ${trendItem?.label || '平均分'}: ${data.value.toFixed(1)}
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
            data: props.data.map(item => item.date || ''),
    boundaryGap: props.type === 'bar',
  },
  yAxis: {
    type: 'value',
    name: '分数',
    min: 0,
    max: 100,
  },
  series: [
    {
      name: '趋势',
      type: props.type,
      data: props.data.map(item => item.value),
      smooth: props.type === 'line',
      areaStyle: props.type === 'line' && props.showArea ? {
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(64, 158, 255, 0.3)' },
            { offset: 1, color: 'rgba(64, 158, 255, 0.1)' },
          ],
        },
      } : undefined,
      itemStyle: {
        color: '#409EFF',
      },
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

function handleChartClick(params: any) {
  const clickedData = props.data.find(item => item.date === params.name)
  if (clickedData) {
    emit('click', {
              date: clickedData.date || '',
      value: clickedData.value,
    })
  }
}
</script>

<style scoped>
.trend-chart {
  width: 100%;
}
</style>