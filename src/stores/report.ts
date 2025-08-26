import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import type { 
  ReportInfo, 
  ReportPreview, 
  GenerateReportParams,
  ReportFormat,
  ReportType,
  CompleteReportData
} from '@/types/report'
import { ReportStatus } from '@/types/report'
import * as reportApi from '@/api/report'

export const useReportStore = defineStore('report', () => {
  // 状态
  const reports = ref<ReportInfo[]>([])
  const currentPreview = ref<ReportPreview | null>(null)
  const selectedReports = ref<string[]>([])
  const isGenerating = ref(false)
  const isDownloading = ref(false)
  const isDeleting = ref(false)
  const downloadProgress = ref<Record<string, number>>({})
  const generateProgress = ref<Record<string, number>>({})
  const completeReportData = ref<CompleteReportData | null>(null)
  const isGeneratingComplete = ref(false)

  // 计算属性
  const pendingReports = computed(() => 
    reports.value.filter(r => r.status === ReportStatus.PENDING)
  )
  
  const generatingReports = computed(() => 
    reports.value.filter(r => r.status === ReportStatus.GENERATING)
  )
  
  const completedReports = computed(() => 
    reports.value.filter(r => r.status === ReportStatus.COMPLETED)
  )
  
  const failedReports = computed(() => 
    reports.value.filter(r => r.status === ReportStatus.FAILED)
  )

  // 操作
  async function loadReports(assignmentId?: string) {
    try {
      const data = await reportApi.getReportList(assignmentId)
      reports.value = data
    } catch (error) {
      console.error('加载报告列表失败:', error)
      throw error
    }
  }

  async function generateReport(params: GenerateReportParams) {
    try {
      isGenerating.value = true
      const report = await reportApi.generateReport(params)
      reports.value.unshift(report)
      
      // 开始监控生成进度
      if (report.status === ReportStatus.GENERATING) {
        monitorReportProgress(report.id)
      }
      
      return report
    } catch (error) {
      console.error('生成报告失败:', error)
      throw error
    } finally {
      isGenerating.value = false
    }
  }

  async function loadReportPreview(assignmentId: string, type: ReportType) {
    try {
      const preview = await reportApi.getReportPreview(assignmentId, type)
      currentPreview.value = preview
      return preview
    } catch (error) {
      console.error('加载报告预览失败:', error)
      throw error
    }
  }

  async function downloadReport(reportId: string) {
    try {
      isDownloading.value = true
      downloadProgress.value[reportId] = 0
      
      const blob = await reportApi.downloadReport(reportId)
      const report = reports.value.find(r => r.id === reportId)
      
      if (report) {
        // 创建下载链接
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `${report.title}.${report.format}`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)
      }
      
      downloadProgress.value[reportId] = 100
    } catch (error) {
      console.error('下载报告失败:', error)
      throw error
    } finally {
      delete downloadProgress.value[reportId]
      isDownloading.value = false
    }
  }

  async function batchDownloadReports(reportIds: string[]) {
    try {
      isDownloading.value = true
      
      const blob = await reportApi.batchDownloadReports(reportIds)
      
      // 创建下载链接
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `批量报告_${new Date().toISOString().split('T')[0]}.zip`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('批量下载报告失败:', error)
      throw error
    } finally {
      isDownloading.value = false
    }
  }

  async function regenerateReport(reportId: string) {
    try {
      const report = await reportApi.regenerateReport(reportId)
      const index = reports.value.findIndex(r => r.id === reportId)
      if (index !== -1) {
        reports.value[index] = report
      }
      
      // 开始监控生成进度
      if (report.status === ReportStatus.GENERATING) {
        monitorReportProgress(report.id)
      }
      
      return report
    } catch (error) {
      console.error('重新生成报告失败:', error)
      throw error
    }
  }

  async function deleteReport(reportId: string) {
    try {
      isDeleting.value = true
      await reportApi.deleteReport(reportId)
      const index = reports.value.findIndex(r => r.id === reportId)
      if (index !== -1) {
        reports.value.splice(index, 1)
      }
    } catch (error) {
      console.error('删除报告失败:', error)
      throw error
    } finally {
      isDeleting.value = false
    }
  }

  // 监控报告生成进度
  function monitorReportProgress(reportId: string) {
    const checkProgress = async () => {
      try {
        const progress = await reportApi.getReportProgress(reportId)
        generateProgress.value[reportId] = progress.progress
        
        // 更新报告状态
        const report = reports.value.find(r => r.id === reportId)
        if (report) {
          if (progress.status === 'completed') {
            report.status = ReportStatus.COMPLETED
            delete generateProgress.value[reportId]
            return
          } else if (progress.status === 'failed') {
            report.status = ReportStatus.FAILED
            report.errorMessage = progress.message
            delete generateProgress.value[reportId]
            return
          }
        }
        
        // 如果还在生成中，继续检查
        if (progress.status === 'generating') {
          setTimeout(checkProgress, 2000)
        }
      } catch (error) {
        console.error('检查报告进度失败:', error)
        delete generateProgress.value[reportId]
      }
    }
    
    checkProgress()
  }

  function toggleReportSelection(reportId: string) {
    const index = selectedReports.value.indexOf(reportId)
    if (index === -1) {
      selectedReports.value.push(reportId)
    } else {
      selectedReports.value.splice(index, 1)
    }
  }

  function selectAllReports() {
    selectedReports.value = completedReports.value.map(r => r.id)
  }

  function clearSelection() {
    selectedReports.value = []
  }

  function updateReportStatus(reportId: string, status: ReportStatus) {
    const report = reports.value.find(r => r.id === reportId)
    if (report) {
      report.status = status
    }
  }

  // 生成完整报告
  async function generateCompleteReport(params: GenerateReportParams) {
    try {
      isGeneratingComplete.value = true
      const data = await reportApi.generateCompleteReport(params)
      completeReportData.value = data
      return data
    } catch (error) {
      console.error('生成完整报告失败:', error)
      throw error
    } finally {
      isGeneratingComplete.value = false
    }
  }

  // 获取完整报告数据
  async function loadCompleteReportData(assignmentId: string, studentId?: string) {
    try {
      const data = await reportApi.getCompleteReportData(assignmentId, studentId || '')
      completeReportData.value = data
      return data
    } catch (error) {
      console.error('加载完整报告数据失败:', error)
      throw error
    }
  }

  return {
    // 状态
    reports,
    currentPreview,
    selectedReports,
    isGenerating,
    isDownloading,
    isDeleting,
    downloadProgress,
    generateProgress,
    completeReportData,
    isGeneratingComplete,
    
    // 计算属性
    pendingReports,
    generatingReports,
    completedReports,
    failedReports,
    
    // 操作
    loadReports,
    generateReport,
    loadReportPreview,
    downloadReport,
    batchDownloadReports,
    regenerateReport,
    deleteReport,
    toggleReportSelection,
    selectAllReports,
    clearSelection,
    updateReportStatus,
    monitorReportProgress,
    generateCompleteReport,
    loadCompleteReportData
  }
})