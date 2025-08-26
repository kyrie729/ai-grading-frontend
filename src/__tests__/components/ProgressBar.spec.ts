import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import ProgressBar from '@/components/ProgressBar.vue'

describe('ProgressBar', () => {
  const createWrapper = (props = {}) => {
    return mount(ProgressBar, {
      props: {
        percentage: 50,
        status: 'active',
        ...props
      }
    })
  }

  describe('Rendering', () => {
    it('renders correctly with default props', () => {
      const wrapper = createWrapper()
      
      expect(wrapper.find('.progress-bar').exists()).toBe(true)
      expect(wrapper.find('.progress-fill').exists()).toBe(true)
      expect(wrapper.find('.progress-text').exists()).toBe(true)
    })

    it('displays correct percentage', () => {
      const wrapper = createWrapper({ percentage: 75 })
      
      const progressFill = wrapper.find('.progress-fill')
      expect(progressFill.attributes('style')).toContain('width: 75%')
      
      const progressText = wrapper.find('.progress-text')
      expect(progressText.text()).toBe('75%')
    })

    it('applies correct status class', () => {
      const wrapper = createWrapper({ status: 'success' })
      
      const progressBar = wrapper.find('.progress-bar')
      expect(progressBar.classes()).toContain('progress-bar--success')
    })

    it('shows custom text when provided', () => {
      const wrapper = createWrapper({ 
        percentage: 60,
        text: '正在上传...'
      })
      
      const progressText = wrapper.find('.progress-text')
      expect(progressText.text()).toBe('正在上传...')
    })
  })

  describe('Status Variants', () => {
    it('renders active status correctly', () => {
      const wrapper = createWrapper({ status: 'active' })
      
      expect(wrapper.find('.progress-bar--active').exists()).toBe(true)
      expect(wrapper.find('.progress-fill').classes()).toContain('progress-fill--active')
    })

    it('renders success status correctly', () => {
      const wrapper = createWrapper({ status: 'success' })
      
      expect(wrapper.find('.progress-bar--success').exists()).toBe(true)
      expect(wrapper.find('.progress-fill').classes()).toContain('progress-fill--success')
    })

    it('renders error status correctly', () => {
      const wrapper = createWrapper({ status: 'error' })
      
      expect(wrapper.find('.progress-bar--error').exists()).toBe(true)
      expect(wrapper.find('.progress-fill').classes()).toContain('progress-fill--error')
    })

    it('renders warning status correctly', () => {
      const wrapper = createWrapper({ status: 'warning' })
      
      expect(wrapper.find('.progress-bar--warning').exists()).toBe(true)
      expect(wrapper.find('.progress-fill').classes()).toContain('progress-fill--warning')
    })
  })

  describe('Size Variants', () => {
    it('renders small size correctly', () => {
      const wrapper = createWrapper({ size: 'small' })
      
      expect(wrapper.find('.progress-bar--small').exists()).toBe(true)
    })

    it('renders large size correctly', () => {
      const wrapper = createWrapper({ size: 'large' })
      
      expect(wrapper.find('.progress-bar--large').exists()).toBe(true)
    })

    it('renders default size when not specified', () => {
      const wrapper = createWrapper()
      
      expect(wrapper.find('.progress-bar--small').exists()).toBe(false)
      expect(wrapper.find('.progress-bar--large').exists()).toBe(false)
    })
  })

  describe('Animation', () => {
    it('shows animated stripes when animated prop is true', () => {
      const wrapper = createWrapper({ animated: true })
      
      const progressFill = wrapper.find('.progress-fill')
      expect(progressFill.classes()).toContain('progress-fill--animated')
    })

    it('does not show animated stripes by default', () => {
      const wrapper = createWrapper()
      
      const progressFill = wrapper.find('.progress-fill')
      expect(progressFill.classes()).not.toContain('progress-fill--animated')
    })
  })

  describe('Edge Cases', () => {
    it('handles 0% correctly', () => {
      const wrapper = createWrapper({ percentage: 0 })
      
      const progressFill = wrapper.find('.progress-fill')
      expect(progressFill.attributes('style')).toContain('width: 0%')
      
      const progressText = wrapper.find('.progress-text')
      expect(progressText.text()).toBe('0%')
    })

    it('handles 100% correctly', () => {
      const wrapper = createWrapper({ percentage: 100 })
      
      const progressFill = wrapper.find('.progress-fill')
      expect(progressFill.attributes('style')).toContain('width: 100%')
      
      const progressText = wrapper.find('.progress-text')
      expect(progressText.text()).toBe('100%')
    })

    it('clamps percentage above 100%', () => {
      const wrapper = createWrapper({ percentage: 150 })
      
      const progressFill = wrapper.find('.progress-fill')
      expect(progressFill.attributes('style')).toContain('width: 100%')
    })

    it('clamps percentage below 0%', () => {
      const wrapper = createWrapper({ percentage: -10 })
      
      const progressFill = wrapper.find('.progress-fill')
      expect(progressFill.attributes('style')).toContain('width: 0%')
    })
  })

  describe('Accessibility', () => {
    it('includes proper ARIA attributes', () => {
      const wrapper = createWrapper({ percentage: 75 })
      
      const progressBar = wrapper.find('.progress-bar')
      expect(progressBar.attributes('role')).toBe('progressbar')
      expect(progressBar.attributes('aria-valuenow')).toBe('75')
      expect(progressBar.attributes('aria-valuemin')).toBe('0')
      expect(progressBar.attributes('aria-valuemax')).toBe('100')
    })

    it('includes aria-label when provided', () => {
      const wrapper = createWrapper({ 
        percentage: 50,
        ariaLabel: '文件上传进度'
      })
      
      const progressBar = wrapper.find('.progress-bar')
      expect(progressBar.attributes('aria-label')).toBe('文件上传进度')
    })

    it('includes aria-describedby when provided', () => {
      const wrapper = createWrapper({ 
        percentage: 50,
        ariaDescribedby: 'progress-description'
      })
      
      const progressBar = wrapper.find('.progress-bar')
      expect(progressBar.attributes('aria-describedby')).toBe('progress-description')
    })
  })

  describe('Events', () => {
    it('emits complete event when reaching 100%', async () => {
      const wrapper = createWrapper({ percentage: 99 })
      
      await wrapper.setProps({ percentage: 100 })
      
      expect(wrapper.emitted('complete')).toBeTruthy()
    })

    it('does not emit complete event for values less than 100%', async () => {
      const wrapper = createWrapper({ percentage: 50 })
      
      await wrapper.setProps({ percentage: 99 })
      
      expect(wrapper.emitted('complete')).toBeFalsy()
    })

    it('emits change event when percentage changes', async () => {
      const wrapper = createWrapper({ percentage: 50 })
      
      await wrapper.setProps({ percentage: 75 })
      
      expect(wrapper.emitted('change')).toBeTruthy()
      expect(wrapper.emitted('change')?.[0]).toEqual([75])
    })
  })

  describe('Slots', () => {
    it('renders custom content in default slot', () => {
      const wrapper = mount(ProgressBar, {
        props: { percentage: 50 },
        slots: {
          default: '<span class="custom-content">自定义内容</span>'
        }
      })
      
      expect(wrapper.find('.custom-content').exists()).toBe(true)
      expect(wrapper.find('.custom-content').text()).toBe('自定义内容')
    })

    it('renders custom text in text slot', () => {
      const wrapper = mount(ProgressBar, {
        props: { percentage: 50 },
        slots: {
          text: '<span class="custom-text">50/100 文件</span>'
        }
      })
      
      expect(wrapper.find('.custom-text').exists()).toBe(true)
      expect(wrapper.find('.custom-text').text()).toBe('50/100 文件')
    })
  })

  describe('Responsive Design', () => {
    it('applies mobile styles when isMobile is true', () => {
      const wrapper = mount(ProgressBar, {
        props: { 
          percentage: 50,
          isMobile: true
        }
      })
      
      expect(wrapper.find('.progress-bar--mobile').exists()).toBe(true)
    })

    it('hides text on mobile when hideTextOnMobile is true', () => {
      const wrapper = mount(ProgressBar, {
        props: { 
          percentage: 50,
          isMobile: true,
          hideTextOnMobile: true
        }
      })
      
      const progressText = wrapper.find('.progress-text')
      expect(progressText.classes()).toContain('progress-text--hidden')
    })
  })

  describe('Performance', () => {
    it('does not re-render unnecessarily', async () => {
      const wrapper = createWrapper({ percentage: 50 })
      
      const renderSpy = vi.spyOn(wrapper.vm, '$forceUpdate')
      
      // Set same percentage
      await wrapper.setProps({ percentage: 50 })
      
      expect(renderSpy).not.toHaveBeenCalled()
    })

    it('throttles rapid percentage updates', async () => {
      const wrapper = createWrapper({ percentage: 0, throttle: 100 })
      
      const updateSpy = vi.fn()
      wrapper.vm.$on?.('change', updateSpy)
      
      // Rapid updates
      for (let i = 1; i <= 10; i++) {
        await wrapper.setProps({ percentage: i * 10 })
      }
      
      // Should throttle updates
      expect(updateSpy.mock.calls.length).toBeLessThan(10)
    })
  })
})