/**
 * 上传模块模拟数据
 */

import { AssignmentType, AssignmentStatus } from '@/types/assignment'
import type { Assignment } from '@/types/assignment'
import type { ProgressInfo } from '@/types/common'

// 模拟作业列表
export const mockAssignments: Assignment[] = [
  {
    id: 'assignment-1',
    title: '数学作业 - 函数与方程',
    type: AssignmentType.HOMEWORK,
    files: [],
    createdAt: new Date('2025-07-30T09:00:00'),
    status: AssignmentStatus.UPLOADED,
    description: '本次作业主要考察学生对函数与方程的理解和应用能力',
    maxScore: 100,
    classId: 'class-1',
    teacherId: 'teacher-1'
  },
  {
    id: 'assignment-2',
    title: '语文作文 - 记叙文写作',
    type: AssignmentType.ESSAY,
    files: [],
    createdAt: new Date('2025-07-29T14:30:00'),
    status: AssignmentStatus.UPLOADED,
    description: '以"我的理想"为题，写一篇记叙文',
    maxScore: 100,
    classId: 'class-1',
    teacherId: 'teacher-1'
  },
  {
    id: 'assignment-3',
    title: '英语作业 - 时态练习',
    type: AssignmentType.HOMEWORK,
    files: [],
    createdAt: new Date('2025-07-28T16:45:00'),
    status: AssignmentStatus.UPLOADED,
    description: '练习各种时态的正确使用',
    maxScore: 100,
    classId: 'class-1',
    teacherId: 'teacher-1'
  },
  {
    id: 'assignment-4',
    title: '物理实验报告',
    type: AssignmentType.TEST,
    files: [],
    createdAt: new Date('2025-07-27T10:15:00'),
    status: AssignmentStatus.UPLOADED,
    description: '力学实验报告',
    maxScore: 100,
    classId: 'class-1',
    teacherId: 'teacher-1'
  },
  {
    id: 'assignment-5',
    title: '化学作业 - 化学反应',
    type: AssignmentType.HOMEWORK,
    files: [],
    createdAt: new Date('2025-07-26T13:20:00'),
    status: AssignmentStatus.UPLOADED,
    description: '化学反应方程式练习',
    maxScore: 100,
    classId: 'class-1',
    teacherId: 'teacher-1'
  }
]

// 模拟上传进度信息
export const mockProgressInfo: ProgressInfo = {
  current: 0,
  total: 100,
  percentage: 0,
  status: 'pending'
} 