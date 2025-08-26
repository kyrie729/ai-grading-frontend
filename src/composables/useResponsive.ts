import { ref, computed, onMounted, onUnmounted } from 'vue'

// 断点定义
export const BREAKPOINTS = {
  xs: 480,
  sm: 768,
  md: 992,
  lg: 1200,
  xl: 1920
} as const

export type Breakpoint = keyof typeof BREAKPOINTS

export function useResponsive() {
  const windowWidth = ref(window.innerWidth)
  const windowHeight = ref(window.innerHeight)

  // 更新窗口尺寸
  const updateSize = () => {
    windowWidth.value = window.innerWidth
    windowHeight.value = window.innerHeight
  }

  // 计算当前断点
  const currentBreakpoint = computed<Breakpoint>(() => {
    const width = windowWidth.value
    if (width < BREAKPOINTS.xs) return 'xs'
    if (width < BREAKPOINTS.sm) return 'sm'
    if (width < BREAKPOINTS.md) return 'md'
    if (width < BREAKPOINTS.lg) return 'lg'
    return 'xl'
  })

  // 响应式状态
  const isMobile = computed(() => windowWidth.value < BREAKPOINTS.sm)
  const isTablet = computed(() => windowWidth.value >= BREAKPOINTS.sm && windowWidth.value < BREAKPOINTS.md)
  const isDesktop = computed(() => windowWidth.value >= BREAKPOINTS.md)
  const isSmallScreen = computed(() => windowWidth.value < BREAKPOINTS.md)
  const isLargeScreen = computed(() => windowWidth.value >= BREAKPOINTS.lg)

  // 响应式网格列数
  const getResponsiveSpan = (spans: Partial<Record<Breakpoint, number>>) => {
    const breakpoint = currentBreakpoint.value
    return spans[breakpoint] || spans.md || spans.sm || spans.xs || 24
  }

  // 响应式间距
  const getResponsiveGutter = (gutters: Partial<Record<Breakpoint, number>>) => {
    const breakpoint = currentBreakpoint.value
    return gutters[breakpoint] || gutters.md || gutters.sm || gutters.xs || 16
  }

  // 响应式组件大小
  const getResponsiveSize = (): 'large' | 'default' | 'small' => {
    if (isMobile.value) return 'small'
    if (isTablet.value) return 'default'
    return 'default'
  }

  // 响应式表格配置
  const getResponsiveTableConfig = () => {
    return {
      size: getResponsiveSize(),
      showHeader: !isMobile.value,
      stripe: true,
      border: !isMobile.value,
      fit: true,
      highlightCurrentRow: true,
      maxHeight: isMobile.value ? '60vh' : '70vh'
    }
  }

  // 响应式对话框配置
  const getResponsiveDialogConfig = () => {
    return {
      width: isMobile.value ? '95%' : isTablet.value ? '80%' : '60%',
      fullscreen: isMobile.value,
      destroyOnClose: true,
      closeOnClickModal: !isMobile.value,
      showClose: true
    }
  }

  // 响应式卡片配置
  const getResponsiveCardConfig = () => {
    return {
      shadow: isMobile.value ? 'never' : 'hover',
      bodyStyle: {
        padding: isMobile.value ? '12px' : '20px'
      }
    }
  }

  // 生命周期
  onMounted(() => {
    window.addEventListener('resize', updateSize)
  })

  onUnmounted(() => {
    window.removeEventListener('resize', updateSize)
  })

  return {
    // 窗口尺寸
    windowWidth,
    windowHeight,
    
    // 断点状态
    currentBreakpoint,
    isMobile,
    isTablet,
    isDesktop,
    isSmallScreen,
    isLargeScreen,
    
    // 响应式工具函数
    getResponsiveSpan,
    getResponsiveGutter,
    getResponsiveSize,
    getResponsiveTableConfig,
    getResponsiveDialogConfig,
    getResponsiveCardConfig
  }
}

// 响应式样式工具
export function useResponsiveStyles() {
  const { isMobile, isTablet, isDesktop } = useResponsive()

  const getFlexDirection = () => isMobile.value ? 'column' : 'row'
  const getJustifyContent = () => isMobile.value ? 'center' : 'space-between'
  const getAlignItems = () => isMobile.value ? 'stretch' : 'center'
  const getGap = () => isMobile.value ? '12px' : '16px'
  const getPadding = () => isMobile.value ? '12px' : '20px'
  const getMargin = () => isMobile.value ? '8px' : '16px'

  return {
    getFlexDirection,
    getJustifyContent,
    getAlignItems,
    getGap,
    getPadding,
    getMargin
  }
}