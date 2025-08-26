import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import axios from 'axios'
import * as uploadApi from '@/api/upload'
import type { CreateAssignmentParams } from '@/types'
import { AssignmentType } from '@/types'

// Mock axios
vi.mock('axios')
const mockedAxios = vi.mocked(axios)

describe('Upload API', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('createAssignment', () => {
    it('creates assignment successfully', async () => {
      const mockResponse = {
        data: {
          success: true,
          data: {
            id: 'assignment-1',
            title: 'Test Assignment',
            type: AssignmentType.HOMEWORK,
            status: 'uploading',
            createdAt: '2024-01-01T00:00:00Z'
          }
        }
      }

      mockedAxios.post.mockResolvedValue(mockResponse)

      const params: CreateAssignmentParams = {
        title: 'Test Assignment',
        type: AssignmentType.HOMEWORK,
        description: 'Test description',
        maxScore: 100,
        classId: 'class-1'
      }

      const result = await uploadApi.createAssignment(params)

      expect(mockedAxios.post).toHaveBeenCalledWith('/api/assignments', params)
      expect(result).toEqual(mockResponse.data.data)
    })

    it('handles API errors', async () => {
      const mockError = {
        response: {
          data: {
            success: false,
            message: 'Validation failed'
          }
        }
      }

      mockedAxios.post.mockRejectedValue(mockError)

      const params: CreateAssignmentParams = {
        title: '',
        type: AssignmentType.HOMEWORK,
        description: '',
        maxScore: 100,
        classId: 'class-1'
      }

      await expect(uploadApi.createAssignment(params)).rejects.toThrow()
    })

    it('handles network errors', async () => {
      mockedAxios.post.mockRejectedValue(new Error('Network Error'))

      const params: CreateAssignmentParams = {
        title: 'Test Assignment',
        type: AssignmentType.HOMEWORK,
        description: 'Test description',
        maxScore: 100,
        classId: 'class-1'
      }

      await expect(uploadApi.createAssignment(params)).rejects.toThrow('Network Error')
    })
  })

  describe('uploadFiles', () => {
    it('uploads files successfully', async () => {
      const mockResponse = {
        data: {
          success: true,
          data: {
            uploadId: 'upload-1',
            files: [
              { id: 'file-1', name: 'test1.jpg', url: 'http://example.com/file1.jpg' },
              { id: 'file-2', name: 'test2.jpg', url: 'http://example.com/file2.jpg' }
            ]
          }
        }
      }

      mockedAxios.post.mockResolvedValue(mockResponse)

      const files = [
        new File(['content1'], 'test1.jpg', { type: 'image/jpeg' }),
        new File(['content2'], 'test2.jpg', { type: 'image/jpeg' })
      ]

      const result = await uploadApi.uploadFiles('assignment-1', files)

      expect(mockedAxios.post).toHaveBeenCalledWith(
        '/api/assignments/assignment-1/files',
        expect.any(FormData),
        expect.objectContaining({
          headers: expect.objectContaining({
            'Content-Type': 'multipart/form-data'
          })
        })
      )
      expect(result).toEqual(mockResponse.data.data)
    })

    it('includes progress callback when provided', async () => {
      const mockResponse = {
        data: {
          success: true,
          data: { uploadId: 'upload-1', files: [] }
        }
      }

      mockedAxios.post.mockResolvedValue(mockResponse)

      const files = [new File(['content'], 'test.jpg', { type: 'image/jpeg' })]
      const onProgress = vi.fn()

      await uploadApi.uploadFiles('assignment-1', files, onProgress)

      expect(mockedAxios.post).toHaveBeenCalledWith(
        '/api/assignments/assignment-1/files',
        expect.any(FormData),
        expect.objectContaining({
          onUploadProgress: onProgress
        })
      )
    })

    it('handles upload errors', async () => {
      mockedAxios.post.mockRejectedValue(new Error('Upload failed'))

      const files = [new File(['content'], 'test.jpg', { type: 'image/jpeg' })]

      await expect(uploadApi.uploadFiles('assignment-1', files)).rejects.toThrow('Upload failed')
    })
  })

  describe('uploadStandardAnswer', () => {
    it('uploads standard answer successfully', async () => {
      const mockResponse = {
        data: {
          success: true,
          data: {
            id: 'answer-1',
            name: 'answer.jpg',
            url: 'http://example.com/answer.jpg'
          }
        }
      }

      mockedAxios.post.mockResolvedValue(mockResponse)

      const file = new File(['answer'], 'answer.jpg', { type: 'image/jpeg' })
      const result = await uploadApi.uploadStandardAnswer('assignment-1', file)

      expect(mockedAxios.post).toHaveBeenCalledWith(
        '/api/assignments/assignment-1/standard-answer',
        expect.any(FormData),
        expect.objectContaining({
          headers: expect.objectContaining({
            'Content-Type': 'multipart/form-data'
          })
        })
      )
      expect(result).toEqual(mockResponse.data.data)
    })
  })

  describe('getUploadProgress', () => {
    it('gets upload progress successfully', async () => {
      const mockResponse = {
        data: {
          success: true,
          data: {
            uploadId: 'upload-1',
            progress: 75,
            status: 'uploading',
            completedFiles: 3,
            totalFiles: 4
          }
        }
      }

      mockedAxios.get.mockResolvedValue(mockResponse)

      const result = await uploadApi.getUploadProgress('upload-1')

      expect(mockedAxios.get).toHaveBeenCalledWith('/api/uploads/upload-1/progress')
      expect(result).toEqual(mockResponse.data.data)
    })
  })

  describe('deleteAssignment', () => {
    it('deletes assignment successfully', async () => {
      const mockResponse = {
        data: {
          success: true,
          message: 'Assignment deleted successfully'
        }
      }

      mockedAxios.delete.mockResolvedValue(mockResponse)

      const result = await uploadApi.deleteAssignment('assignment-1')

      expect(mockedAxios.delete).toHaveBeenCalledWith('/api/assignments/assignment-1')
      expect(result).toBe(true)
    })

    it('handles deletion errors', async () => {
      mockedAxios.delete.mockRejectedValue(new Error('Delete failed'))

      await expect(uploadApi.deleteAssignment('assignment-1')).rejects.toThrow('Delete failed')
    })
  })

  describe('getAssignments', () => {
    it('gets assignments list successfully', async () => {
      const mockResponse = {
        data: {
          success: true,
          data: {
            assignments: [
              {
                id: 'assignment-1',
                title: 'Assignment 1',
                type: AssignmentType.HOMEWORK,
                status: 'uploaded'
              },
              {
                id: 'assignment-2',
                title: 'Assignment 2',
                type: AssignmentType.TEST,
                status: 'grading'
              }
            ],
            total: 2,
            page: 1,
            pageSize: 10
          }
        }
      }

      mockedAxios.get.mockResolvedValue(mockResponse)

      const result = await uploadApi.getAssignments({ page: 1, pageSize: 10 })

      expect(mockedAxios.get).toHaveBeenCalledWith('/api/assignments', {
        params: { page: 1, pageSize: 10 }
      })
      expect(result).toEqual(mockResponse.data.data)
    })

    it('includes filters in request', async () => {
      const mockResponse = {
        data: {
          success: true,
          data: { assignments: [], total: 0, page: 1, pageSize: 10 }
        }
      }

      mockedAxios.get.mockResolvedValue(mockResponse)

      await uploadApi.getAssignments({
        page: 1,
        pageSize: 10,
        type: AssignmentType.HOMEWORK,
        status: 'uploaded',
        classId: 'class-1'
      })

      expect(mockedAxios.get).toHaveBeenCalledWith('/api/assignments', {
        params: {
          page: 1,
          pageSize: 10,
          type: AssignmentType.HOMEWORK,
          status: 'uploaded',
          classId: 'class-1'
        }
      })
    })
  })

  describe('getAssignmentDetail', () => {
    it('gets assignment detail successfully', async () => {
      const mockResponse = {
        data: {
          success: true,
          data: {
            id: 'assignment-1',
            title: 'Test Assignment',
            type: AssignmentType.HOMEWORK,
            description: 'Test description',
            files: [
              { id: 'file-1', name: 'test1.jpg', url: 'http://example.com/file1.jpg' }
            ],
            standardAnswer: {
              id: 'answer-1',
              name: 'answer.jpg',
              url: 'http://example.com/answer.jpg'
            }
          }
        }
      }

      mockedAxios.get.mockResolvedValue(mockResponse)

      const result = await uploadApi.getAssignmentDetail('assignment-1')

      expect(mockedAxios.get).toHaveBeenCalledWith('/api/assignments/assignment-1')
      expect(result).toEqual(mockResponse.data.data)
    })
  })

  describe('Error Handling', () => {
    it('handles 401 unauthorized errors', async () => {
      const mockError = {
        response: {
          status: 401,
          data: {
            success: false,
            message: 'Unauthorized'
          }
        }
      }

      mockedAxios.post.mockRejectedValue(mockError)

      const params: CreateAssignmentParams = {
        title: 'Test Assignment',
        type: AssignmentType.HOMEWORK,
        description: 'Test description',
        maxScore: 100,
        classId: 'class-1'
      }

      await expect(uploadApi.createAssignment(params)).rejects.toMatchObject({
        response: {
          status: 401
        }
      })
    })

    it('handles 500 server errors', async () => {
      const mockError = {
        response: {
          status: 500,
          data: {
            success: false,
            message: 'Internal Server Error'
          }
        }
      }

      mockedAxios.get.mockRejectedValue(mockError)

      await expect(uploadApi.getAssignments({ page: 1, pageSize: 10 })).rejects.toMatchObject({
        response: {
          status: 500
        }
      })
    })

    it('handles timeout errors', async () => {
      const mockError = {
        code: 'ECONNABORTED',
        message: 'timeout of 5000ms exceeded'
      }

      mockedAxios.post.mockRejectedValue(mockError)

      const files = [new File(['content'], 'test.jpg', { type: 'image/jpeg' })]

      await expect(uploadApi.uploadFiles('assignment-1', files)).rejects.toMatchObject({
        code: 'ECONNABORTED'
      })
    })
  })
})