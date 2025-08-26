<template>
  <div
    ref="containerRef"
    class="virtual-scroll-container"
    :style="{ height: containerHeight + 'px' }"
    @scroll="handleScroll"
  >
    <!-- 占位元素，用于撑开滚动条 -->
    <div
      class="virtual-scroll-spacer"
      :style="{ height: totalHeight + 'px' }"
    ></div>

    <!-- 可视区域内的元素 -->
    <div
      class="virtual-scroll-content"
      :style="{
        transform: `translateY(${offsetY}px)`,
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0
      }"
    >
      <div
        v-for="item in visibleItems"
        :key="getItemKey(item.data)"
        class="virtual-scroll-item"
        :style="{ height: itemHeight + 'px' }"
      >
        <slot :item="item.data" :index="item.index"></slot>
      </div>
    </div>

    <!-- 加载更多指示器 -->
    <div
      v-if="loading"
      class="virtual-scroll-loading"
      :style="{
        position: 'absolute',
        bottom: '10px',
        left: '50%',
        transform: 'translateX(-50%)'
      }"
    >
      <el-loading-spinner />
      <span style="margin-left: 8px">加载中...</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { throttle } from '@/utils/common'

interface VirtualScrollProps {
  // 数据列表
  items: any[]
  // 每项高度
  itemHeight: number
  // 容器高度
  containerHeight: number
  // 缓冲区大小（在可视区域外渲染的项目数）
  bufferSize?: number
  // 获取项目唯一键的函数
  getItemKey?: (item: any) => string | number
  // 是否正在加载
  loading?: boolean
  // 是否启用无限滚动
  infiniteScroll?: boolean
  // 滚动到底部的阈值
  threshold?: number
}

interface VirtualScrollEmits {
  (e: 'scroll', scrollTop: number): void
  (e: 'loadMore'): void
  (e: 'itemVisible', item: any, index: number): void
}

const props = withDefaults(defineProps<VirtualScrollProps>(), {
  bufferSize: 5,
  getItemKey: (item: any) => item.id || Math.random(),
  loading: false,
  infiniteScroll: false,
  threshold: 100
})

const emit = defineEmits<VirtualScrollEmits>()

// 容器引用
const containerRef = ref<HTMLElement>()

// 滚动位置
const scrollTop = ref(0)

// 计算总高度
const totalHeight = computed(() => props.items.length * props.itemHeight)

// 计算可视区域内的项目数量
const visibleCount = computed(() => 
  Math.ceil(props.containerHeight / props.itemHeight)
)

// 计算开始索引
const startIndex = computed(() => {
  const index = Math.floor(scrollTop.value / props.itemHeight)
  return Math.max(0, index - props.bufferSize)
})

// 计算结束索引
const endIndex = computed(() => {
  const index = startIndex.value + visibleCount.value + props.bufferSize * 2
  return Math.min(props.items.length - 1, index)
})

// 计算偏移量
const offsetY = computed(() => startIndex.value * props.itemHeight)

// 计算可视区域内的项目
const visibleItems = computed(() => {
  const items = []
  for (let i = startIndex.value; i <= endIndex.value; i++) {
    if (props.items[i]) {
      items.push({
        data: props.items[i],
        index: i
      })
    }
  }
  return items
})

// 节流处理滚动事件
const handleScroll = throttle((event: Event) => {
  const target = event.target as HTMLElement
  scrollTop.value = target.scrollTop
  
  emit('scroll', scrollTop.value)

  // 检查是否需要加载更多
  if (props.infiniteScroll && !props.loading) {
    const scrollHeight = target.scrollHeight
    const clientHeight = target.clientHeight
    const currentScrollTop = target.scrollTop

    if (scrollHeight - clientHeight - currentScrollTop <= props.threshold) {
      emit('loadMore')
    }
  }

  // 触发可见项目事件
  visibleItems.value.forEach(item => {
    emit('itemVisible', item.data, item.index)
  })
}, 16) // 约60fps

// 滚动到指定位置
const scrollTo = (index: number) => {
  if (!containerRef.value) return
  
  const targetScrollTop = index * props.itemHeight
  containerRef.value.scrollTop = targetScrollTop
  scrollTop.value = targetScrollTop
}

// 滚动到顶部
const scrollToTop = () => {
  scrollTo(0)
}

// 滚动到底部
const scrollToBottom = () => {
  scrollTo(props.items.length - 1)
}

// 获取项目键
const getItemKey = (item: any) => {
  if (typeof props.getItemKey === 'function') {
    return props.getItemKey(item)
  }
  return item.id || item.key || Math.random()
}

// 监听数据变化，重置滚动位置
watch(() => props.items.length, (newLength, oldLength) => {
  // 如果数据长度发生变化，可能需要调整滚动位置
  if (newLength < oldLength && scrollTop.value > 0) {
    nextTick(() => {
      const maxScrollTop = Math.max(0, totalHeight.value - props.containerHeight)
      if (scrollTop.value > maxScrollTop) {
        scrollTo(Math.floor(maxScrollTop / props.itemHeight))
      }
    })
  }
})

// 暴露方法给父组件
defineExpose({
  scrollTo,
  scrollToTop,
  scrollToBottom,
  getVisibleRange: () => ({ start: startIndex.value, end: endIndex.value })
})

onMounted(() => {
  // 初始化时触发一次可见项目事件
  nextTick(() => {
    visibleItems.value.forEach(item => {
      emit('itemVisible', item.data, item.index)
    })
  })
})
</script>

<style scoped>
.virtual-scroll-container {
  position: relative;
  overflow-y: auto;
  overflow-x: hidden;
}

.virtual-scroll-spacer {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  pointer-events: none;
}

.virtual-scroll-content {
  position: absolute;
  width: 100%;
}

.virtual-scroll-item {
  display: flex;
  align-items: center;
  box-sizing: border-box;
}

.virtual-scroll-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--el-color-info);
  font-size: 14px;
}

/* 滚动条样式 */
.virtual-scroll-container::-webkit-scrollbar {
  width: 6px;
}

.virtual-scroll-container::-webkit-scrollbar-track {
  background: var(--el-fill-color-lighter);
  border-radius: 3px;
}

.virtual-scroll-container::-webkit-scrollbar-thumb {
  background: var(--el-border-color-darker);
  border-radius: 3px;
}

.virtual-scroll-container::-webkit-scrollbar-thumb:hover {
  background: var(--el-border-color-dark);
}
</style>