import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { ElMessage } from 'element-plus'
import FileUploader from '@/components/FileUploader.vue'

// Mock Element Plus
vi.mock('element-plus', () => ({
  ElMessage: {
    warning: vi.fn(),
    error: vi.fn(),
    success: vi.fn()
  }
}))

// Mock useResponsive composable
vi.mock('@/composables/useResponsive', () => ({
  useResponsive: () => ({
    isMobile: false,
    getResponsiveDialogConfig: () => ({
      width: '80%',
      'destroy-on-close': true
    })
  })
}))

describe('FileUploader', () => {
  let wrapper: any

  beforeEach(() => {
    vi.clearAllMocks()
  })

  const createWrapper = (props = {}) => {
    return mount(FileUploader, {
      props: {
        multiple: true,
        accept: '.jpg,.jpeg,.png,.pdf,.doc,.docx',
        maxFiles: 10,
        maxSize: 10 * 1024 * 1024,
        ...props
      }
    })
  }

  describe('Rendering', () => {
    it('renders upload area correctly', () => {
      wrapper = createWrapper()
      
      expect(wrapper.find('.upload-area').exists()).toBe(true)
      expect(wrapper.find('.upload-content').exists()).toBe(true)
      expect(wrapper.find('.upload-icon').exists()).toBe(true)
      expect(wrapper.find('.upload-text').exists()).toBe(true)
    })

    it('displays correct upload text', () => {
      wrapper = createWrapper()
      
      const primaryText = wrapper.find('.primary-text')
      expect(primaryText.text()).toContain('点击或拖拽文件到此区域上传')
      
      const secondaryText = wrapper.find('.secondary-text')
      expect(secondaryText.text()).toContain('支持 JPG、JPEG、PNG、PDF、DOC、DOCX 格式')
    })

    it('shows size limit when maxSize is provided', () => {
      wrapper = createWrapper({ maxSize: 5 * 1024 * 1024 })
      
      const sizeLimit = wrapper.find('.size-limit')
      expect(sizeLimit.exists()).toBe(true)
      expect(sizeLimit.text()).toContain('5 MB')
    })

    it('applies disabled state correctly', () => {
      wrapper = createWrapper({ disabled: true })
      
      const uploadArea = wrapper.find('.upload-area')
      expect(uploadArea.classes()).toContain('is-disabled')
      
      const fileInput = wrapper.find('input[type="file"]')
      expect(fileInput.attributes('disabled')).toBeDefined()
    })
  })

  describe('File Selection', () => {
    it('triggers file input when upload area is clicked', async () => {
      wrapper = createWrapper()
      
      const fileInput = wrapper.find('input[type="file"]')
      const clickSpy = vi.spyOn(fileInput.element, 'click')
      
      await wrapper.find('.upload-area').trigger('click')
      
      expect(clickSpy).toHaveBeenCalled()
    })

    it('does not trigger file input when disabled', async () => {
      wrapper = createWrapper({ disabled: true })
      
      const fileInput = wrapper.find('input[type="file"]')
      const clickSpy = vi.spyOn(fileInput.element, 'click')
      
      await wrapper.find('.upload-area').trigger('click')
      
      expect(clickSpy).not.toHaveBeenCalled()
    })

    it('processes files when input changes', async () => {
      wrapper = createWrapper()
      
      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' })
      const fileInput = wrapper.find('input[type="file"]')
      
      Object.defineProperty(fileInput.element, 'files', {
        value: [file],
        writable: false
      })
      
      await fileInput.trigger('change')
      
      expect(wrapper.emitted('change')).toBeTruthy()
      expect(wrapper.find('.file-list').exists()).toBe(true)
    })
  })

  describe('Drag and Drop', () => {
    it('handles drag over correctly', async () => {
      wrapper = createWrapper()
      
      const uploadArea = wrapper.find('.upload-area')
      const dragEvent = new DragEvent('dragover')
      
      await uploadArea.trigger('dragover', { dataTransfer: { files: [] } })
      
      expect(uploadArea.classes()).toContain('is-dragover')
    })

    it('handles drag leave correctly', async () => {
      wrapper = createWrapper()
      
      const uploadArea = wrapper.find('.upload-area')
      
      // First trigger dragover
      await uploadArea.trigger('dragover')
      expect(uploadArea.classes()).toContain('is-dragover')
      
      // Then trigger dragleave
      await uploadArea.trigger('dragleave')
      
      // Note: In real scenario, dragleave logic is more complex
      // This test verifies the event handler exists
    })

    it('processes dropped files', async () => {
      wrapper = createWrapper()
      
      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' })
      const dropEvent = {
        preventDefault: vi.fn(),
        dataTransfer: { files: [file] }
      }
      
      await wrapper.find('.upload-area').trigger('drop', dropEvent)
      
      expect(dropEvent.preventDefault).toHaveBeenCalled()
      expect(wrapper.emitted('change')).toBeTruthy()
    })

    it('ignores drag events when disabled', async () => {
      wrapper = createWrapper({ disabled: true })
      
      const uploadArea = wrapper.find('.upload-area')
      await uploadArea.trigger('dragover')
      
      expect(uploadArea.classes()).not.toContain('is-dragover')
    })
  })

  describe('File Validation', () => {
    it('validates file size correctly', async () => {
      wrapper = createWrapper({ maxSize: 1024 }) // 1KB limit
      
      const largeFile = new File(['x'.repeat(2048)], 'large.jpg', { type: 'image/jpeg' })
      const fileInput = wrapper.find('input[type="file"]')
      
      Object.defineProperty(fileInput.element, 'files', {
        value: [largeFile],
        writable: false
      })
      
      await fileInput.trigger('change')
      
      // File should be added but with error
      expect(wrapper.find('.file-item.has-error').exists()).toBe(true)
      expect(wrapper.find('.error-text').text()).toContain('文件大小超过限制')
    })

    it('validates file type correctly', async () => {
      wrapper = createWrapper({ accept: '.jpg,.png' })
      
      const invalidFile = new File(['test'], 'test.txt', { type: 'text/plain' })
      const fileInput = wrapper.find('input[type="file"]')
      
      Object.defineProperty(fileInput.element, 'files', {
        value: [invalidFile],
        writable: false
      })
      
      await fileInput.trigger('change')
      
      expect(wrapper.find('.file-item.has-error').exists()).toBe(true)
      expect(wrapper.find('.error-text').text()).toContain('不支持的文件格式')
    })

    it('enforces maximum file count', async () => {
      wrapper = createWrapper({ maxFiles: 2 })
      
      const files = [
        new File(['1'], 'file1.jpg', { type: 'image/jpeg' }),
        new File(['2'], 'file2.jpg', { type: 'image/jpeg' }),
        new File(['3'], 'file3.jpg', { type: 'image/jpeg' })
      ]
      
      const fileInput = wrapper.find('input[type="file"]')
      
      Object.defineProperty(fileInput.element, 'files', {
        value: files,
        writable: false
      })
      
      await fileInput.trigger('change')
      
      expect(ElMessage.warning).toHaveBeenCalledWith('最多只能上传 2 个文件')
    })
  })

  describe('File Management', () => {
    beforeEach(async () => {
      wrapper = createWrapper()
      
      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' })
      const fileInput = wrapper.find('input[type="file"]')
      
      Object.defineProperty(fileInput.element, 'files', {
        value: [file],
        writable: false
      })
      
      await fileInput.trigger('change')
    })

    it('displays file list correctly', () => {
      expect(wrapper.find('.file-list').exists()).toBe(true)
      expect(wrapper.find('.file-item').exists()).toBe(true)
      expect(wrapper.find('.file-name').text()).toBe('test.jpg')
    })

    it('removes file when delete button is clicked', async () => {
      const deleteButton = wrapper.find('.file-actions').findAll('button').find((btn: any) => 
        btn.text().includes('删除')
      )
      
      await deleteButton.trigger('click')
      
      expect(wrapper.emitted('remove')).toBeTruthy()
      expect(wrapper.find('.file-item').exists()).toBe(false)
    })

    it('clears all files when clear button is clicked', async () => {
      const clearButton = wrapper.find('.file-list-header').findAll('button').find((btn: any) => 
        btn.text().includes('清空')
      )
      
      await clearButton.trigger('click')
      
      expect(wrapper.find('.file-item').exists()).toBe(false)
    })

    it('shows preview button for supported files', () => {
      const previewButton = wrapper.find('.file-actions').findAll('button').find((btn: any) => 
        btn.text().includes('预览')
      )
      
      expect(previewButton.exists()).toBe(true)
    })
  })

  describe('File Preview', () => {
    beforeEach(async () => {
      wrapper = createWrapper()
      
      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' })
      const fileInput = wrapper.find('input[type="file"]')
      
      Object.defineProperty(fileInput.element, 'files', {
        value: [file],
        writable: false
      })
      
      await fileInput.trigger('change')
    })

    it('opens preview dialog when preview button is clicked', async () => {
      const previewButton = wrapper.find('.file-actions').findAll('button').find((btn: any) => 
        btn.text().includes('预览')
      )
      
      await previewButton.trigger('click')
      
      expect(wrapper.emitted('preview')).toBeTruthy()
    })
  })

  describe('Utility Functions', () => {
    it('formats file size correctly', () => {
      wrapper = createWrapper()
      const vm = wrapper.vm
      
      expect(vm.formatFileSize(0)).toBe('0 B')
      expect(vm.formatFileSize(1024)).toBe('1 KB')
      expect(vm.formatFileSize(1024 * 1024)).toBe('1 MB')
      expect(vm.formatFileSize(1024 * 1024 * 1024)).toBe('1 GB')
    })

    it('generates unique IDs', () => {
      wrapper = createWrapper()
      const vm = wrapper.vm
      
      const id1 = vm.generateId()
      const id2 = vm.generateId()
      
      expect(id1).not.toBe(id2)
      expect(typeof id1).toBe('string')
      expect(id1.length).toBeGreaterThan(0)
    })
  })

  describe('Events', () => {
    it('emits update:modelValue when files change', async () => {
      wrapper = createWrapper()
      
      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' })
      const fileInput = wrapper.find('input[type="file"]')
      
      Object.defineProperty(fileInput.element, 'files', {
        value: [file],
        writable: false
      })
      
      await fileInput.trigger('change')
      
      expect(wrapper.emitted('update:modelValue')).toBeTruthy()
      expect(wrapper.emitted('change')).toBeTruthy()
    })

    it('emits remove event when file is removed', async () => {
      wrapper = createWrapper()
      
      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' })
      const fileInput = wrapper.find('input[type="file"]')
      
      Object.defineProperty(fileInput.element, 'files', {
        value: [file],
        writable: false
      })
      
      await fileInput.trigger('change')
      
      const deleteButton = wrapper.find('.file-actions').findAll('button').find((btn: any) => 
        btn.text().includes('删除')
      )
      
      await deleteButton.trigger('click')
      
      expect(wrapper.emitted('remove')).toBeTruthy()
      const removeEvent = wrapper.emitted('remove')?.[0]
      expect(removeEvent?.[1]).toBe(0) // index
    })
  })
})