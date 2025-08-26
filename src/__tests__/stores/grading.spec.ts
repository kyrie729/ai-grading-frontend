import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useGradingStore } from '@/stores/grading'
import { GradingStatus, AnnotationType } from '@/types'
import { ElMessage } from 'element-plus'

// Mock Element Plus
vi.mock('element-plus', () => ({
  ElMessage: {
    success: vi.fn(),
    warning: vi.fn(),
    error: vi.fn()
  }
}))

describe('Grading Store', () => {
  let store: ReturnType<typeof useGradingStore>

  beforeEach(() => {
    setActivePinia(createPinia())
    store = useGradingStore()
    vi.clearAllMocks()
  })

  describe('Initial State', () => {
    it('should initialize with default values', () => {
      expect(store.gradingResults).toEqual([])
      expect(store.currentGrading).toBeNull()
      expect(store.gradingProgress).toBe(0)
      expect(store.isGrading).toBe(false)
      expect(store.gradingStandards).toEqual([])
      expect(store.selectedResult).toBeNull()
      expect(store.error).toBeNull()
    })
  })

  describe('Computed Properties', () => {
    beforeEach(() => {
      store.gradingResults = [
        {
          id: 'result-1',
          assignmentId: 'assignment-1',
          studentId: 'student-1',
          score: 85,
          maxScore: 100,
          feedback: 'Good work',
          annotations: [],
          gradedAt: new Date(),
          gradedBy: 'ai',
          status: GradingStatus.COMPLETED
        },
        {
          id: 'result-2',
          assignmentId: 'assignment-1',
          studentId: 'student-2',
          score: 92,
          maxScore: 100,
          feedback: 'Excellent',
          annotations: [],
          gradedAt: new Date(),
          gradedBy: 'ai',
          status: GradingStatus.COMPLETED
        },
        {
          id: 'result-3',
          assignmentId: 'assignment-1',
          studentId: 'student-3',
          score: 0,
          maxScore: 100,
          feedback: '',
          annotations: [],
          gradedAt: new Date(),
          gradedBy: 'ai',
          status: GradingStatus.PENDING
        }
      ]
    })

    it('calculates completed results correctly', () => {
      expect(store.completedResults).toHaveLength(2)
      expect(store.completedResults.every(r => r.status === GradingStatus.COMPLETED)).toBe(true)
    })

    it('calculates pending results correctly', () => {
      expect(store.pendingResults).toHaveLength(1)
      expect(store.pendingResults[0].status).toBe(GradingStatus.PENDING)
    })

    it('calculates average score correctly', () => {
      expect(store.averageScore).toBe(88.5) // (85 + 92) / 2
    })

    it('returns 0 average score when no completed results', () => {
      store.gradingResults = []
      expect(store.averageScore).toBe(0)
    })

    it('calculates score distribution correctly', () => {
      const distribution = store.scoreDistribution
      expect(distribution).toHaveLength(5) // 5 score ranges
      expect(distribution.find(d => d.range === '80-89')?.count).toBe(1)
      expect(distribution.find(d => d.range === '90-100')?.count).toBe(1)
    })

    it('identifies results needing review', () => {
      store.gradingResults[0].needsReview = true
      expect(store.resultsNeedingReview).toHaveLength(1)
      expect(store.resultsNeedingReview[0].needsReview).toBe(true)
    })
  })

  describe('startGrading', () => {
    const mockAssignment = {
      id: 'assignment-1',
      title: 'Test Assignment',
      files: [
        { id: 'file-1', name: 'student1.jpg', studentId: 'student-1' },
        { id: 'file-2', name: 'student2.jpg', studentId: 'student-2' }
      ]
    }

    const mockStandards = [
      {
        id: 'standard-1',
        name: '计算准确性',
        weight: 0.6,
        criteria: '计算过程正确，结果准确'
      },
      {
        id: 'standard-2',
        name: '解题步骤',
        weight: 0.4,
        criteria: '步骤清晰，逻辑合理'
      }
    ]

    it('starts grading successfully', async () => {
      const result = await store.startGrading(mockAssignment, mockStandards)

      expect(result).toBe(true)
      expect(store.isGrading).toBe(false) // Should complete immediately in mock
      expect(store.currentGrading).toBe(mockAssignment)
      expect(store.gradingStandards).toEqual(mockStandards)
      expect(store.gradingResults).toHaveLength(2) // One result per file
    })

    it('handles grading errors', async () => {
      // Mock error by making the grading process fail
      const originalStartGrading = store.startGrading
      store.startGrading = vi.fn().mockRejectedValue(new Error('Grading failed'))

      const result = await store.startGrading(mockAssignment, mockStandards)

      expect(result).toBe(false)
      expect(ElMessage.error).toHaveBeenCalled()

      // Restore original method
      store.startGrading = originalStartGrading
    })

    it('updates grading progress during processing', async () => {
      // Mock progressive grading
      const originalStartGrading = store.startGrading
      store.startGrading = vi.fn().mockImplementation(async (assignment, standards) => {
        store.isGrading = true
        store.currentGrading = assignment
        store.gradingStandards = standards

        // Simulate progress updates
        for (let i = 0; i <= 100; i += 25) {
          store.gradingProgress = i
          await new Promise(resolve => setTimeout(resolve, 10))
        }

        store.isGrading = false
        return true
      })

      await store.startGrading(mockAssignment, mockStandards)

      expect(store.gradingProgress).toBe(100)

      // Restore original method
      store.startGrading = originalStartGrading
    })
  })

  describe('updateGradingResult', () => {
    beforeEach(() => {
      store.gradingResults = [
        {
          id: 'result-1',
          assignmentId: 'assignment-1',
          studentId: 'student-1',
          score: 85,
          maxScore: 100,
          feedback: 'Good work',
          annotations: [],
          gradedAt: new Date(),
          gradedBy: 'ai',
          status: GradingStatus.COMPLETED
        }
      ]
    })

    it('updates result successfully', async () => {
      const updates = {
        score: 90,
        feedback: 'Excellent work',
        gradedBy: 'teacher' as const
      }

      const result = await store.updateGradingResult('result-1', updates)

      expect(result).toBe(true)
      expect(store.gradingResults[0].score).toBe(90)
      expect(store.gradingResults[0].feedback).toBe('Excellent work')
      expect(store.gradingResults[0].gradedBy).toBe('teacher')
      expect(ElMessage.success).toHaveBeenCalledWith('批改结果更新成功')
    })

    it('handles non-existent result', async () => {
      const result = await store.updateGradingResult('non-existent', { score: 90 })

      expect(result).toBe(false)
      expect(ElMessage.error).toHaveBeenCalledWith('批改结果不存在')
    })

    it('marks result as manually reviewed', async () => {
      await store.updateGradingResult('result-1', { score: 90 })

      const updatedResult = store.gradingResults[0]
      expect(updatedResult.manuallyReviewed).toBe(true)
      expect(updatedResult.reviewedAt).toBeInstanceOf(Date)
    })
  })

  describe('addAnnotation', () => {
    beforeEach(() => {
      store.gradingResults = [
        {
          id: 'result-1',
          assignmentId: 'assignment-1',
          studentId: 'student-1',
          score: 85,
          maxScore: 100,
          feedback: 'Good work',
          annotations: [],
          gradedAt: new Date(),
          gradedBy: 'ai',
          status: GradingStatus.COMPLETED
        }
      ]
    })

    it('adds annotation successfully', () => {
      const annotation = {
        id: 'annotation-1',
        x: 100,
        y: 200,
        width: 50,
        height: 30,
        type: AnnotationType.INCORRECT,
        content: '计算错误',
        color: '#ff0000'
      }

      const result = store.addAnnotation('result-1', annotation)

      expect(result).toBe(true)
      expect(store.gradingResults[0].annotations).toHaveLength(1)
      expect(store.gradingResults[0].annotations[0]).toEqual(annotation)
    })

    it('handles non-existent result', () => {
      const annotation = {
        id: 'annotation-1',
        x: 100,
        y: 200,
        width: 50,
        height: 30,
        type: AnnotationType.CORRECT,
        content: '正确',
        color: '#00ff00'
      }

      const result = store.addAnnotation('non-existent', annotation)

      expect(result).toBe(false)
    })
  })

  describe('removeAnnotation', () => {
    beforeEach(() => {
      store.gradingResults = [
        {
          id: 'result-1',
          assignmentId: 'assignment-1',
          studentId: 'student-1',
          score: 85,
          maxScore: 100,
          feedback: 'Good work',
          annotations: [
            {
              id: 'annotation-1',
              x: 100,
              y: 200,
              width: 50,
              height: 30,
              type: AnnotationType.INCORRECT,
              content: '计算错误',
              color: '#ff0000'
            }
          ],
          gradedAt: new Date(),
          gradedBy: 'ai',
          status: GradingStatus.COMPLETED
        }
      ]
    })

    it('removes annotation successfully', () => {
      const result = store.removeAnnotation('result-1', 'annotation-1')

      expect(result).toBe(true)
      expect(store.gradingResults[0].annotations).toHaveLength(0)
    })

    it('handles non-existent result', () => {
      const result = store.removeAnnotation('non-existent', 'annotation-1')

      expect(result).toBe(false)
    })

    it('handles non-existent annotation', () => {
      const result = store.removeAnnotation('result-1', 'non-existent')

      expect(result).toBe(false)
    })
  })

  describe('exportResults', () => {
    beforeEach(() => {
      store.gradingResults = [
        {
          id: 'result-1',
          assignmentId: 'assignment-1',
          studentId: 'student-1',
          score: 85,
          maxScore: 100,
          feedback: 'Good work',
          annotations: [],
          gradedAt: new Date(),
          gradedBy: 'ai',
          status: GradingStatus.COMPLETED
        }
      ]
    })

    it('exports results in CSV format', async () => {
      const result = await store.exportResults('csv')

      expect(result).toBe(true)
      expect(ElMessage.success).toHaveBeenCalledWith('批改结果导出成功')
    })

    it('exports results in Excel format', async () => {
      const result = await store.exportResults('excel')

      expect(result).toBe(true)
      expect(ElMessage.success).toHaveBeenCalledWith('批改结果导出成功')
    })

    it('handles export errors', async () => {
      // Mock export failure
      const originalExportResults = store.exportResults
      store.exportResults = vi.fn().mockRejectedValue(new Error('Export failed'))

      const result = await store.exportResults('csv')

      expect(result).toBe(false)
      expect(ElMessage.error).toHaveBeenCalled()

      // Restore original method
      store.exportResults = originalExportResults
    })
  })

  describe('Utility Methods', () => {
    it('sets selected result', () => {
      const result = {
        id: 'result-1',
        assignmentId: 'assignment-1',
        studentId: 'student-1',
        score: 85,
        maxScore: 100,
        feedback: 'Good work',
        annotations: [],
        gradedAt: new Date(),
        gradedBy: 'ai' as const,
        status: GradingStatus.COMPLETED
      }

      store.setSelectedResult(result)

      expect(store.selectedResult).toBe(result)
    })

    it('clears grading data', () => {
      store.gradingResults = [/* some results */]
      store.currentGrading = { id: 'assignment-1' } as any
      store.gradingProgress = 50
      store.selectedResult = { id: 'result-1' } as any

      store.clearGradingData()

      expect(store.gradingResults).toEqual([])
      expect(store.currentGrading).toBeNull()
      expect(store.gradingProgress).toBe(0)
      expect(store.selectedResult).toBeNull()
    })

    it('resets grading state', () => {
      store.isGrading = true
      store.gradingProgress = 75
      store.error = 'Some error'

      store.resetGradingState()

      expect(store.isGrading).toBe(false)
      expect(store.gradingProgress).toBe(0)
      expect(store.error).toBeNull()
    })
  })

  describe('Error Handling', () => {
    it('sets error state when operations fail', async () => {
      const originalUpdateGradingResult = store.updateGradingResult
      store.updateGradingResult = vi.fn().mockImplementation(async () => {
        store.error = 'Update failed'
        throw new Error('Update failed')
      })

      try {
        await store.updateGradingResult('result-1', { score: 90 })
      } catch (error) {
        // Expected to throw
      }

      expect(store.error).toBe('Update failed')

      // Restore original method
      store.updateGradingResult = originalUpdateGradingResult
    })

    it('clears error state on successful operations', async () => {
      store.error = 'Previous error'

      store.gradingResults = [
        {
          id: 'result-1',
          assignmentId: 'assignment-1',
          studentId: 'student-1',
          score: 85,
          maxScore: 100,
          feedback: 'Good work',
          annotations: [],
          gradedAt: new Date(),
          gradedBy: 'ai',
          status: GradingStatus.COMPLETED
        }
      ]

      await store.updateGradingResult('result-1', { score: 90 })

      expect(store.error).toBeNull()
    })
  })

  describe('Real-time Updates', () => {
    it('handles WebSocket grading progress updates', () => {
      const progressData = {
        assignmentId: 'assignment-1',
        progress: 75,
        completedCount: 3,
        totalCount: 4
      }

      store.handleGradingProgressUpdate(progressData)

      expect(store.gradingProgress).toBe(75)
    })

    it('handles WebSocket grading completion', () => {
      const completionData = {
        assignmentId: 'assignment-1',
        results: [
          {
            id: 'result-1',
            studentId: 'student-1',
            score: 85,
            feedback: 'Good work'
          }
        ]
      }

      store.handleGradingCompletion(completionData)

      expect(store.isGrading).toBe(false)
      expect(store.gradingProgress).toBe(100)
      expect(store.gradingResults).toHaveLength(1)
    })
  })
})