import { describe, it, expect } from 'vitest'
import {
  validateEmail,
  validatePhone,
  validateIdCard,
  validateStudentNumber,
  validatePassword,
  validateScore,
  validatePercentage,
  validateUrl,
  validateIpAddress,
  validate,
  validateForm,
  sanitizeData
} from '@/utils/validation'
import type { ValidationRule } from '@/types'

describe('Validation Utils', () => {
  describe('validateEmail', () => {
    it('validates correct email addresses', () => {
      expect(validateEmail('test@example.com')).toBe(true)
      expect(validateEmail('user.name@domain.co.uk')).toBe(true)
      expect(validateEmail('test+tag@example.org')).toBe(true)
    })

    it('rejects invalid email addresses', () => {
      expect(validateEmail('invalid-email')).toBe(false)
      expect(validateEmail('test@')).toBe(false)
      expect(validateEmail('@example.com')).toBe(false)
      expect(validateEmail('test..test@example.com')).toBe(false)
      expect(validateEmail('')).toBe(false)
    })
  })

  describe('validatePhone', () => {
    it('validates correct Chinese phone numbers', () => {
      expect(validatePhone('13812345678')).toBe(true)
      expect(validatePhone('15987654321')).toBe(true)
      expect(validatePhone('18611111111')).toBe(true)
    })

    it('rejects invalid phone numbers', () => {
      expect(validatePhone('12812345678')).toBe(false) // starts with 12
      expect(validatePhone('1381234567')).toBe(false) // too short
      expect(validatePhone('138123456789')).toBe(false) // too long
      expect(validatePhone('abcdefghijk')).toBe(false) // not numbers
      expect(validatePhone('')).toBe(false)
    })
  })

  describe('validateIdCard', () => {
    it('validates correct ID card formats', () => {
      expect(validateIdCard('123456789012345')).toBe(true) // 15 digits
      expect(validateIdCard('123456789012345678')).toBe(true) // 18 digits
      expect(validateIdCard('12345678901234567X')).toBe(true) // 17 digits + X
      expect(validateIdCard('12345678901234567x')).toBe(true) // 17 digits + x
    })

    it('rejects invalid ID card formats', () => {
      expect(validateIdCard('12345678901234')).toBe(false) // too short
      expect(validateIdCard('1234567890123456789')).toBe(false) // too long
      expect(validateIdCard('12345678901234567Y')).toBe(false) // invalid letter
      expect(validateIdCard('abcdefghijklmno')).toBe(false) // not numbers
      expect(validateIdCard('')).toBe(false)
    })
  })

  describe('validateStudentNumber', () => {
    it('validates correct student numbers', () => {
      expect(validateStudentNumber('12345678')).toBe(true) // 8 digits
      expect(validateStudentNumber('123456789012')).toBe(true) // 12 digits
      expect(validateStudentNumber('1234567890')).toBe(true) // 10 digits
    })

    it('rejects invalid student numbers', () => {
      expect(validateStudentNumber('1234567')).toBe(false) // too short
      expect(validateStudentNumber('1234567890123')).toBe(false) // too long
      expect(validateStudentNumber('abcd1234')).toBe(false) // contains letters
      expect(validateStudentNumber('')).toBe(false)
    })
  })

  describe('validatePassword', () => {
    it('validates strong passwords', () => {
      const result = validatePassword('StrongPass123!')
      expect(result.valid).toBe(true)
      expect(result.strength).toBe('strong')
    })

    it('validates medium strength passwords', () => {
      const result = validatePassword('Password123')
      expect(result.valid).toBe(true)
      expect(result.strength).toBe('medium')
    })

    it('rejects weak passwords', () => {
      const result = validatePassword('weak')
      expect(result.valid).toBe(false)
      expect(result.strength).toBe('weak')
    })

    it('rejects passwords that are too short', () => {
      const result = validatePassword('12345')
      expect(result.valid).toBe(false)
      expect(result.message).toContain('密码长度至少6位')
    })

    it('provides appropriate strength messages', () => {
      expect(validatePassword('StrongPass123!').message).toContain('很强')
      expect(validatePassword('Password123').message).toContain('中等')
      expect(validatePassword('weakpass').message).toContain('太弱')
    })
  })

  describe('validateScore', () => {
    it('validates scores within range', () => {
      expect(validateScore(0)).toBe(true)
      expect(validateScore(50)).toBe(true)
      expect(validateScore(100)).toBe(true)
      expect(validateScore(85.5)).toBe(true)
    })

    it('validates scores with custom max score', () => {
      expect(validateScore(120, 150)).toBe(true)
      expect(validateScore(150, 150)).toBe(true)
    })

    it('rejects invalid scores', () => {
      expect(validateScore(-1)).toBe(false)
      expect(validateScore(101)).toBe(false)
      expect(validateScore(Infinity)).toBe(false)
      expect(validateScore(NaN)).toBe(false)
    })
  })

  describe('validatePercentage', () => {
    it('validates percentages within range', () => {
      expect(validatePercentage(0)).toBe(true)
      expect(validatePercentage(50)).toBe(true)
      expect(validatePercentage(100)).toBe(true)
      expect(validatePercentage(85.5)).toBe(true)
    })

    it('rejects invalid percentages', () => {
      expect(validatePercentage(-1)).toBe(false)
      expect(validatePercentage(101)).toBe(false)
      expect(validatePercentage(Infinity)).toBe(false)
      expect(validatePercentage(NaN)).toBe(false)
    })
  })

  describe('validateUrl', () => {
    it('validates correct URLs', () => {
      expect(validateUrl('https://example.com')).toBe(true)
      expect(validateUrl('http://localhost:3000')).toBe(true)
      expect(validateUrl('ftp://files.example.com')).toBe(true)
    })

    it('rejects invalid URLs', () => {
      expect(validateUrl('not-a-url')).toBe(false)
      expect(validateUrl('http://')).toBe(false)
      expect(validateUrl('')).toBe(false)
    })
  })

  describe('validateIpAddress', () => {
    it('validates correct IP addresses', () => {
      expect(validateIpAddress('192.168.1.1')).toBe(true)
      expect(validateIpAddress('127.0.0.1')).toBe(true)
      expect(validateIpAddress('255.255.255.255')).toBe(true)
      expect(validateIpAddress('0.0.0.0')).toBe(true)
    })

    it('rejects invalid IP addresses', () => {
      expect(validateIpAddress('256.1.1.1')).toBe(false)
      expect(validateIpAddress('192.168.1')).toBe(false)
      expect(validateIpAddress('192.168.1.1.1')).toBe(false)
      expect(validateIpAddress('not-an-ip')).toBe(false)
      expect(validateIpAddress('')).toBe(false)
    })
  })

  describe('validate', () => {
    it('validates required fields', () => {
      const rules: ValidationRule[] = [{ required: true, message: '必填项' }]
      
      expect(validate('value', rules).valid).toBe(true)
      expect(validate('', rules).valid).toBe(false)
      expect(validate(null, rules).valid).toBe(false)
      expect(validate(undefined, rules).valid).toBe(false)
    })

    it('validates minimum length/value', () => {
      const rules: ValidationRule[] = [{ min: 5, message: '最小长度5' }]
      
      expect(validate('12345', rules).valid).toBe(true)
      expect(validate('123456', rules).valid).toBe(true)
      expect(validate('1234', rules).valid).toBe(false)
      expect(validate(10, rules).valid).toBe(true)
      expect(validate(4, rules).valid).toBe(false)
    })

    it('validates maximum length/value', () => {
      const rules: ValidationRule[] = [{ max: 10, message: '最大长度10' }]
      
      expect(validate('1234567890', rules).valid).toBe(true)
      expect(validate('123456789', rules).valid).toBe(true)
      expect(validate('12345678901', rules).valid).toBe(false)
      expect(validate(10, rules).valid).toBe(true)
      expect(validate(11, rules).valid).toBe(false)
    })

    it('validates with regex pattern', () => {
      const rules: ValidationRule[] = [{ pattern: /^\d+$/, message: '只能是数字' }]
      
      expect(validate('12345', rules).valid).toBe(true)
      expect(validate('abc', rules).valid).toBe(false)
      expect(validate('123abc', rules).valid).toBe(false)
    })

    it('validates with custom validator', () => {
      const rules: ValidationRule[] = [{
        validator: (value) => value === 'valid' || '值必须是valid',
        message: '自定义验证失败'
      }]
      
      expect(validate('valid', rules).valid).toBe(true)
      expect(validate('invalid', rules).valid).toBe(false)
      expect(validate('invalid', rules).message).toBe('值必须是valid')
    })

    it('skips validation for empty non-required fields', () => {
      const rules: ValidationRule[] = [
        { min: 5, message: '最小长度5' },
        { pattern: /^\d+$/, message: '只能是数字' }
      ]
      
      expect(validate('', rules).valid).toBe(true)
      expect(validate(null, rules).valid).toBe(true)
      expect(validate(undefined, rules).valid).toBe(true)
    })

    it('validates multiple rules in sequence', () => {
      const rules: ValidationRule[] = [
        { required: true, message: '必填项' },
        { min: 3, message: '最小长度3' },
        { max: 10, message: '最大长度10' },
        { pattern: /^[a-zA-Z]+$/, message: '只能是字母' }
      ]
      
      expect(validate('abc', rules).valid).toBe(true)
      expect(validate('', rules).valid).toBe(false)
      expect(validate('ab', rules).valid).toBe(false)
      expect(validate('abcdefghijk', rules).valid).toBe(false)
      expect(validate('abc123', rules).valid).toBe(false)
    })
  })

  describe('validateForm', () => {
    it('validates entire form data', () => {
      const data = {
        name: 'John',
        email: 'john@example.com',
        age: 25
      }
      
      const rules = {
        name: [{ required: true, message: '姓名必填' }],
        email: [
          { required: true, message: '邮箱必填' },
          { pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: '邮箱格式不正确' }
        ],
        age: [
          { required: true, message: '年龄必填' },
          { min: 18, message: '年龄不能小于18' }
        ]
      }
      
      const result = validateForm(data, rules)
      expect(result.valid).toBe(true)
      expect(Object.keys(result.errors)).toHaveLength(0)
    })

    it('returns validation errors for invalid data', () => {
      const data = {
        name: '',
        email: 'invalid-email',
        age: 16
      }
      
      const rules = {
        name: [{ required: true, message: '姓名必填' }],
        email: [
          { required: true, message: '邮箱必填' },
          { pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: '邮箱格式不正确' }
        ],
        age: [
          { required: true, message: '年龄必填' },
          { min: 18, message: '年龄不能小于18' }
        ]
      }
      
      const result = validateForm(data, rules)
      expect(result.valid).toBe(false)
      expect(result.errors.name).toBe('姓名必填')
      expect(result.errors.email).toBe('邮箱格式不正确')
      expect(result.errors.age).toBe('年龄不能小于18')
    })
  })

  describe('sanitizeData', () => {
    it('trims string values', () => {
      expect(sanitizeData('  hello  ')).toBe('hello')
      expect(sanitizeData('test')).toBe('test')
    })

    it('sanitizes array values', () => {
      const input = ['  hello  ', '  world  ', 123]
      const expected = ['hello', 'world', 123]
      expect(sanitizeData(input)).toEqual(expected)
    })

    it('sanitizes object values', () => {
      const input = {
        name: '  John  ',
        email: '  john@example.com  ',
        age: 25,
        tags: ['  tag1  ', '  tag2  ']
      }
      
      const expected = {
        name: 'John',
        email: 'john@example.com',
        age: 25,
        tags: ['tag1', 'tag2']
      }
      
      expect(sanitizeData(input)).toEqual(expected)
    })

    it('handles nested objects', () => {
      const input = {
        user: {
          name: '  John  ',
          profile: {
            bio: '  Developer  '
          }
        }
      }
      
      const expected = {
        user: {
          name: 'John',
          profile: {
            bio: 'Developer'
          }
        }
      }
      
      expect(sanitizeData(input)).toEqual(expected)
    })

    it('returns non-string values unchanged', () => {
      expect(sanitizeData(123)).toBe(123)
      expect(sanitizeData(true)).toBe(true)
      expect(sanitizeData(null)).toBe(null)
      expect(sanitizeData(undefined)).toBe(undefined)
    })
  })
})