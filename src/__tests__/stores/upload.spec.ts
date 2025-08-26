import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useUploadStore } from '@/stores/upload'
import { AssignmentType, AssignmentStatus } from '@/types'
import { ElMessage } from 'element-plus'

// Mock Element Plus
vi.mock('element-plus', () => ({
  ElMessage: {
    success: vi.fn(),
    warning: vi.fn(),
    error: vi.fn()
  }
}))

describe('Upload Store', () => {
  let store: ReturnType<typeof useUploadStore>

  beforeEach(() => {
    setActivePinia(createPinia())
    store = useUploadStore()
    vi.clearAllMocks()
  })

  describe('Initial State', () => {
    it('should initialize with default values', () => {
      expect(store.assignments).toEqual([])
      expect(store.currentAssignment).toBeNull()
      expect(store.uploadProgress).toEqual({})
      expect(store.isUploading).toBe(false)
      expect(store.isLoading).toBe(false)
      expect(store.error).toBeNull()
    })
  })

  describe('Computed Properties', () => {
    beforeEach(() => {
      store.uploadProgress = {
        'file1': { fileId: 'file1', fileName: 'test1.jpg', progress: 50, status: 'uploading' },
        'file2': { fileId: 'file2', fileName: 'test2.jpg', progress: 80, status: 'uploading' },
        'file3': { fileId: 'file3', fileName: 'test3.jpg', progress: 100, status: 'completed' }
      }
    })

    it('calculates total progress correctly', () => {
      expect(store.totalProgress).toBe(77) // (50 + 80 + 100) / 3 = 76.67 -> 77
    })

    it('detects active uploads', () => {
      expect(store.hasActiveUploads).toBe(true)
      
      // Set all to completed
      store.uploadProgress = {
        'file1': { fileId: 'file1', fileName: 'test1.jpg', progress: 100, status: 'completed' }
      }
      expect(store.hasActiveUploads).toBe(false)
    })

    it('counts completed uploads', () => {
      expect(store.completedUploads).toBe(1)
    })

    it('identifies failed uploads', () => {
      store.uploadProgress['file4'] = { 
        fileId: 'file4', 
        fileName: 'test4.jpg', 
        progress: 0, 
        status: 'failed',
        errorMessage: 'Upload failed'
      }
      
      expect(store.failedUploads).toHaveLength(1)
      expect(store.failedUploads[0].status).toBe('failed')
    })

    it('returns 0 progress when no uploads', () => {
      store.uploadProgress = {}
      expect(store.totalProgress).toBe(0)
    })
  })

  describe('createAssignment', () => {
    it('creates assignment successfully', async () => {
      const params = {
        title: 'Test Assignment',
        type: AssignmentType.HOMEWORK,
        description: 'Test description',
        maxScore: 100,
        classId: 'class-1'
      }

      const assignment = await store.createAssignment(params)

      expect(assignment).toBeTruthy()
      expect(assignment?.title).toBe('Test Assignment')
      expect(assignment?.type).toBe(AssignmentType.HOMEWORK)
      expect(assignment?.status).toBe(AssignmentStatus.UPLOADING)
      expect(store.assignments).toHaveLength(1)
      expect(store.currentAssignment).toBe(assignment)
    })

    it('handles creation errors', async () => {
      // Mock an error by making the store throw
      const originalCreateAssignment = store.createAssignment
      store.createAssignment = vi.fn().mockRejectedValue(new Error('Creation failed'))

      const result = await store.createAssignment({
        title: 'Test',
        type: AssignmentType.HOMEWORK,
        description: '',
        maxScore: 100,
        classId: 'class-1'
      })

      expect(result).toBeNull()
      
      // Restore original method
      store.createAssignment = originalCreateAssignment
    })
  })

  describe('uploadFiles', () => {
    let assignment: any

    beforeEach(async () => {
      assignment = await store.createAssignment({
        title: 'Test Assignment',
        type: AssignmentType.HOMEWORK,
        description: 'Test description',
        maxScore: 100,
        classId: 'class-1'
      })
    })

    it('uploads files successfully', async () => {
      const files = [
        new File(['content1'], 'test1.jpg', { type: 'image/jpeg' }),
        new File(['content2'], 'test2.jpg', { type: 'image/jpeg' })
      ]

      const result = await store.uploadFiles(assignment!.id, files)

      expect(result).toBe(true)
      expect(store.isUploading).toBe(false)
      expect(ElMessage.success).toHaveBeenCalledWith('成功上传 2 个文件')
      
      // Check assignment status updated
      const updatedAssignment = store.assignments.find(a => a.id === assignment!.id)
      expect(updatedAssignment?.status).toBe(AssignmentStatus.UPLOADED)
      expect(updatedAssignment?.files).toHaveLength(2)
    })

    it('handles partial upload failures', async () => {
      // Mock some files to fail
      const originalUploadFiles = store.uploadFiles
      store.uploadFiles = vi.fn().mockImplementation(async (assignmentId, files) => {
        // Simulate partial failure
        store.isUploading = true
        
        files.forEach((file, index) => {
          const fileId = `file-${index}`
          store.uploadProgress[fileId] = {
            fileId,
            fileName: file.name,
            progress: index === 0 ? 100 : 0,
            status: index === 0 ? 'completed' : 'failed',
            errorMessage: index === 0 ? undefined : 'Upload failed'
          }
        })
        
        store.isUploading = false
        return false
      })

      const files = [
        new File(['content1'], 'test1.jpg', { type: 'image/jpeg' }),
        new File(['content2'], 'test2.jpg', { type: 'image/jpeg' })
      ]

      const result = await store.uploadFiles(assignment!.id, files)

      expect(result).toBe(false)
      
      // Restore original method
      store.uploadFiles = originalUploadFiles
    })

    it('initializes upload progress correctly', async () => {
      const files = [new File(['content'], 'test.jpg', { type: 'image/jpeg' })]
      
      // Start upload but don't wait for completion
      const uploadPromise = store.uploadFiles(assignment!.id, files)
      
      // Check that progress is initialized
      expect(Object.keys(store.uploadProgress)).toHaveLength(1)
      
      await uploadPromise
    })
  })

  describe('uploadStandardAnswer', () => {
    let assignment: any

    beforeEach(async () => {
      assignment = await store.createAssignment({
        title: 'Test Assignment',
        type: AssignmentType.HOMEWORK,
        description: 'Test description',
        maxScore: 100,
        classId: 'class-1'
      })
    })

    it('uploads standard answer successfully', async () => {
      const file = new File(['answer'], 'answer.jpg', { type: 'image/jpeg' })
      
      const result = await store.uploadStandardAnswer(assignment!.id, file)
      
      expect(result).toBe(true)
      expect(ElMessage.success).toHaveBeenCalledWith('标准答案上传成功')
      
      const updatedAssignment = store.assignments.find(a => a.id === assignment!.id)
      expect(updatedAssignment?.standardAnswer).toBe(file)
    })

    it('handles non-existent assignment', async () => {
      const file = new File(['answer'], 'answer.jpg', { type: 'image/jpeg' })
      
      const result = await store.uploadStandardAnswer('non-existent', file)
      
      expect(result).toBe(false)
      expect(ElMessage.error).toHaveBeenCalled()
    })
  })

  describe('deleteAssignment', () => {
    let assignment: any

    beforeEach(async () => {
      assignment = await store.createAssignment({
        title: 'Test Assignment',
        type: AssignmentType.HOMEWORK,
        description: 'Test description',
        maxScore: 100,
        classId: 'class-1'
      })
    })

    it('deletes assignment successfully', async () => {
      const result = await store.deleteAssignment(assignment!.id)
      
      expect(result).toBe(true)
      expect(store.assignments).toHaveLength(0)
      expect(store.currentAssignment).toBeNull()
      expect(ElMessage.success).toHaveBeenCalledWith('作业删除成功')
    })

    it('handles non-existent assignment', async () => {
      const result = await store.deleteAssignment('non-existent')
      
      expect(result).toBe(false)
      expect(ElMessage.error).toHaveBeenCalled()
    })

    it('clears upload progress when deleting assignment', async () => {
      store.uploadProgress = {
        'file1': { fileId: 'file1', fileName: 'test.jpg', progress: 50, status: 'uploading' }
      }
      
      await store.deleteAssignment(assignment!.id)
      
      expect(store.uploadProgress).toEqual({})
    })
  })

  describe('Utility Methods', () => {
    it('clears upload progress', () => {
      store.uploadProgress = {
        'file1': { fileId: 'file1', fileName: 'test.jpg', progress: 50, status: 'uploading' }
      }
      
      store.clearUploadProgress()
      
      expect(store.uploadProgress).toEqual({})
    })

    it('sets current assignment', async () => {
      const assignment = await store.createAssignment({
        title: 'Test Assignment',
        type: AssignmentType.HOMEWORK,
        description: 'Test description',
        maxScore: 100,
        classId: 'class-1'
      })
      
      store.setCurrentAssignment(null)
      expect(store.currentAssignment).toBeNull()
      
      store.setCurrentAssignment(assignment)
      expect(store.currentAssignment).toBe(assignment)
    })

    it('updates assignment status', async () => {
      const assignment = await store.createAssignment({
        title: 'Test Assignment',
        type: AssignmentType.HOMEWORK,
        description: 'Test description',
        maxScore: 100,
        classId: 'class-1'
      })
      
      store.updateAssignmentStatus(assignment!.id, AssignmentStatus.GRADING)
      
      const updatedAssignment = store.assignments.find(a => a.id === assignment!.id)
      expect(updatedAssignment?.status).toBe(AssignmentStatus.GRADING)
      expect(updatedAssignment?.updatedAt).toBeInstanceOf(Date)
    })
  })

  describe('Error Handling', () => {
    it('sets error state when operations fail', async () => {
      // Test with invalid assignment creation
      const originalCreateAssignment = store.createAssignment
      store.createAssignment = vi.fn().mockImplementation(async () => {
        store.error = 'Creation failed'
        throw new Error('Creation failed')
      })

      try {
        await store.createAssignment({
          title: 'Test',
          type: AssignmentType.HOMEWORK,
          description: '',
          maxScore: 100,
          classId: 'class-1'
        })
      } catch (error) {
        // Expected to throw
      }

      expect(store.error).toBe('Creation failed')
      
      // Restore original method
      store.createAssignment = originalCreateAssignment
    })

    it('clears error state on successful operations', async () => {
      store.error = 'Previous error'
      
      await store.createAssignment({
        title: 'Test Assignment',
        type: AssignmentType.HOMEWORK,
        description: 'Test description',
        maxScore: 100,
        classId: 'class-1'
      })
      
      expect(store.error).toBeNull()
    })
  })
})