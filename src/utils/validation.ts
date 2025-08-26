/**
 * 数据验证工具函数
 */

import type { ValidationRule } from '@/types'

/**
 * 验证邮箱格式
 */
export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

/**
 * 验证手机号格式
 */
export function validatePhone(phone: string): boolean {
  const phoneRegex = /^1[3-9]\d{9}$/
  return phoneRegex.test(phone)
}

/**
 * 验证身份证号格式
 */
export function validateIdCard(idCard: string): boolean {
  const idCardRegex = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/
  return idCardRegex.test(idCard)
}

/**
 * 验证学号格式
 */
export function validateStudentNumber(studentNumber: string): boolean {
  // 假设学号为8-12位数字
  const studentNumberRegex = /^\d{8,12}$/
  return studentNumberRegex.test(studentNumber)
}

/**
 * 验证密码强度
 */
export function validatePassword(password: string): {
  valid: boolean
  strength: 'weak' | 'medium' | 'strong'
  message: string
} {
  if (password.length < 6) {
    return {
      valid: false,
      strength: 'weak',
      message: '密码长度至少6位'
    }
  }
  
  let strength = 0
  
  // 包含小写字母
  if (/[a-z]/.test(password)) strength++
  
  // 包含大写字母
  if (/[A-Z]/.test(password)) strength++
  
  // 包含数字
  if (/\d/.test(password)) strength++
  
  // 包含特殊字符
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength++
  
  if (strength < 2) {
    return {
      valid: false,
      strength: 'weak',
      message: '密码强度太弱，请包含字母、数字或特殊字符'
    }
  } else if (strength < 3) {
    return {
      valid: true,
      strength: 'medium',
      message: '密码强度中等'
    }
  } else {
    return {
      valid: true,
      strength: 'strong',
      message: '密码强度很强'
    }
  }
}

/**
 * 验证分数范围
 */
export function validateScore(score: number, maxScore: number = 100): boolean {
  return score >= 0 && score <= maxScore && Number.isFinite(score)
}

/**
 * 验证百分比
 */
export function validatePercentage(percentage: number): boolean {
  return percentage >= 0 && percentage <= 100 && Number.isFinite(percentage)
}

/**
 * 验证URL格式
 */
export function validateUrl(url: string): boolean {
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}

/**
 * 验证IP地址格式
 */
export function validateIpAddress(ip: string): boolean {
  const ipRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/
  return ipRegex.test(ip)
}

/**
 * 通用验证函数
 */
export function validate(value: any, rules: ValidationRule[]): { valid: boolean; message?: string } {
  for (const rule of rules) {
    // 必填验证
    if (rule.required && (value === null || value === undefined || value === '')) {
      return {
        valid: false,
        message: rule.message || '此字段为必填项'
      }
    }
    
    // 如果值为空且不是必填，跳过其他验证
    if (!rule.required && (value === null || value === undefined || value === '')) {
      continue
    }
    
    // 最小值/长度验证
    if (rule.min !== undefined) {
      const length = typeof value === 'string' ? value.length : value
      if (length < rule.min) {
        return {
          valid: false,
          message: rule.message || `最小值/长度为 ${rule.min}`
        }
      }
    }
    
    // 最大值/长度验证
    if (rule.max !== undefined) {
      const length = typeof value === 'string' ? value.length : value
      if (length > rule.max) {
        return {
          valid: false,
          message: rule.message || `最大值/长度为 ${rule.max}`
        }
      }
    }
    
    // 正则表达式验证
    if (rule.pattern && typeof value === 'string') {
      if (!rule.pattern.test(value)) {
        return {
          valid: false,
          message: rule.message || '格式不正确'
        }
      }
    }
    
    // 自定义验证函数
    if (rule.validator) {
      const result = rule.validator(value)
      if (result !== true) {
        return {
          valid: false,
          message: typeof result === 'string' ? result : rule.message || '验证失败'
        }
      }
    }
  }
  
  return { valid: true }
}

/**
 * 表单验证
 */
export function validateForm(
  data: Record<string, any>,
  rules: Record<string, ValidationRule[]>
): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {}
  
  for (const [field, fieldRules] of Object.entries(rules)) {
    const result = validate(data[field], fieldRules)
    if (!result.valid && result.message) {
      errors[field] = result.message
    }
  }
  
  return {
    valid: Object.keys(errors).length === 0,
    errors
  }
}

/**
 * 清理和标准化数据
 */
export function sanitizeData(data: any): any {
  if (typeof data === 'string') {
    return data.trim()
  }
  
  if (Array.isArray(data)) {
    return data.map(sanitizeData)
  }
  
  if (data && typeof data === 'object') {
    const sanitized: any = {}
    for (const [key, value] of Object.entries(data)) {
      sanitized[key] = sanitizeData(value)
    }
    return sanitized
  }
  
  return data
}