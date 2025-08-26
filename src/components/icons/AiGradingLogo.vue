<template>
  <svg xmlns="http://www.w3.org/2000/svg" :width="width" :height="height" viewBox="0 0 100 100" :class="className">
    <!-- 蓝色背景圆圈 -->
    <circle cx="50" cy="50" r="45" :fill="backgroundColor" />
    
    <!-- 代表"AI"的图形 -->
    <!-- 字母"A" -->
    <path 
      d="M30,70 L40,30 L45,30 L55,70" 
      :stroke="iconColor" 
      stroke-width="5" 
      fill="none" 
      stroke-linecap="round" 
      stroke-linejoin="round"
    />
    <line 
      x1="35" 
      y1="50" 
      x2="50" 
      y2="50" 
      :stroke="iconColor" 
      stroke-width="5" 
      stroke-linecap="round"
    />
    
    <!-- 字母"I" -->
    <line 
      x1="65" 
      y1="30" 
      x2="65" 
      y2="70" 
      :stroke="iconColor" 
      stroke-width="5" 
      stroke-linecap="round"
    />
    
    <!-- 代表批改的对勾 -->
    <path 
      d="M25,60 L35,70 L50,55" 
      :stroke="accentColor" 
      stroke-width="5" 
      fill="none" 
      stroke-linecap="round" 
      stroke-linejoin="round"
    />
  </svg>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  width?: number | string
  height?: number | string
  backgroundColor?: string
  iconColor?: string
  accentColor?: string
  className?: string
}

const props = withDefaults(defineProps<Props>(), {
  width: 100,
  height: 100,
  backgroundColor: '#409eff', // Element Plus 主蓝色
  iconColor: '#ffffff',
  accentColor: '#67c23a', // 绿色对勾，代表正确/完成
  className: ''
})
</script>

<style scoped>
/* 可以添加动画效果 */
@keyframes pulse {
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
}

.ai-grading-logo {
  animation: pulse 2s infinite;
}
</style>