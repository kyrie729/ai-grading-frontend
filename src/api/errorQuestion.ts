import request from '@/utils/request'
import type {
  ErrorQuestion,
  SimilarQuestion,
  ErrorAnalysis,
  ErrorPracticeRequest,
  ErrorPracticeSession,
  KnowledgePointMastery,
  ErrorBookConfig,
  ApiResponse,
  PaginationParams,
  PaginationResponse
} from '@/types'

// 模拟数据
const mockErrorQuestions: ErrorQuestion[] = [
  {
    id: 'error-1',
    studentId: 'student-1',
    questionId: 'q1',
    question: {
      id: 'q1',
      content: '若a+b=5，a-b=1，则a的值为？',
      type: 'single',
      options: [
        { key: 'A', value: '2' },
        { key: 'B', value: '3' },
        { key: 'C', value: '4' },
        { key: 'D', value: '5' }
      ],
      correctAnswer: 'B',
      explanation: '通过解方程组可得a=3，b=2',
      subject: '数学',
      difficulty: 'medium',
      knowledgePoints: ['方程组', '代数运算']
    },
    studentAnswer: 'A',
    isCorrect: false,
    score: 0,
    maxScore: 5,
    errorType: 'conceptual',
    errorAnalysis: '对方程组的解法理解不够清晰',
    createdAt: new Date('2024-03-01'),
    lastAttemptedAt: new Date('2024-03-01'),
    attemptCount: 1,
    mastered: false
  },
  {
    id: 'error-2',
    studentId: 'student-1',
    questionId: 'q2',
    question: {
      id: 'q2',
      content: '以下哪些是质数？',
      type: 'multiple',
      options: [
        { key: 'A', value: '2' },
        { key: 'B', value: '3' },
        { key: 'C', value: '4' },
        { key: 'D', value: '5' }
      ],
      correctAnswer: ['A', 'B', 'D'],
      explanation: '质数是指只能被1和自身整除的大于1的自然数',
      subject: '数学',
      difficulty: 'easy',
      knowledgePoints: ['质数', '数论基础']
    },
    studentAnswer: ['A', 'B'],
    isCorrect: false,
    score: 3,
    maxScore: 10,
    errorType: 'misunderstanding',
    errorAnalysis: '对质数的概念理解不完整',
    createdAt: new Date('2024-03-02'),
    lastAttemptedAt: new Date('2024-03-02'),
    attemptCount: 2,
    mastered: false
  }
]

const mockSimilarQuestions: SimilarQuestion[] = [
  {
    id: 'similar-1',
    originalQuestionId: 'q1',
    question: {
      id: 'q1-similar-1',
      content: '若2x+y=8，x-y=1，则x的值为？',
      type: 'single',
      options: [
        { key: 'A', value: '2' },
        { key: 'B', value: '3' },
        { key: 'C', value: '4' },
        { key: 'D', value: '5' }
      ],
      correctAnswer: 'B',
      explanation: '通过解方程组可得x=3，y=2',
      subject: '数学',
      difficulty: 'medium',
      knowledgePoints: ['方程组', '代数运算']
    },
    similarity: 0.85,
    similarityReasons: ['都涉及二元一次方程组', '解题方法相同'],
    difficulty: 'similar',
    source: 'ai',
    createdAt: new Date('2024-03-03')
  },
  {
    id: 'similar-2',
    originalQuestionId: 'q2',
    question: {
      id: 'q2-similar-1',
      content: '在1-10中，哪些数是质数？',
      type: 'multiple',
      options: [
        { key: 'A', value: '2,3,5,7' },
        { key: 'B', value: '2,3,5,7,9' },
        { key: 'C', value: '1,3,5,7' },
        { key: 'D', value: '3,5,7' }
      ],
      correctAnswer: 'A',
      explanation: '1-10中的质数有：2,3,5,7',
      subject: '数学',
      difficulty: 'easy',
      knowledgePoints: ['质数', '数论基础']
    },
    similarity: 0.9,
    similarityReasons: ['都考查质数的概念', '题型相同'],
    difficulty: 'easier',
    source: 'ai',
    createdAt: new Date('2024-03-04')
  }
]

// 是否使用模拟数据
const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK_DATA === 'true' || import.meta.env.DEV

// 获取学生错题列表
export const getErrorQuestions = (
  studentId: string,
  params?: PaginationParams & {
    subject?: string
    mastered?: boolean
    errorType?: ErrorQuestion['errorType']
  }
): Promise<ApiResponse<PaginationResponse<ErrorQuestion>>> => {
  if (USE_MOCK_DATA) {
    return new Promise(resolve => {
      setTimeout(() => {
        let filteredErrors = mockErrorQuestions.filter(e => e.studentId === studentId)
        
        if (params?.subject) {
          filteredErrors = filteredErrors.filter(e => e.question.subject === params.subject)
        }
        if (params?.mastered !== undefined) {
          filteredErrors = filteredErrors.filter(e => e.mastered === params.mastered)
        }
        if (params?.errorType) {
          filteredErrors = filteredErrors.filter(e => e.errorType === params.errorType)
        }
        
        const page = params?.page || 1
        const pageSize = params?.pageSize || 10
        const start = (page - 1) * pageSize
        const end = start + pageSize
        
        resolve({
          code: 200,
          success: true,
          message: 'success',
          timestamp: new Date().toISOString(),
          data: {
            items: filteredErrors.slice(start, end),
            total: filteredErrors.length,
            page,
            pageSize,
            totalPages: Math.ceil(filteredErrors.length / pageSize)
          }
        })
      }, 300)
    })
  }
  
  return request.get(`/api/error-questions/${studentId}`, { params })
}

// 获取错题的相似题目
export const getSimilarQuestions = (
  questionId: string,
  params?: {
    difficulty?: 'easier' | 'similar' | 'harder'
    limit?: number
  }
): Promise<ApiResponse<SimilarQuestion[]>> => {
  if (USE_MOCK_DATA) {
    return new Promise(resolve => {
      setTimeout(() => {
        let similarQuestions = mockSimilarQuestions.filter(s => s.originalQuestionId === questionId)
        
        if (params?.difficulty) {
          similarQuestions = similarQuestions.filter(s => s.difficulty === params.difficulty)
        }
        if (params?.limit) {
          similarQuestions = similarQuestions.slice(0, params.limit)
        }
        
        resolve({
          code: 200,
          success: true,
          message: 'success',
          timestamp: new Date().toISOString(),
          data: similarQuestions
        })
      }, 400)
    })
  }
  
  return request.get(`/api/error-questions/${questionId}/similar`, { params })
}

// 生成相似题目
export const generateSimilarQuestions = (
  questionId: string,
  params?: {
    count?: number
    difficulty?: 'easier' | 'similar' | 'harder'
  }
): Promise<ApiResponse<SimilarQuestion[]>> => {
  if (USE_MOCK_DATA) {
    return new Promise(resolve => {
      setTimeout(() => {
        const newSimilarQuestions: SimilarQuestion[] = Array.from({ length: params?.count || 3 }, (_, index) => ({
          id: `similar-generated-${Date.now()}-${index}`,
          originalQuestionId: questionId,
          question: {
            id: `q-generated-${index}`,
            content: `生成的相似题目 ${index + 1}`,
            type: 'single',
            options: [
              { key: 'A', value: '选项A' },
              { key: 'B', value: '选项B' },
              { key: 'C', value: '选项C' },
              { key: 'D', value: '选项D' }
            ],
            correctAnswer: 'B',
            explanation: '这是生成的解释',
            subject: '数学',
            difficulty: 'medium',
            knowledgePoints: ['知识点']
          },
          similarity: 0.7 + Math.random() * 0.3,
          similarityReasons: ['AI生成的相似题目'],
          difficulty: params?.difficulty || 'similar',
          source: 'ai',
          createdAt: new Date()
        }))
        
        resolve({
          code: 200,
          success: true,
          message: 'success',
          timestamp: new Date().toISOString(),
          data: newSimilarQuestions
        })
      }, 1500)
    })
  }
  
  return request.post(`/api/error-questions/${questionId}/generate-similar`, params)
}

// 获取错题分析
export const getErrorAnalysis = (
  studentId: string,
  params?: {
    subject?: string
    startDate?: string
    endDate?: string
  }
): Promise<ApiResponse<ErrorAnalysis>> => {
  if (USE_MOCK_DATA) {
    return new Promise(resolve => {
      setTimeout(() => {
        const analysis: ErrorAnalysis = {
          studentId,
          subject: params?.subject || '数学',
          totalErrors: mockErrorQuestions.filter(e => e.studentId === studentId).length,
          errorTypes: [
            { type: 'conceptual', count: 3, percentage: 60 },
            { type: 'misunderstanding', count: 2, percentage: 40 }
          ],
          knowledgePointErrors: [
            { knowledgePoint: '方程组', errorCount: 2, errorRate: 40 },
            { knowledgePoint: '质数', errorCount: 1, errorRate: 20 },
            { knowledgePoint: '代数运算', errorCount: 2, errorRate: 40 }
          ],
          difficultyDistribution: [
            { difficulty: 'easy', count: 1, percentage: 20 },
            { difficulty: 'medium', count: 3, percentage: 60 },
            { difficulty: 'hard', count: 1, percentage: 20 }
          ],
          trendAnalysis: [
            { date: '2024-03-01', errorCount: 2, correctRate: 0.6 },
            { date: '2024-03-02', errorCount: 3, correctRate: 0.5 },
            { date: '2024-03-03', errorCount: 1, correctRate: 0.8 }
          ]
        }
        
        resolve({
          code: 200,
          success: true,
          message: 'success',
          timestamp: new Date().toISOString(),
          data: analysis
        })
      }, 500)
    })
  }
  
  return request.get(`/api/error-questions/${studentId}/analysis`, { params })
}

// 创建错题练习会话
export const createErrorPracticeSession = (
  data: ErrorPracticeRequest
): Promise<ApiResponse<ErrorPracticeSession>> => {
  if (USE_MOCK_DATA) {
    return new Promise(resolve => {
      setTimeout(() => {
        const session: ErrorPracticeSession = {
          id: `session-${Date.now()}`,
          studentId: data.studentId,
          questions: mockErrorQuestions
            .filter(e => e.studentId === data.studentId)
            .slice(0, data.questionCount || 5)
            .map(error => ({
              question: error.question,
              similarQuestions: mockSimilarQuestions
                .filter(s => s.originalQuestionId === error.questionId)
                .slice(0, 2)
            })),
          startTime: new Date(),
          answers: {},
          score: 0,
          totalScore: 50,
          completed: false,
          performance: {
            correctCount: 0,
            incorrectCount: 0,
            accuracy: 0,
            timeSpent: 0
          }
        }
        
        resolve({
          code: 200,
          success: true,
          message: 'success',
          timestamp: new Date().toISOString(),
          data: session
        })
      }, 800)
    })
  }
  
  return request.post('/api/error-questions/practice', data)
}

// 提交练习答案
export const submitPracticeAnswer = (
  sessionId: string,
  questionId: string,
  answer: string | string[],
  timeSpent: number
): Promise<ApiResponse<{ correct: boolean; explanation: string }>> => {
  if (USE_MOCK_DATA) {
    return new Promise(resolve => {
      setTimeout(() => {
        const isCorrect = Math.random() > 0.3 // 模拟70%的正确率
        
        resolve({
          code: 200,
          success: true,
          message: 'success',
          timestamp: new Date().toISOString(),
          data: {
            correct: isCorrect,
            explanation: isCorrect ? '回答正确！' : '回答错误，请查看解析'
          }
        })
      }, 200)
    })
  }
  
  return request.post(`/api/error-questions/practice/${sessionId}/answer`, {
    questionId,
    answer,
    timeSpent
  })
}

// 完成练习会话
export const completePracticeSession = (
  sessionId: string
): Promise<ApiResponse<ErrorPracticeSession>> => {
  if (USE_MOCK_DATA) {
    return new Promise(resolve => {
      setTimeout(() => {
        resolve({
          code: 200,
          success: true,
          message: 'success',
          timestamp: new Date().toISOString(),
          data: {} as ErrorPracticeSession
        })
      }, 300)
    })
  }
  
  return request.put(`/api/error-questions/practice/${sessionId}/complete`)
}

// 标记错题为已掌握
export const markErrorQuestionMastered = (
  errorId: string
): Promise<ApiResponse<void>> => {
  if (USE_MOCK_DATA) {
    return new Promise(resolve => {
      setTimeout(() => {
        const error = mockErrorQuestions.find(e => e.id === errorId)
        if (error) {
          error.mastered = true
        }
        resolve({
          code: 200,
          success: true,
          message: 'success',
          timestamp: new Date().toISOString(),
          data: undefined
        })
      }, 200)
    })
  }
  
  return request.put(`/api/error-questions/${errorId}/mastered`)
}

// 获取知识点掌握情况
export const getKnowledgePointMastery = (
  studentId: string,
  subject?: string
): Promise<ApiResponse<KnowledgePointMastery[]>> => {
  if (USE_MOCK_DATA) {
    return new Promise(resolve => {
      setTimeout(() => {
        const mastery: KnowledgePointMastery[] = [
          {
            knowledgePoint: '方程组',
            subject: '数学',
            errorCount: 2,
            totalCount: 5,
            errorRate: 0.4,
            masteryLevel: 'intermediate',
            lastStudiedAt: new Date('2024-03-01'),
            recommendedActions: ['多做练习', '理解概念']
          },
          {
            knowledgePoint: '质数',
            subject: '数学',
            errorCount: 1,
            totalCount: 3,
            errorRate: 0.33,
            masteryLevel: 'advanced',
            lastStudiedAt: new Date('2024-03-02'),
            recommendedActions: ['巩固练习']
          }
        ]
        
        resolve({
          code: 200,
          success: true,
          message: 'success',
          timestamp: new Date().toISOString(),
          data: mastery
        })
      }, 400)
    })
  }
  
  return request.get(`/api/error-questions/${studentId}/mastery`, { params: { subject } })
}