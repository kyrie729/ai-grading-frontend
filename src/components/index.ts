/**
 * 组件统一导出
 */

// 布局组件
export { default as MainLayout } from '@/layouts/MainLayout.vue'

// 公共组件
export { default as FileUploader } from './FileUploader.vue'
export { default as ProgressBar } from './ProgressBar.vue'
export { default as DataTable } from './DataTable.vue'
export { default as ImageAnnotation } from './ImageAnnotation.vue'
export { default as ReportPreview } from './ReportPreview.vue'
export { default as AnalyticsFilter } from './AnalyticsFilter.vue'
export { default as DataExport } from './DataExport.vue'

// Suggestion components
export { default as SuggestionCard } from './SuggestionCard.vue'
export { default as SuggestionFilter } from './SuggestionFilter.vue'
export { default as ParentReportCard } from './ParentReportCard.vue'

// Chart components
export { default as ScoreDistributionChart } from './charts/ScoreDistributionChart.vue'
export { default as TrendChart } from './charts/TrendChart.vue'
export { default as KnowledgePointChart } from './charts/KnowledgePointChart.vue'

// 性能优化组件
export { default as VirtualScroll } from './VirtualScroll.vue'
export { default as VirtualTable } from './VirtualTable.vue'
export { default as LazyImage } from './LazyImage.vue'
export { default as ErrorBoundary } from './ErrorBoundary.vue'

// 组件类型定义
export type { FileInfo } from '@/types'