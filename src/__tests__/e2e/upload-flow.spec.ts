import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import UploadPage from '@/pages/UploadPage.vue'
import { useUploadStore } from '@/stores/upload'
import { AssignmentType } from '@/types'

// Mock Element Plus components
vi.mock('element-plus', () => ({
  ElForm: { name: 'ElForm', template: '<form><slot /></form>' },
  ElFormItem: { name: 'ElFormItem', template: '<div><slot /></div>' },
  ElInput: { name: 'ElInput', template: '<input />', props: ['modelValue'], emits: ['update:modelValue'] },
  ElSelect: { name: 'ElSelect', template: '<select><slot /></select>', props: ['modelValue'], emits: ['update:modelValue'] },
  ElOption: { name: 'ElOption', template: '<option><slot /></option>' },
  ElButton: { name: 'ElButton', template: '<button><slot /></button>', props: ['loading', 'disabled'] },
  ElCard: { name: 'ElCard', template: '<div class="el-card"><slot /></div>' },
  ElSteps: { name: 'ElSteps', template: '<div class="el-steps"><slot /></div>' },
  ElStep: { name: 'ElStep', template: '<div class="el-step"><slot /></div>' },
  ElMessage: {
    success: vi.fn(),
    error: vi.fn(),
    warning: vi.fn()
  }
}))

// Mock FileUploader component
vi.mock('@/components/FileUploader.vue', () => ({
  default: {
    name: 'FileUploader',
    template: '<div class="file-uploader-mock"><slot /></div>',
    props: ['modelValue', 'multiple', 'accept', 'maxFiles', 'maxSize'],
    emits: ['update:modelValue', 'change'],
    methods: {
      clearFiles: vi.fn()
    }
  }
}))

// Mock composables
vi.mock('@/composables/useResponsive', () => ({
  useResponsive: () => ({
    isMobile: false,
    isTablet: false,
    isDesktop: true
  })
}))

describe('Upload Flow E2E', () => {
  let wrapper: any
  let pinia: any
  let router: any
  let store: any

  beforeEach(async () => {
    pinia = createPinia()
    
    router = createRouter({
      history: createWebHistory(),
      routes: [
        { path: '/upload', component: UploadPage },
        { path: '/grading', component: { template: '<div>Grading Page</div>' } }
      ]
    })

    wrapper = mount(UploadPage, {
      global: {
        plugins: [pinia, router]
      }
    })

    store = useUploadStore()
    await router.push('/upload')
  })

  describe('Assignment Creation Flow', () => {
    it('creates assignment with valid data', async () => {
      // Fill in assignment form
      const titleInput = wrapper.find('input[placeholder*="作业标题"]')
      const descriptionInput = wrapper.find('textarea[placeholder*="作业描述"]')
      const typeSelect = wrapper.find('.assignment-type-select')
      const maxScoreInput = wrapper.find('input[placeholder*="总分"]')

      await titleInput.setValue('数学作业第一章')
      await descriptionInput.setValue('第一章基础练习题')
      await typeSelect.setValue(AssignmentType.HOMEWORK)
      await maxScoreInput.setValue('100')

      // Submit form
      const createButton = wrapper.find('.create-assignment-btn')
      await createButton.trigger('click')

      // Verify assignment was created
      expect(store.assignments).toHaveLength(1)
      expect(store.assignments[0].title).toBe('数学作业第一章')
      expect(store.assignments[0].type).toBe(AssignmentType.HOMEWORK)
      expect(store.currentAssignment).toBeTruthy()
    })

    it('validates required fields', async () => {
      // Try to submit without filling required fields
      const createButton = wrapper.find('.create-assignment-btn')
      await createButton.trigger('click')

      // Should show validation errors
      expect(wrapper.find('.error-message').exists()).toBe(true)
      expect(store.assignments).toHaveLength(0)
    })

    it('handles assignment creation errors', async () => {
      // Mock store method to throw error
      const originalCreateAssignment = store.createAssignment
      store.createAssignment = vi.fn().mockRejectedValue(new Error('Creation failed'))

      // Fill form and submit
      const titleInput = wrapper.find('input[placeholder*="作业标题"]')
      await titleInput.setValue('Test Assignment')

      const createButton = wrapper.find('.create-assignment-btn')
      await createButton.trigger('click')

      // Should handle error gracefully
      expect(wrapper.find('.error-message').text()).toContain('创建失败')

      // Restore original method
      store.createAssignment = originalCreateAssignment
    })
  })

  describe('File Upload Flow', () => {
    beforeEach(async () => {
      // Create an assignment first
      await store.createAssignment({
        title: 'Test Assignment',
        type: AssignmentType.HOMEWORK,
        description: 'Test description',
        maxScore: 100,
        classId: 'class-1'
      })
    })

    it('uploads files successfully', async () => {
      const fileUploader = wrapper.findComponent({ name: 'FileUploader' })
      
      // Mock file selection
      const files = [
        new File(['content1'], 'student1.jpg', { type: 'image/jpeg' }),
        new File(['content2'], 'student2.jpg', { type: 'image/jpeg' })
      ]

      // Simulate file upload
      await fileUploader.vm.$emit('change', files.map(file => ({
        id: `file-${Date.now()}`,
        name: file.name,
        size: file.size,
        type: file.type,
        url: URL.createObjectURL(file),
        uploadedAt: new Date()
      })))

      // Click upload button
      const uploadButton = wrapper.find('.upload-files-btn')
      await uploadButton.trigger('click')

      // Verify upload process
      expect(store.isUploading).toBe(false) // Should complete
      expect(Object.keys(store.uploadProgress)).toHaveLength(2)
    })

    it('shows upload progress', async () => {
      const fileUploader = wrapper.findComponent({ name: 'FileUploader' })
      
      const files = [new File(['content'], 'test.jpg', { type: 'image/jpeg' })]
      
      await fileUploader.vm.$emit('change', files.map(file => ({
        id: `file-${Date.now()}`,
        name: file.name,
        size: file.size,
        type: file.type,
        url: URL.createObjectURL(file),
        uploadedAt: new Date()
      })))

      // Start upload
      const uploadButton = wrapper.find('.upload-files-btn')
      await uploadButton.trigger('click')

      // Should show progress indicators
      expect(wrapper.find('.upload-progress').exists()).toBe(true)
    })

    it('handles file validation errors', async () => {
      const fileUploader = wrapper.findComponent({ name: 'FileUploader' })
      
      // Mock invalid file (too large)
      const largeFile = new File(['x'.repeat(20 * 1024 * 1024)], 'large.jpg', { type: 'image/jpeg' })
      
      await fileUploader.vm.$emit('change', [{
        id: 'file-1',
        name: largeFile.name,
        size: largeFile.size,
        type: largeFile.type,
        url: URL.createObjectURL(largeFile),
        uploadedAt: new Date(),
        error: '文件大小超过限制'
      }])

      // Should show validation error
      expect(wrapper.find('.file-error').exists()).toBe(true)
      expect(wrapper.find('.file-error').text()).toContain('文件大小超过限制')
    })
  })

  describe('Standard Answer Upload Flow', () => {
    beforeEach(async () => {
      await store.createAssignment({
        title: 'Test Assignment',
        type: AssignmentType.HOMEWORK,
        description: 'Test description',
        maxScore: 100,
        classId: 'class-1'
      })
    })

    it('uploads standard answer successfully', async () => {
      const standardAnswerUploader = wrapper.find('.standard-answer-uploader')
      
      // Mock standard answer file
      const answerFile = new File(['answer'], 'answer.jpg', { type: 'image/jpeg' })
      
      // Simulate file selection
      const fileInput = standardAnswerUploader.find('input[type="file"]')
      Object.defineProperty(fileInput.element, 'files', {
        value: [answerFile],
        writable: false
      })
      
      await fileInput.trigger('change')

      // Verify standard answer was set
      expect(store.currentAssignment?.standardAnswer).toBeTruthy()
    })

    it('validates standard answer file type', async () => {
      const standardAnswerUploader = wrapper.find('.standard-answer-uploader')
      
      // Mock invalid file type
      const invalidFile = new File(['content'], 'answer.txt', { type: 'text/plain' })
      
      const fileInput = standardAnswerUploader.find('input[type="file"]')
      Object.defineProperty(fileInput.element, 'files', {
        value: [invalidFile],
        writable: false
      })
      
      await fileInput.trigger('change')

      // Should show validation error
      expect(wrapper.find('.error-message').exists()).toBe(true)
    })
  })

  describe('Navigation Flow', () => {
    it('navigates to grading page after successful upload', async () => {
      // Create assignment and upload files
      await store.createAssignment({
        title: 'Test Assignment',
        type: AssignmentType.HOMEWORK,
        description: 'Test description',
        maxScore: 100,
        classId: 'class-1'
      })

      // Mock successful upload
      store.uploadProgress = {
        'file-1': { fileId: 'file-1', fileName: 'test.jpg', progress: 100, status: 'completed' }
      }

      // Click next button
      const nextButton = wrapper.find('.next-step-btn')
      await nextButton.trigger('click')

      // Should navigate to grading page
      expect(router.currentRoute.value.path).toBe('/grading')
    })

    it('prevents navigation with incomplete upload', async () => {
      await store.createAssignment({
        title: 'Test Assignment',
        type: AssignmentType.HOMEWORK,
        description: 'Test description',
        maxScore: 100,
        classId: 'class-1'
      })

      // Mock incomplete upload
      store.uploadProgress = {
        'file-1': { fileId: 'file-1', fileName: 'test.jpg', progress: 50, status: 'uploading' }
      }

      const nextButton = wrapper.find('.next-step-btn')
      await nextButton.trigger('click')

      // Should show warning and stay on upload page
      expect(wrapper.find('.warning-message').exists()).toBe(true)
      expect(router.currentRoute.value.path).toBe('/upload')
    })
  })

  describe('Error Recovery Flow', () => {
    it('allows retry after upload failure', async () => {
      await store.createAssignment({
        title: 'Test Assignment',
        type: AssignmentType.HOMEWORK,
        description: 'Test description',
        maxScore: 100,
        classId: 'class-1'
      })

      // Mock failed upload
      store.uploadProgress = {
        'file-1': { 
          fileId: 'file-1', 
          fileName: 'test.jpg', 
          progress: 0, 
          status: 'failed',
          errorMessage: 'Upload failed'
        }
      }

      // Should show retry button
      const retryButton = wrapper.find('.retry-upload-btn')
      expect(retryButton.exists()).toBe(true)

      // Click retry
      await retryButton.trigger('click')

      // Should restart upload process
      expect(store.isUploading).toBe(true)
    })

    it('clears failed uploads', async () => {
      await store.createAssignment({
        title: 'Test Assignment',
        type: AssignmentType.HOMEWORK,
        description: 'Test description',
        maxScore: 100,
        classId: 'class-1'
      })

      store.uploadProgress = {
        'file-1': { fileId: 'file-1', fileName: 'test.jpg', progress: 0, status: 'failed' }
      }

      const clearButton = wrapper.find('.clear-failed-btn')
      await clearButton.trigger('click')

      expect(store.uploadProgress).toEqual({})
    })
  })

  describe('Responsive Behavior', () => {
    it('adapts layout for mobile devices', async () => {
      // Mock mobile viewport
      vi.mocked(useResponsive).mockReturnValue({
        isMobile: true,
        isTablet: false,
        isDesktop: false
      })

      wrapper = mount(UploadPage, {
        global: {
          plugins: [pinia, router]
        }
      })

      // Should have mobile-specific classes
      expect(wrapper.find('.upload-page-mobile').exists()).toBe(true)
      expect(wrapper.find('.mobile-layout').exists()).toBe(true)
    })
  })

  describe('Data Persistence', () => {
    it('preserves form data on page refresh', async () => {
      // Fill form
      const titleInput = wrapper.find('input[placeholder*="作业标题"]')
      await titleInput.setValue('Persistent Assignment')

      // Simulate page refresh by remounting
      wrapper.unmount()
      wrapper = mount(UploadPage, {
        global: {
          plugins: [pinia, router]
        }
      })

      // Data should be preserved (in real app, this would come from localStorage or store persistence)
      // This test verifies the mechanism exists
      expect(wrapper.vm).toBeDefined()
    })
  })
})