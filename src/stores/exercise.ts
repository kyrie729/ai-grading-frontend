import { defineStore } from 'pinia'
import type { Assignment, Question } from '@/types'
import { AssignmentStatus } from '@/types'
import { useUploadStore } from '@/stores/upload'

// 模拟数据
const mockAssignments: Assignment[] = [
  {
    id: '1',
    title: '数学单元测试',
    type: 'test',
    description: '第一章到第三章的综合测试',
    maxScore: 100,
    classId: 'class-1-1',
    status: 'uploaded',
    createdAt: '2023-05-15T10:00:00Z',
    updatedAt: '2023-05-15T10:00:00Z'
  },
  {
    id: '2',
    title: '英语语法练习',
    type: 'homework',
    description: '语法时态专项练习',
    maxScore: 50,
    classId: 'class-1-2',
    status: 'uploaded',
    createdAt: '2023-05-16T14:30:00Z',
    updatedAt: '2023-05-16T14:30:00Z'
  }
]

interface ExerciseState {
  currentAssignment: Assignment | null
  questions: Question[]
  history: any[]
}

export const useExerciseStore = defineStore('exercise', {
  state: (): ExerciseState => ({
    currentAssignment: null,
    questions: [],
    history: []
  }),

  actions: {
    async loadAssignments() {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 500))
      // 使用模拟数据而不是从UploadStore获取
    },

    setCurrentAssignment(assignment: Assignment | null) {
      this.currentAssignment = assignment
    },

    async loadQuestions(assignmentId: string) {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 300))
      // 这里应该从API获取题目，现在使用模拟数据
      const mockQuestions: Question[] = [
        {
          id: 'q1',
          assignmentId: assignmentId,
          content: '若a+b=5，a-b=1，则a的值为？',
          type: 'single',
          options: [
            { key: 'A', value: '2' },
            { key: 'B', value: '3' },
            { key: 'C', value: '4' },
            { key: 'D', value: '5' }
          ],
          answer: 'B',
          score: 5
        },
        {
          id: 'q2',
          assignmentId: assignmentId,
          content: '以下哪些是质数？',
          type: 'multiple',
          options: [
            { key: 'A', value: '2' },
            { key: 'B', value: '3' },
            { key: 'C', value: '4' },
            { key: 'D', value: '5' }
          ],
          answer: ['A', 'B', 'D'],
          score: 10
        },
        {
          id: 'q3',
          assignmentId: assignmentId,
          content: '请简述勾股定理的内容。',
          type: 'text',
          answer: '直角三角形两条直角边的平方和等于斜边的平方',
          score: 15
        }
      ]
      this.questions = mockQuestions
    },

    async saveAnswers(assignmentId: string, answers: Record<string, any>) {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 500))
      console.log('保存答案:', assignmentId, answers)
      return true
    },

    async submitAnswers(assignmentId: string, answers: Record<string, any>) {
      const uploadStore = useUploadStore()
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 800))
      console.log('提交答案给AI批改:', assignmentId, answers)
      
      // 更新作业状态为GRADING（批改中）
      uploadStore.updateAssignmentStatus(assignmentId, 'grading' as AssignmentStatus)
      
      return true
    }
  },
  
  getters: {
    assignments: (state) => {
      // 先尝试从UploadStore获取数据，如果没有则使用模拟数据
      const uploadStore = useUploadStore()
      if (uploadStore.assignments && uploadStore.assignments.length > 0) {
        return uploadStore.assignments.filter(a => 
          a.status === 'uploaded' || 
          a.status === 'grading' || 
          a.status === 'completed'
        )
      }
      // 如果UploadStore中没有数据，则使用模拟数据
      return mockAssignments
    }
  }
})