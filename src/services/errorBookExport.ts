/**
 * 错题本导出服务
 */
import type { ErrorQuestion, SimilarQuestion } from '@/types'

export class ErrorBookExportService {
  /**
   * 生成错题本PDF
   */
  static async generateErrorBookPDF(errorQuestions: ErrorQuestion[]): Promise<Blob> {
    // 在实际项目中，这里会使用 jsPDF 或其他PDF生成库
    // 现在先返回一个模拟的PDF Blob
    return new Promise((resolve) => {
      setTimeout(() => {
        const pdfContent = this.createErrorBookPDFContent(errorQuestions)
        const blob = new Blob([pdfContent], { type: 'application/pdf' })
        resolve(blob)
      }, 1000)
    })
  }

  /**
   * 生成错题本Word
   */
  static async generateErrorBookWord(errorQuestions: ErrorQuestion[]): Promise<Blob> {
    // 在实际项目中，这里会使用 docx 或其他Word生成库
    // 现在先返回一个模拟的Word Blob
    return new Promise((resolve) => {
      setTimeout(() => {
        const wordContent = this.createErrorBookWordContent(errorQuestions)
        const blob = new Blob([wordContent], { 
          type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' 
        })
        resolve(blob)
      }, 1000)
    })
  }

  /**
   * 生成易错题相似题PDF
   */
  static async generateSimilarQuestionsPDF(similarQuestions: SimilarQuestion[]): Promise<Blob> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const pdfContent = this.createSimilarQuestionsPDFContent(similarQuestions)
        const blob = new Blob([pdfContent], { type: 'application/pdf' })
        resolve(blob)
      }, 1000)
    })
  }

  /**
   * 生成易错题相似题Word
   */
  static async generateSimilarQuestionsWord(similarQuestions: SimilarQuestion[]): Promise<Blob> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const wordContent = this.createSimilarQuestionsWordContent(similarQuestions)
        const blob = new Blob([wordContent], { 
          type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' 
        })
        resolve(blob)
      }, 1000)
    })
  }

  /**
   * 创建错题本PDF内容
   */
  private static createErrorBookPDFContent(errorQuestions: ErrorQuestion[]): string {
    const timestamp = new Date().toLocaleDateString('zh-CN')
    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>错题本_${timestamp}</title>
    <style>
        body { font-family: 'Microsoft YaHei', Arial, sans-serif; line-height: 1.6; margin: 40px; }
        .header { text-align: center; margin-bottom: 30px; }
        .title { font-size: 24px; font-weight: bold; margin-bottom: 10px; }
        .subtitle { font-size: 16px; color: #666; margin-bottom: 20px; }
        .stats { display: flex; justify-content: space-around; margin-bottom: 30px; }
        .stat-item { text-align: center; }
        .stat-value { font-size: 20px; font-weight: bold; color: #333; }
        .stat-label { font-size: 14px; color: #666; }
        .error-item { margin-bottom: 30px; padding: 20px; border: 1px solid #ddd; border-radius: 8px; }
        .error-header { margin-bottom: 15px; }
        .error-title { font-size: 18px; font-weight: bold; margin-bottom: 10px; }
        .error-meta { display: flex; gap: 15px; margin-bottom: 10px; }
        .meta-tag { padding: 4px 8px; border-radius: 4px; font-size: 12px; }
        .difficulty-easy { background-color: #f0f9ff; color: #409eff; }
        .difficulty-medium { background-color: #fdf6ec; color: #e6a23c; }
        .difficulty-hard { background-color: #fef0f0; color: #f56c6c; }
        .error-type-conceptual { background-color: #fef0f0; color: #f56c6c; }
        .error-type-calculation { background-color: #fdf6ec; color: #e6a23c; }
        .error-type-misunderstanding { background-color: #f0f9ff; color: #409eff; }
        .error-type-careless { background-color: #f0f9ea; color: #67c23a; }
        .question-content { margin-bottom: 15px; padding: 15px; background-color: #f9f9f9; border-radius: 4px; }
        .answer-section { margin-bottom: 15px; }
        .answer-item { margin-bottom: 10px; }
        .answer-label { font-weight: bold; margin-right: 10px; }
        .wrong-answer { color: #f56c6c; }
        .correct-answer { color: #67c23a; }
        .explanation { margin-bottom: 15px; padding: 15px; background-color: #f0f9ff; border-radius: 4px; }
        .knowledge-points { margin-bottom: 15px; }
        .knowledge-label { font-weight: bold; margin-bottom: 5px; }
        .knowledge-tags { display: flex; gap: 8px; flex-wrap: wrap; }
        .knowledge-tag { padding: 4px 8px; background-color: #ecf5ff; color: #409eff; border-radius: 4px; font-size: 12px; }
        .footer { text-align: center; margin-top: 40px; color: #999; font-size: 12px; }
    </style>
</head>
<body>
    <div class="header">
        <div class="title">错题本</div>
        <div class="subtitle">生成时间: ${timestamp}</div>
    </div>

    <div class="stats">
        <div class="stat-item">
            <div class="stat-value">${errorQuestions.length}</div>
            <div class="stat-label">总错题数</div>
        </div>
        <div class="stat-item">
            <div class="stat-value">${errorQuestions.filter(e => e.mastered).length}</div>
            <div class="stat-label">已掌握</div>
        </div>
        <div class="stat-item">
            <div class="stat-value">${errorQuestions.filter(e => !e.mastered).length}</div>
            <div class="stat-label">待复习</div>
        </div>
    </div>

    ${errorQuestions.map((error, index) => `
        <div class="error-item">
            <div class="error-header">
                <div class="error-title">错题 ${index + 1}: ${this.truncateText(error.question.content, 100)}</div>
                <div class="error-meta">
                    <span class="meta-tag difficulty-${error.question.difficulty}">${this.getDifficultyLabel(error.question.difficulty)}</span>
                    <span class="meta-tag error-type-${error.errorType}">${this.getErrorTypeLabel(error.errorType)}</span>
                    <span>错误次数: ${error.attemptCount}</span>
                    <span>得分: ${error.score}/${error.maxScore}</span>
                    <span>状态: ${error.mastered ? '已掌握' : '待复习'}</span>
                </div>
            </div>

            <div class="question-content">
                <div><strong>题目内容:</strong></div>
                <div>${error.question.content}</div>
                ${error.question.options ? `
                    <div style="margin-top: 10px;">
                        ${error.question.options.map((option, i) => 
                          `<div>${String.fromCharCode(65 + i)}. ${option.value}</div>`
                        ).join('')}
                    </div>
                ` : ''}
            </div>

            <div class="answer-section">
                <div class="answer-item">
                    <span class="answer-label">你的答案:</span>
                    <span class="wrong-answer">${this.formatAnswer(error.studentAnswer)}</span>
                </div>
                <div class="answer-item">
                    <span class="answer-label">正确答案:</span>
                    <span class="correct-answer">${this.formatAnswer(error.question.correctAnswer)}</span>
                </div>
            </div>

            ${error.question.explanation ? `
                <div class="explanation">
                    <div><strong>解析:</strong></div>
                    <div>${error.question.explanation}</div>
                </div>
            ` : ''}

            ${error.errorAnalysis ? `
                <div class="explanation">
                    <div><strong>错误分析:</strong></div>
                    <div>${error.errorAnalysis}</div>
                </div>
            ` : ''}

            <div class="knowledge-points">
                <div class="knowledge-label">知识点:</div>
                <div class="knowledge-tags">
                    ${error.question.knowledgePoints.map(point => 
                      `<span class="knowledge-tag">${point}</span>`
                    ).join('')}
                </div>
            </div>
        </div>
    `).join('')}

    <div class="footer">
        本错题本由AI批阅系统自动生成
    </div>
</body>
</html>
    `
  }

  /**
   * 创建错题本Word内容
   */
  private static createErrorBookWordContent(errorQuestions: ErrorQuestion[]): string {
    return this.createErrorBookPDFContent(errorQuestions)
  }

  /**
   * 创建易错题相似题PDF内容
   */
  private static createSimilarQuestionsPDFContent(similarQuestions: SimilarQuestion[]): string {
    const timestamp = new Date().toLocaleDateString('zh-CN')
    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>易错题相似题_${timestamp}</title>
    <style>
        body { font-family: 'Microsoft YaHei', Arial, sans-serif; line-height: 1.6; margin: 40px; }
        .header { text-align: center; margin-bottom: 30px; }
        .title { font-size: 24px; font-weight: bold; margin-bottom: 10px; }
        .subtitle { font-size: 16px; color: #666; margin-bottom: 20px; }
        .similar-item { margin-bottom: 30px; padding: 20px; border: 1px solid #ddd; border-radius: 8px; }
        .similar-header { margin-bottom: 15px; }
        .similar-title { font-size: 18px; font-weight: bold; margin-bottom: 10px; }
        .similar-meta { display: flex; gap: 15px; margin-bottom: 10px; }
        .meta-tag { padding: 4px 8px; border-radius: 4px; font-size: 12px; }
        .difficulty-easy { background-color: #f0f9ff; color: #409eff; }
        .difficulty-medium { background-color: #fdf6ec; color: #e6a23c; }
        .difficulty-hard { background-color: #fef0f0; color: #f56c6c; }
        .similarity-high { background-color: #fef0f0; color: #f56c6c; }
        .similarity-medium { background-color: #fdf6ec; color: #e6a23c; }
        .similarity-low { background-color: #f0f9ff; color: #409eff; }
        .question-content { margin-bottom: 15px; padding: 15px; background-color: #f9f9f9; border-radius: 4px; }
        .similarity-reasons { margin-bottom: 15px; padding: 15px; background-color: #f0f9ff; border-radius: 4px; }
        .footer { text-align: center; margin-top: 40px; color: #999; font-size: 12px; }
    </style>
</head>
<body>
    <div class="header">
        <div class="title">易错题相似题</div>
        <div class="subtitle">生成时间: ${timestamp}</div>
    </div>

    <div class="stats">
        <div class="stat-item">
            <div class="stat-value">${similarQuestions.length}</div>
            <div class="stat-label">相似题总数</div>
        </div>
    </div>

    ${similarQuestions.map((similar, index) => `
        <div class="similar-item">
            <div class="similar-header">
                <div class="similar-title">相似题 ${index + 1}: ${this.truncateText(similar.question.content, 100)}</div>
                <div class="similar-meta">
                    <span class="meta-tag difficulty-${similar.question.difficulty}">${this.getDifficultyLabel(similar.question.difficulty)}</span>
                    <span class="meta-tag similarity-${this.getSimilarityLevel(similar.similarity)}">相似度: ${(similar.similarity * 100).toFixed(1)}%</span>
                    <span>学科: ${similar.question.subject}</span>
                </div>
            </div>

            <div class="question-content">
                <div><strong>题目内容:</strong></div>
                <div>${similar.question.content}</div>
                ${similar.question.options ? `
                    <div style="margin-top: 10px;">
                        ${similar.question.options.map((option, i) => 
                          `<div>${String.fromCharCode(65 + i)}. ${option.value}</div>`
                        ).join('')}
                    </div>
                ` : ''}
            </div>

            <div class="answer-section">
                <div class="answer-item">
                    <span class="answer-label">正确答案:</span>
                    <span class="correct-answer">${this.formatAnswer(similar.question.correctAnswer)}</span>
                </div>
            </div>

            ${similar.question.explanation ? `
                <div class="explanation">
                    <div><strong>解析:</strong></div>
                    <div>${similar.question.explanation}</div>
                </div>
            ` : ''}

            <div class="similarity-reasons">
                <div><strong>相似理由:</strong></div>
                <div>${similar.similarityReasons.join(', ')}</div>
            </div>

            <div class="knowledge-points">
                <div class="knowledge-label">知识点:</div>
                <div class="knowledge-tags">
                    ${similar.question.knowledgePoints.map(point => 
                      `<span class="knowledge-tag">${point}</span>`
                    ).join('')}
                </div>
            </div>
        </div>
    `).join('')}

    <div class="footer">
        本相似题由AI批阅系统自动生成
    </div>
</body>
</html>
    `
  }

  /**
   * 创建易错题相似题Word内容
   */
  private static createSimilarQuestionsWordContent(similarQuestions: SimilarQuestion[]): string {
    return this.createSimilarQuestionsPDFContent(similarQuestions)
  }

  /**
   * 获取难度标签
   */
  private static getDifficultyLabel(difficulty: string): string {
    const map: Record<string, string> = {
      easy: '简单',
      medium: '中等',
      hard: '困难'
    }
    return map[difficulty] || difficulty
  }

  /**
   * 获取错误类型标签
   */
  private static getErrorTypeLabel(type: string): string {
    const map: Record<string, string> = {
      conceptual: '概念错误',
      calculation: '计算错误',
      misunderstanding: '理解错误',
      careless: '粗心错误',
      other: '其他错误'
    }
    return map[type] || type
  }

  /**
   * 获取相似度等级
   */
  private static getSimilarityLevel(similarity: number): string {
    if (similarity >= 0.8) return 'high'
    if (similarity >= 0.5) return 'medium'
    return 'low'
  }

  /**
   * 格式化答案
   */
  private static formatAnswer(answer: string | string[]): string {
    if (Array.isArray(answer)) {
      return answer.join(', ')
    }
    return answer
  }

  /**
   * 截断文本
   */
  private static truncateText(text: string, maxLength: number): string {
    if (text.length <= maxLength) return text
    return text.substring(0, maxLength) + '...'
  }

  /**
   * 下载文件
   */
  static downloadFile(blob: Blob, filename: string): void {
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  }

  /**
   * 生成文件名
   */
  static generateFilename(type: 'error-book' | 'similar-questions', format: 'pdf' | 'word'): string {
    const timestamp = new Date().toISOString().slice(0, 10)
    const typeMap: Record<string, string> = {
      'error-book': '错题本',
      'similar-questions': '易错题相似题'
    }
    
    return `${typeMap[type]}_${timestamp}.${format === 'pdf' ? 'pdf' : 'docx'}`
  }
}