/**
 * 文件处理工具函数
 */

// 支持的文件类型
export const SUPPORTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
export const SUPPORTED_DOCUMENT_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
]
export const SUPPORTED_FILE_TYPES = [...SUPPORTED_IMAGE_TYPES, ...SUPPORTED_DOCUMENT_TYPES]

// 文件大小限制 (MB)
export const MAX_FILE_SIZE = 50 * 1024 * 1024 // 50MB

/**
 * 格式化文件大小
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

/**
 * 获取文件扩展名
 */
export function getFileExtension(filename: string): string {
  return filename.slice((filename.lastIndexOf('.') - 1 >>> 0) + 2).toLowerCase()
}

/**
 * 获取文件类型
 */
export function getFileType(file: File): 'image' | 'document' | 'unknown' {
  if (SUPPORTED_IMAGE_TYPES.includes(file.type)) {
    return 'image'
  }
  if (SUPPORTED_DOCUMENT_TYPES.includes(file.type)) {
    return 'document'
  }
  return 'unknown'
}

/**
 * 验证文件类型
 */
export function validateFileType(file: File): boolean {
  return SUPPORTED_FILE_TYPES.includes(file.type)
}

/**
 * 验证文件大小
 */
export function validateFileSize(file: File): boolean {
  return file.size <= MAX_FILE_SIZE
}

/**
 * 验证文件
 */
export function validateFile(file: File): { valid: boolean; error?: string } {
  if (!validateFileType(file)) {
    return {
      valid: false,
      error: '不支持的文件类型，请上传图片或文档文件'
    }
  }
  
  if (!validateFileSize(file)) {
    return {
      valid: false,
      error: `文件大小不能超过 ${formatFileSize(MAX_FILE_SIZE)}`
    }
  }
  
  return { valid: true }
}

/**
 * 读取文件为Base64
 */
export function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

/**
 * 读取文件为文本
 */
export function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsText(file)
  })
}

/**
 * 压缩图片
 */
export function compressImage(
  file: File, 
  maxWidth: number = 1920, 
  maxHeight: number = 1080, 
  quality: number = 0.8
): Promise<File> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const img = new Image()
    
    img.onload = () => {
      // 计算压缩后的尺寸
      let { width, height } = img
      
      if (width > maxWidth) {
        height = (height * maxWidth) / width
        width = maxWidth
      }
      
      if (height > maxHeight) {
        width = (width * maxHeight) / height
        height = maxHeight
      }
      
      canvas.width = width
      canvas.height = height
      
      // 绘制压缩后的图片
      ctx?.drawImage(img, 0, 0, width, height)
      
      canvas.toBlob(
        (blob) => {
          if (blob) {
            const compressedFile = new File([blob], file.name, {
              type: file.type,
              lastModified: Date.now()
            })
            resolve(compressedFile)
          } else {
            reject(new Error('图片压缩失败'))
          }
        },
        file.type,
        quality
      )
    }
    
    img.onerror = reject
    img.src = URL.createObjectURL(file)
  })
}

/**
 * 生成文件预览URL
 */
export function createPreviewUrl(file: File): string {
  return URL.createObjectURL(file)
}

/**
 * 释放预览URL
 */
export function revokePreviewUrl(url: string): void {
  URL.revokeObjectURL(url)
}

/**
 * 下载文件
 */
export function downloadFile(url: string, filename: string): void {
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

/**
 * 高级图片压缩选项
 */
export interface ImageCompressOptions {
  // 压缩质量 (0-1)
  quality?: number
  // 最大宽度
  maxWidth?: number
  // 最大高度
  maxHeight?: number
  // 输出格式
  outputFormat?: 'image/jpeg' | 'image/png' | 'image/webp'
  // 是否保持宽高比
  maintainAspectRatio?: boolean
}

/**
 * 高级图片压缩
 */
export function compressImageAdvanced(
  file: File,
  options: ImageCompressOptions = {}
): Promise<File> {
  return new Promise((resolve, reject) => {
    const {
      quality = 0.8,
      maxWidth = 1920,
      maxHeight = 1080,
      outputFormat = 'image/jpeg',
      maintainAspectRatio = true
    } = options

    if (!SUPPORTED_IMAGE_TYPES.includes(file.type)) {
      reject(new Error('文件不是图片格式'))
      return
    }

    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const img = new Image()

    img.onload = () => {
      let { width, height } = img

      // 计算压缩后的尺寸
      if (width > maxWidth || height > maxHeight) {
        if (maintainAspectRatio) {
          const ratio = Math.min(maxWidth / width, maxHeight / height)
          width *= ratio
          height *= ratio
        } else {
          width = Math.min(width, maxWidth)
          height = Math.min(height, maxHeight)
        }
      }

      canvas.width = width
      canvas.height = height

      // 绘制图片
      ctx?.drawImage(img, 0, 0, width, height)

      // 转换为blob
      canvas.toBlob(
        (blob) => {
          if (blob) {
            const compressedFile = new File([blob], file.name, {
              type: outputFormat,
              lastModified: Date.now()
            })
            resolve(compressedFile)
          } else {
            reject(new Error('图片压缩失败'))
          }
        },
        outputFormat,
        quality
      )
    }

    img.onerror = () => reject(new Error('图片加载失败'))
    img.src = URL.createObjectURL(file)
  })
}

/**
 * 批量压缩图片
 */
export async function compressImages(
  files: File[],
  options: ImageCompressOptions = {},
  onProgress?: (completed: number, total: number) => void
): Promise<File[]> {
  const total = files.length
  const compressedFiles: File[] = []
  let completed = 0

  for (const file of files) {
    try {
      if (SUPPORTED_IMAGE_TYPES.includes(file.type)) {
        const compressedFile = await compressImageAdvanced(file, options)
        compressedFiles.push(compressedFile)
      } else {
        compressedFiles.push(file)
      }
    } catch (error) {
      console.error(`压缩文件 ${file.name} 失败:`, error)
      compressedFiles.push(file) // 压缩失败时使用原文件
    }
    
    completed++
    onProgress?.(completed, total)
  }

  return compressedFiles
}

/**
 * 获取图片尺寸
 */
export function getImageDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    if (!SUPPORTED_IMAGE_TYPES.includes(file.type)) {
      reject(new Error('文件不是图片格式'))
      return
    }

    const img = new Image()
    img.onload = () => {
      resolve({ width: img.width, height: img.height })
    }
    img.onerror = () => reject(new Error('图片加载失败'))
    img.src = URL.createObjectURL(file)
  })
}

/**
 * 创建图片缩略图
 */
export function createThumbnail(
  file: File,
  size: number = 200,
  quality: number = 0.8
): Promise<File> {
  return compressImageAdvanced(file, {
    maxWidth: size,
    maxHeight: size,
    quality,
    outputFormat: 'image/jpeg',
    maintainAspectRatio: true
  })
}

/**
 * 文件分片上传
 */
export interface FileChunk {
  chunk: Blob
  index: number
  start: number
  end: number
}

/**
 * 将文件分片
 */
export function sliceFile(file: File, chunkSize: number = 1024 * 1024): FileChunk[] {
  const chunks: FileChunk[] = []
  let start = 0
  let index = 0

  while (start < file.size) {
    const end = Math.min(start + chunkSize, file.size)
    const chunk = file.slice(start, end)
    
    chunks.push({
      chunk,
      index,
      start,
      end
    })

    start = end
    index++
  }

  return chunks
}

/**
 * 合并文件分片
 */
export function mergeFileChunks(chunks: Blob[], filename: string, type: string): File {
  const mergedBlob = new Blob(chunks, { type })
  return new File([mergedBlob], filename, { type, lastModified: Date.now() })
}

/**
 * 计算文件哈希
 */
export async function calculateFileHash(file: File): Promise<string> {
  const buffer = await file.arrayBuffer()
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
}

/**
 * 文件去重（基于内容哈希）
 */
export async function deduplicateFiles(files: File[]): Promise<File[]> {
  const hashMap = new Map<string, File>()
  
  for (const file of files) {
    try {
      const hash = await calculateFileHash(file)
      if (!hashMap.has(hash)) {
        hashMap.set(hash, file)
      }
    } catch (error) {
      console.error(`计算文件 ${file.name} 哈希失败:`, error)
      // 如果计算哈希失败，仍然保留文件
      hashMap.set(`${file.name}_${file.size}_${file.lastModified}`, file)
    }
  }
  
  return Array.from(hashMap.values())
}

/**
 * 检查文件是否损坏
 */
export async function validateFileIntegrity(file: File): Promise<boolean> {
  try {
    if (SUPPORTED_IMAGE_TYPES.includes(file.type)) {
      // 验证图片文件
      return new Promise((resolve) => {
        const img = new Image()
        img.onload = () => resolve(true)
        img.onerror = () => resolve(false)
        img.src = URL.createObjectURL(file)
      })
    }
    
    // 对于其他文件类型，检查是否能正常读取
    await file.arrayBuffer()
    return true
  } catch {
    return false
  }
}

/**
 * 批量下载文件
 */
export async function downloadMultipleFiles(
  files: Array<{ url: string; filename: string }>,
  onProgress?: (completed: number, total: number) => void
): Promise<void> {
  const total = files.length
  let completed = 0

  for (const file of files) {
    try {
      const response = await fetch(file.url)
      const blob = await response.blob()
      downloadFile(URL.createObjectURL(blob), file.filename)
      completed++
      onProgress?.(completed, total)
    } catch (error) {
      console.error(`下载文件 ${file.filename} 失败:`, error)
    }
  }
}