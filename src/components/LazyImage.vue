<template>
  <div
    ref="containerRef"
    class="lazy-image-container"
    :class="{ 'lazy-image-loading': isLoading }"
    :style="containerStyle"
  >
    <!-- 占位符 -->
    <div
      v-if="isLoading || hasError"
      class="lazy-image-placeholder"
      :style="placeholderStyle"
    >
      <!-- 加载中状态 -->
      <div v-if="isLoading" class="lazy-image-loading-content">
        <el-icon class="lazy-image-loading-icon">
          <Loading />
        </el-icon>
        <span v-if="showLoadingText" class="lazy-image-loading-text">
          {{ loadingText }}
        </span>
      </div>

      <!-- 错误状态 -->
      <div v-else-if="hasError" class="lazy-image-error-content">
        <el-icon class="lazy-image-error-icon">
          <Picture />
        </el-icon>
        <span v-if="showErrorText" class="lazy-image-error-text">
          {{ errorText }}
        </span>
        <el-button
          v-if="showRetry"
          size="small"
          type="primary"
          @click="retry"
        >
          重试
        </el-button>
      </div>

      <!-- 自定义占位符 -->
      <slot v-else name="placeholder"></slot>
    </div>

    <!-- 实际图片 -->
    <img
      v-show="isLoaded && !hasError"
      ref="imageRef"
      class="lazy-image"
      :src="currentSrc"
      :alt="alt"
      :style="imageStyle"
      @load="handleLoad"
      @error="handleError"
    />

    <!-- 进度条 -->
    <div
      v-if="showProgress && isLoading && progress > 0"
      class="lazy-image-progress"
    >
      <el-progress
        :percentage="progress"
        :show-text="false"
        :stroke-width="2"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { Loading, Picture } from '@element-plus/icons-vue'

interface LazyImageProps {
  // 图片源
  src: string
  // 替代文本
  alt?: string
  // 占位符图片
  placeholder?: string
  // 容器宽度
  width?: string | number
  // 容器高度
  height?: string | number
  // 图片适应方式
  fit?: 'fill' | 'contain' | 'cover' | 'none' | 'scale-down'
  // 是否启用懒加载
  lazy?: boolean
  // 懒加载阈值（距离视口多少像素时开始加载）
  threshold?: number
  // 加载文本
  loadingText?: string
  // 错误文本
  errorText?: string
  // 是否显示加载文本
  showLoadingText?: boolean
  // 是否显示错误文本
  showErrorText?: boolean
  // 是否显示重试按钮
  showRetry?: boolean
  // 是否显示加载进度
  showProgress?: boolean
  // 是否启用图片压缩
  compress?: boolean
  // 压缩质量 (0-1)
  quality?: number
  // 最大宽度（压缩时使用）
  maxWidth?: number
  // 最大高度（压缩时使用）
  maxHeight?: number
  // 预加载策略
  preload?: 'none' | 'metadata' | 'auto'
}

interface LazyImageEmits {
  (e: 'load', event: Event): void
  (e: 'error', event: Event): void
  (e: 'progress', progress: number): void
}

const props = withDefaults(defineProps<LazyImageProps>(), {
  alt: '',
  fit: 'cover',
  lazy: true,
  threshold: 100,
  loadingText: '加载中...',
  errorText: '加载失败',
  showLoadingText: true,
  showErrorText: true,
  showRetry: true,
  showProgress: false,
  compress: false,
  quality: 0.8,
  maxWidth: 1920,
  maxHeight: 1080,
  preload: 'none'
})

const emit = defineEmits<LazyImageEmits>()

// 引用
const containerRef = ref<HTMLElement>()
const imageRef = ref<HTMLImageElement>()

// 状态
const isLoading = ref(false)
const isLoaded = ref(false)
const hasError = ref(false)
const progress = ref(0)
const currentSrc = ref('')

// 观察器
let intersectionObserver: IntersectionObserver | null = null

// 容器样式
const containerStyle = computed(() => ({
  width: typeof props.width === 'number' ? `${props.width}px` : props.width,
  height: typeof props.height === 'number' ? `${props.height}px` : props.height,
  position: 'relative' as const,
  overflow: 'hidden' as const
}))

// 占位符样式
const placeholderStyle = computed(() => ({
  width: '100%',
  height: '100%',
  display: 'flex' as const,
  flexDirection: 'column' as const,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  backgroundColor: 'var(--el-fill-color-lighter)',
  color: 'var(--el-text-color-placeholder)'
}))

// 图片样式
const imageStyle = computed(() => ({
  width: '100%',
  height: '100%',
  objectFit: props.fit,
  transition: 'opacity 0.3s ease'
}))

// 压缩图片
const compressImage = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const img = new Image()

    img.onload = () => {
      // 计算压缩后的尺寸
      let { width, height } = img
      const maxWidth = props.maxWidth
      const maxHeight = props.maxHeight

      if (width > maxWidth || height > maxHeight) {
        const ratio = Math.min(maxWidth / width, maxHeight / height)
        width *= ratio
        height *= ratio
      }

      canvas.width = width
      canvas.height = height

      // 绘制图片
      ctx?.drawImage(img, 0, 0, width, height)

      // 转换为blob
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(URL.createObjectURL(blob))
          } else {
            reject(new Error('压缩失败'))
          }
        },
        'image/jpeg',
        props.quality
      )
    }

    img.onerror = reject
    img.src = props.src
  })
}

// 加载图片
const loadImage = async () => {
  if (isLoading.value || isLoaded.value) return

  isLoading.value = true
  hasError.value = false
  progress.value = 0

  try {
    let src = props.src

    // 如果启用压缩且是本地文件
    if (props.compress && props.src.startsWith('blob:')) {
      src = await compressImage(new File([], ''))
    }

    // 创建新的图片对象来预加载
    const img = new Image()
    
    // 设置预加载策略
    if (props.preload !== 'none') {
      img.loading = props.preload === 'auto' ? 'eager' : 'lazy'
    }

    // 模拟加载进度（实际情况下可能需要使用fetch来获取真实进度）
    if (props.showProgress) {
      const progressInterval = setInterval(() => {
        if (progress.value < 90) {
          progress.value += Math.random() * 20
          emit('progress', progress.value)
        } else {
          clearInterval(progressInterval)
        }
      }, 100)
    }

    img.onload = () => {
      currentSrc.value = src
      progress.value = 100
      isLoading.value = false
      isLoaded.value = true
      
      nextTick(() => {
        if (imageRef.value) {
          emit('load', new Event('load'))
        }
      })
    }

    img.onerror = (event) => {
      isLoading.value = false
      hasError.value = true
      progress.value = 0
      emit('error', event as Event)
    }

    img.src = src
  } catch (error) {
    isLoading.value = false
    hasError.value = true
    progress.value = 0
    emit('error', new Event('error'))
  }
}

// 重试加载
const retry = () => {
  isLoaded.value = false
  hasError.value = false
  loadImage()
}

// 处理图片加载完成
const handleLoad = (event: Event) => {
  emit('load', event)
}

// 处理图片加载错误
const handleError = (event: Event) => {
  hasError.value = true
  isLoading.value = false
  emit('error', event)
}

// 初始化交叉观察器
const initIntersectionObserver = () => {
  if (!props.lazy || !containerRef.value) return

  intersectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          loadImage()
          intersectionObserver?.unobserve(entry.target)
        }
      })
    },
    {
      rootMargin: `${props.threshold}px`
    }
  )

  intersectionObserver.observe(containerRef.value)
}

// 监听src变化
watch(() => props.src, () => {
  isLoaded.value = false
  hasError.value = false
  currentSrc.value = ''
  
  if (props.lazy) {
    initIntersectionObserver()
  } else {
    loadImage()
  }
})

onMounted(() => {
  if (props.lazy) {
    initIntersectionObserver()
  } else {
    loadImage()
  }
})

onUnmounted(() => {
  intersectionObserver?.disconnect()
  
  // 清理blob URL
  if (currentSrc.value.startsWith('blob:')) {
    URL.revokeObjectURL(currentSrc.value)
  }
})

// 暴露方法给父组件
defineExpose({
  retry,
  reload: () => {
    isLoaded.value = false
    loadImage()
  }
})
</script>

<style scoped>
.lazy-image-container {
  display: inline-block;
  border-radius: 4px;
  overflow: hidden;
}

.lazy-image-loading {
  background-color: var(--el-fill-color-lighter);
}

.lazy-image-placeholder {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}

.lazy-image-loading-content,
.lazy-image-error-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.lazy-image-loading-icon,
.lazy-image-error-icon {
  font-size: 24px;
  color: var(--el-text-color-placeholder);
}

.lazy-image-loading-text,
.lazy-image-error-text {
  font-size: 12px;
  color: var(--el-text-color-placeholder);
}

.lazy-image {
  display: block;
  border-radius: inherit;
}

.lazy-image-progress {
  position: absolute;
  bottom: 8px;
  left: 8px;
  right: 8px;
}

/* 加载动画 */
.lazy-image-loading-icon {
  animation: lazy-image-spin 1s linear infinite;
}

@keyframes lazy-image-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .lazy-image-loading-icon,
  .lazy-image-error-icon {
    font-size: 20px;
  }
  
  .lazy-image-loading-text,
  .lazy-image-error-text {
    font-size: 11px;
  }
}
</style>