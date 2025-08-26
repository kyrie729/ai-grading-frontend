import { ref, onMounted, onUnmounted } from 'vue'

export interface TouchOptions {
  // 触摸开始回调
  onTouchStart?: (event: TouchEvent) => void
  // 触摸移动回调
  onTouchMove?: (event: TouchEvent) => void
  // 触摸结束回调
  onTouchEnd?: (event: TouchEvent) => void
  // 滑动回调
  onSwipe?: (direction: 'left' | 'right' | 'up' | 'down', distance: number) => void
  // 长按回调
  onLongPress?: (event: TouchEvent) => void
  // 双击回调
  onDoubleTap?: (event: TouchEvent) => void
  // 最小滑动距离
  minSwipeDistance?: number
  // 长按时间
  longPressDelay?: number
  // 双击间隔时间
  doubleTapDelay?: number
}

export function useTouch(element: HTMLElement | null, options: TouchOptions = {}) {
  const {
    onTouchStart,
    onTouchMove,
    onTouchEnd,
    onSwipe,
    onLongPress,
    onDoubleTap,
    minSwipeDistance = 50,
    longPressDelay = 500,
    doubleTapDelay = 300
  } = options

  const touchStartX = ref(0)
  const touchStartY = ref(0)
  const touchStartTime = ref(0)
  const lastTapTime = ref(0)
  const longPressTimer = ref<number | null>(null)

  const handleTouchStart = (event: TouchEvent) => {
    const touch = event.touches[0]
    touchStartX.value = touch.clientX
    touchStartY.value = touch.clientY
    touchStartTime.value = Date.now()

    // 长按检测
    if (onLongPress) {
      longPressTimer.value = window.setTimeout(() => {
        onLongPress(event)
      }, longPressDelay)
    }

    onTouchStart?.(event)
  }

  const handleTouchMove = (event: TouchEvent) => {
    // 移动时取消长按
    if (longPressTimer.value) {
      clearTimeout(longPressTimer.value)
      longPressTimer.value = null
    }

    onTouchMove?.(event)
  }

  const handleTouchEnd = (event: TouchEvent) => {
    const touch = event.changedTouches[0]
    const touchEndX = touch.clientX
    const touchEndY = touch.clientY
    const touchEndTime = Date.now()

    // 清除长按定时器
    if (longPressTimer.value) {
      clearTimeout(longPressTimer.value)
      longPressTimer.value = null
    }

    // 计算滑动距离和方向
    const deltaX = touchEndX - touchStartX.value
    const deltaY = touchEndY - touchStartY.value
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY)

    // 滑动检测
    if (onSwipe && distance >= minSwipeDistance) {
      const absDeltaX = Math.abs(deltaX)
      const absDeltaY = Math.abs(deltaY)

      if (absDeltaX > absDeltaY) {
        // 水平滑动
        const direction = deltaX > 0 ? 'right' : 'left'
        onSwipe(direction, distance)
      } else {
        // 垂直滑动
        const direction = deltaY > 0 ? 'down' : 'up'
        onSwipe(direction, distance)
      }
    }

    // 双击检测
    if (onDoubleTap && distance < minSwipeDistance) {
      const currentTime = touchEndTime
      if (currentTime - lastTapTime.value < doubleTapDelay) {
        onDoubleTap(event)
      }
      lastTapTime.value = currentTime
    }

    onTouchEnd?.(event)
  }

  const addTouchListeners = () => {
    if (!element) return

    element.addEventListener('touchstart', handleTouchStart, { passive: false })
    element.addEventListener('touchmove', handleTouchMove, { passive: false })
    element.addEventListener('touchend', handleTouchEnd, { passive: false })
  }

  const removeTouchListeners = () => {
    if (!element) return

    element.removeEventListener('touchstart', handleTouchStart)
    element.removeEventListener('touchmove', handleTouchMove)
    element.removeEventListener('touchend', handleTouchEnd)
  }

  onMounted(() => {
    addTouchListeners()
  })

  onUnmounted(() => {
    removeTouchListeners()
    if (longPressTimer.value) {
      clearTimeout(longPressTimer.value)
    }
  })

  return {
    addTouchListeners,
    removeTouchListeners
  }
}

// 移动端优化工具函数
export function useMobileOptimization() {
  // 防止移动端双击缩放
  const preventDoubleClickZoom = () => {
    let lastTouchEnd = 0
    document.addEventListener('touchend', (event) => {
      const now = Date.now()
      if (now - lastTouchEnd <= 300) {
        event.preventDefault()
      }
      lastTouchEnd = now
    }, false)
  }

  // 防止移动端长按选择文本
  const preventTextSelection = () => {
    document.addEventListener('selectstart', (event) => {
      if ((event.target as HTMLElement).tagName !== 'INPUT' && 
          (event.target as HTMLElement).tagName !== 'TEXTAREA') {
        event.preventDefault()
      }
    })
  }

  // 优化移动端滚动
  const optimizeScrolling = () => {
    // 添加 -webkit-overflow-scrolling: touch 样式
    const style = document.createElement('style')
    style.textContent = `
      .mobile-scroll {
        -webkit-overflow-scrolling: touch;
        overflow-scrolling: touch;
      }
    `
    document.head.appendChild(style)
  }

  // 设置视口
  const setViewport = () => {
    let viewport = document.querySelector('meta[name=viewport]')
    if (!viewport) {
      viewport = document.createElement('meta')
      viewport.setAttribute('name', 'viewport')
      document.head.appendChild(viewport)
    }
    viewport.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no')
  }

  return {
    preventDoubleClickZoom,
    preventTextSelection,
    optimizeScrolling,
    setViewport
  }
}