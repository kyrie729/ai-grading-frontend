import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import type { 
  Assignment, 
  CreateAssignmentParams,
  FileInfo,
  UploadProgress,
  ApiResponse 
} from '@/types'
import { AssignmentType, AssignmentStatus } from '@/types'
import * as uploadApi from '@/api/upload'

export const useUploadStore = defineStore('upload', () => {
  // 状态
  const assignments = ref<Assignment[]>([])
  const currentAssignment = ref<Assignment | null>(null)
  const uploadProgress = ref<Record<string, UploadProgress>>({})
  const isUploading = ref(false)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  // 计算属性
  const totalProgress = computed(() => {
    const progresses = Object.values(uploadProgress.value)
    if (progresses.length === 0) return 0
    
    const totalPercentage = progresses.reduce((sum, progress) => sum + progress.progress, 0)
    return Math.round(totalPercentage / progresses.length)
  })

  const hasActiveUploads = computed(() => {
    return Object.values(uploadProgress.value).some(
      progress => progress.status === 'uploading' || progress.status === 'pending'
    )
  })

  const completedUploads = computed(() => {
    return Object.values(uploadProgress.value).filter(
      progress => progress.status === 'completed'
    ).length
  })

  const failedUploads = computed(() => {
    return Object.values(uploadProgress.value).filter(
      progress => progress.status === 'failed'
    )
  })

  // 操作方法
  async function createAssignment(params: CreateAssignmentParams): Promise<Assignment | null> {
    try {
      isLoading.value = true
      error.value = null

      const assignment: Assignment = {
        id: generateId(),
        title: params.title,
        type: params.type,
        description: params.description,
        maxScore: params.maxScore,
        classId: params.classId,
        teacherId: 'current-teacher', // 实际应用中从用户状态获取
        files: [],
        status: AssignmentStatus.UPLOADING,
        createdAt: new Date()
      }

      assignments.value.unshift(assignment)
      currentAssignment.value = assignment
      
      return assignment
    } catch (err) {
      error.value = err instanceof Error ? err.message : '创建作业失败'
      ElMessage.error(error.value)
      return null
    } finally {
      isLoading.value = false
    }
  }

  // 添加扫描文件到当前作业
  function addScannedFiles(files: FileInfo[]) {
    if (!currentAssignment.value) {
      ElMessage.warning('请先创建或选择一个作业')
      return
    }

    // 将扫描的文件添加到当前作业
    files.forEach(fileInfo => {
      // 添加到上传进度中
      const fileId = generateId()
      uploadProgress.value[fileId] = {
        fileId,
        fileName: fileInfo.name,
        progress: 100, // 扫描文件已存在，进度为100%
        status: 'completed'
      }
    })

    ElMessage.success(`成功添加 ${files.length} 个扫描文件`)
  }

  async function uploadFiles(assignmentId: string, files: File[]): Promise<boolean> {
    try {
      isUploading.value = true
      error.value = null

      // 初始化上传进度
      files.forEach(file => {
        const fileId = generateId()
        uploadProgress.value[fileId] = {
          fileId,
          fileName: file.name,
          progress: 0,
          status: 'pending'
        }
      })

      // 模拟文件上传过程
      const uploadPromises = files.map(async (file, index) => {
        const fileId = Object.keys(uploadProgress.value)[Object.keys(uploadProgress.value).length - files.length + index]
        
        try {
          uploadProgress.value[fileId].status = 'uploading'
          
          // 模拟上传进度
          for (let progress = 0; progress <= 100; progress += 10) {
            uploadProgress.value[fileId].progress = progress
            await new Promise(resolve => setTimeout(resolve, 100))
          }
          
          uploadProgress.value[fileId].status = 'completed'
          return true
        } catch (err) {
          uploadProgress.value[fileId].status = 'failed'
          uploadProgress.value[fileId].errorMessage = err instanceof Error ? err.message : '上传失败'
          return false
        }
      })

      const results = await Promise.all(uploadPromises)
      const successCount = results.filter(Boolean).length

      // 更新作业状态
      const assignment = assignments.value.find(a => a.id === assignmentId)
      if (assignment) {
        assignment.status = successCount === files.length ? AssignmentStatus.UPLOADED : AssignmentStatus.UPLOADING
        assignment.updatedAt = new Date()
        
        // 添加成功上传的文件到作业
        const successFiles = files.filter((_, index) => results[index])
        assignment.files.push(...successFiles)
      }

      if (successCount > 0) {
        ElMessage.success(`成功上传 ${successCount} 个文件`)
      }
      
      if (successCount < files.length) {
        ElMessage.warning(`${files.length - successCount} 个文件上传失败`)
      }

      return successCount === files.length
    } catch (err) {
      error.value = err instanceof Error ? err.message : '上传失败'
      ElMessage.error(error.value)
      return false
    } finally {
      isUploading.value = false
    }
  }

  async function uploadStandardAnswer(assignmentId: string, file: File): Promise<boolean> {
    try {
      const assignment = assignments.value.find(a => a.id === assignmentId)
      if (!assignment) {
        throw new Error('作业不存在')
      }

      // 模拟上传标准答案
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      assignment.standardAnswer = file
      assignment.updatedAt = new Date()
      
      ElMessage.success('标准答案上传成功')
      return true
    } catch (err) {
      error.value = err instanceof Error ? err.message : '标准答案上传失败'
      ElMessage.error(error.value)
      return false
    }
  }

  async function deleteAssignment(assignmentId: string): Promise<boolean> {
    try {
      const index = assignments.value.findIndex(a => a.id === assignmentId)
      if (index === -1) {
        throw new Error('作业不存在')
      }

      assignments.value.splice(index, 1)
      
      if (currentAssignment.value?.id === assignmentId) {
        currentAssignment.value = null
      }

      // 清理相关的上传进度
      Object.keys(uploadProgress.value).forEach(key => {
        delete uploadProgress.value[key]
      })

      ElMessage.success('作业删除成功')
      return true
    } catch (err) {
      error.value = err instanceof Error ? err.message : '删除作业失败'
      ElMessage.error(error.value)
      return false
    }
  }

  function clearUploadProgress() {
    uploadProgress.value = {}
  }

  function setCurrentAssignment(assignment: Assignment | null) {
    currentAssignment.value = assignment
  }

  function updateAssignmentStatus(assignmentId: string, status: AssignmentStatus) {
    const assignment = assignments.value.find(a => a.id === assignmentId)
    if (assignment) {
      assignment.status = status
      assignment.updatedAt = new Date()
    }
  }

  async function fetchAssignments() {
    // 模拟从服务器获取作业列表
    // 实际应用中这里应该调用API获取数据
    try {
      // 这里可以添加实际的API调用
      // const response = await uploadApi.getAssignments()
      // assignments.value = response.data
    } catch (err) {
      error.value = err instanceof Error ? err.message : '获取作业列表失败'
      ElMessage.error(error.value)
    }
  }

  // 工具函数
  function generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2)
  }

  return {
    // 状态
    assignments,
    currentAssignment,
    uploadProgress,
    isUploading,
    isLoading,
    error,
    
    // 计算属性
    totalProgress,
    hasActiveUploads,
    completedUploads,
    failedUploads,
    
    // 方法
    createAssignment,
    addScannedFiles,
    uploadFiles,
    uploadStandardAnswer,
    deleteAssignment,
    clearUploadProgress,
    setCurrentAssignment,
    updateAssignmentStatus,
    fetchAssignments
  }
})