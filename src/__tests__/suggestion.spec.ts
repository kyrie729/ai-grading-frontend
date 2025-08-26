import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useSuggestionStore } from '@/stores/suggestion'
import { SuggestionType, Priority, TargetAudience } from '@/types/suggestion'

describe('Suggestion Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('should initialize with default values', () => {
    const store = useSuggestionStore()
    
    expect(store.suggestions).toEqual([])
    expect(store.parentReports).toEqual([])
    expect(store.currentSuggestion).toBeNull()
    expect(store.loading).toBe(false)
    expect(store.generating).toBe(false)
    expect(store.error).toBeNull()
  })

  it('should update filter correctly', () => {
    const store = useSuggestionStore()
    
    const newFilter = {
      type: SuggestionType.LEARNING,
      priority: Priority.HIGH,
      targetAudience: TargetAudience.STUDENT,
    }
    
    store.updateFilter(newFilter)
    
    expect(store.filter.type).toBe(SuggestionType.LEARNING)
    expect(store.filter.priority).toBe(Priority.HIGH)
    expect(store.filter.targetAudience).toBe(TargetAudience.STUDENT)
  })

  it('should reset filter correctly', () => {
    const store = useSuggestionStore()
    
    // Set some filter values
    store.updateFilter({
      type: SuggestionType.TEACHING,
      priority: Priority.LOW,
      searchKeyword: 'test',
    })
    
    // Reset filter
    store.resetFilter()
    
    expect(store.filter.type).toBeUndefined()
    expect(store.filter.priority).toBeUndefined()
    expect(store.filter.searchKeyword).toBe('')
  })

  it('should clear error correctly', () => {
    const store = useSuggestionStore()
    
    // Set an error
    store.error = 'Test error'
    
    // Clear error
    store.clearError()
    
    expect(store.error).toBeNull()
  })
})

describe('Suggestion Types', () => {
  it('should have correct enum values', () => {
    expect(SuggestionType.LEARNING).toBe('learning')
    expect(SuggestionType.TEACHING).toBe('teaching')
    expect(SuggestionType.PERSONALIZED).toBe('personalized')
    expect(SuggestionType.PARENT_COMMUNICATION).toBe('parent_communication')
  })

  it('should have correct priority values', () => {
    expect(Priority.HIGH).toBe('high')
    expect(Priority.MEDIUM).toBe('medium')
    expect(Priority.LOW).toBe('low')
  })

  it('should have correct target audience values', () => {
    expect(TargetAudience.STUDENT).toBe('student')
    expect(TargetAudience.TEACHER).toBe('teacher')
    expect(TargetAudience.PARENT).toBe('parent')
  })
})