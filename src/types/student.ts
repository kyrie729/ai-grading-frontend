/**
 * 学生相关类型定义
 */

// 学生接口
export interface Student {
  id: string
  name: string
  studentNumber: string
  class: string
  classId: string
  avatar?: string
  email?: string
  phone?: string
  createdAt: Date
  updatedAt?: Date
}

// 学生创建参数
export interface CreateStudentParams {
  name: string
  studentNumber: string
  classId: string
  email?: string
  phone?: string
}

// 学生更新参数
export interface UpdateStudentParams {
  name?: string
  studentNumber?: string
  email?: string
  phone?: string
  avatar?: string
}

// 班级信息
export interface ClassInfo {
  id: string
  name: string
  grade: string
  teacherId: string
  studentCount: number
  createdAt: Date
  updatedAt?: Date
}