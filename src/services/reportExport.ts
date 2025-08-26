/**
 * PDF/Word 报告生成服务
 */
import type { CompleteReportData } from '@/types/report'

export class ReportExportService {
  /**
   * 生成PDF报告
   */
  static async generatePDF(reportData: CompleteReportData): Promise<Blob> {
    // 在实际项目中，这里会使用 jsPDF、puppeteer 或其他PDF生成库
    // 现在先返回一个模拟的PDF Blob
    return new Promise((resolve) => {
      setTimeout(() => {
        // 创建模拟PDF内容
        const pdfContent = this.createPDFContent(reportData)
        const blob = new Blob([pdfContent], { type: 'application/pdf' })
        resolve(blob)
      }, 2000)
    })
  }

  /**
   * 生成Word报告
   */
  static async generateWord(reportData: CompleteReportData): Promise<Blob> {
    // 在实际项目中，这里会使用 docx 或其他Word生成库
    // 现在先返回一个模拟的Word Blob
    return new Promise((resolve) => {
      setTimeout(() => {
        // 创建模拟Word内容
        const wordContent = this.createWordContent(reportData)
        const blob = new Blob([wordContent], { 
          type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' 
        })
        resolve(blob)
      }, 2000)
    })
  }

  /**
   * 创建PDF内容（简化版）
   */
  private static createPDFContent(reportData: CompleteReportData): string {
    // 这里应该使用PDF生成库，现在返回HTML格式作为示例
    const reportTitle = this.getReportTitle(reportData);
    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>${reportTitle}</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; margin: 40px; }
        .header { text-align: center; margin-bottom: 40px; }
        .title { font-size: 24px; font-weight: bold; margin-bottom: 20px; }
        .info { margin-bottom: 10px; }
        .section { margin-bottom: 30px; }
        .section-title { font-size: 18px; font-weight: bold; margin-bottom: 15px; border-bottom: 1px solid #ccc; }
        .overview { display: flex; justify-content: space-around; margin-bottom: 20px; }
        .overview-item { text-align: center; }
        .overview-value { font-size: 20px; font-weight: bold; color: #333; }
        .overview-label { font-size: 14px; color: #666; }
        .weakness-item { margin-bottom: 10px; padding: 10px; background: #f5f5f5; border-left: 3px solid #e74c3c; }
        .star { color: #f39c12; }
        .rating { display: flex; gap: 2px; }
        ul { padding-left: 20px; }
        li { margin-bottom: 5px; }
        .point-item { margin-bottom: 15px; padding: 15px; background: #f9f9f9; border: 1px solid #ddd; }
        .question-item { margin-bottom: 20px; padding: 15px; background: #f9f9f9; border: 1px solid #ddd; }
    </style>
</head>
<body>
    <div class="header">
        <div class="title">${reportTitle}</div>
        <div class="info">学生姓名: ${reportData.basicInfo.studentName}</div>
        <div class="info">班级: ${reportData.basicInfo.className}</div>
        <div class="info">作业名称: ${reportData.basicInfo.assignmentName}</div>
        <div class="info">生成时间: ${reportData.basicInfo.generatedAt.toLocaleDateString('zh-CN')}</div>
    </div>

    <div class="section">
        <div class="section-title">学情数据</div>
        <div class="overview">
            <div class="overview-item">
                <div class="overview-value">${reportData.learningData.totalScore}</div>
                <div class="overview-label">总分</div>
            </div>
            <div class="overview-item">
                <div class="overview-value">${reportData.learningData.averageScore}</div>
                <div class="overview-label">平均分</div>
            </div>
            <div class="overview-item">
                <div class="overview-value">${reportData.learningData.rank}/${reportData.learningData.totalStudents}</div>
                <div class="overview-label">班级排名</div>
            </div>
            <div class="overview-item">
                <div class="overview-value">${(reportData.learningData.correctRate * 100).toFixed(1)}%</div>
                <div class="overview-label">正确率</div>
            </div>
        </div>
        
        <h3>弱点分析</h3>
        ${reportData.learningData.weaknessAnalysis.map(weakness => `
            <div class="weakness-item">
                <div><strong>${weakness.subject} - ${weakness.topic}</strong></div>
                <div class="rating">
                    ${Array(5).fill(0).map((_, i) => 
                      `<span class="star">${i < weakness.weaknessLevel ? '★' : '☆'}</span>`
                    ).join('')}
                </div>
                <div>错误率: ${(weakness.errorRate * 100).toFixed(1)}%</div>
                <div>改进建议: ${weakness.improvement}</div>
            </div>
        `).join('')}
    </div>

    <div class="section">
        <div class="section-title">学情总结</div>
        <p><strong>整体表现:</strong> ${reportData.learningSummary.overallPerformance}</p>
        
        <p><strong>优势:</strong></p>
        <ul>
            ${reportData.learningSummary.strengths.map(strength => `<li>${strength}</li>`).join('')}
        </ul>
        
        <p><strong>待提高:</strong></p>
        <ul>
            ${reportData.learningSummary.weaknesses.map(weakness => `<li>${weakness}</li>`).join('')}
        </ul>
        
        <p><strong>进步情况:</strong> ${reportData.learningSummary.progress}</p>
    </div>

    <div class="section">
        <div class="section-title">备考建议</div>
        <p><strong>学习计划:</strong> ${reportData.examAdvice.studyPlan}</p>
        
        <p><strong>重点知识点:</strong></p>
        <ul>
            ${reportData.examAdvice.keyPoints.map(point => `<li>${point}</li>`).join('')}
        </ul>
        
        <p><strong>常见错误:</strong></p>
        <ul>
            ${reportData.examAdvice.commonMistakes.map(mistake => `<li>${mistake}</li>`).join('')}
        </ul>
        
        <p><strong>时间安排:</strong> ${reportData.examAdvice.timeline}</p>
    </div>

    <div class="section">
        <div class="section-title">考点分析</div>
        ${reportData.examPointAnalysis.map(point => `
            <div class="point-item">
                <div><strong>${point.chapter}</strong> - ${point.knowledgePoint}</div>
                <div>难度: ${point.difficulty}星 | 重要性: ${point.importance}星 | 易错指数: ${(point.errorRate * 100).toFixed(1)}%</div>
                <div>掌握程度: ${point.masteryLevel}%</div>
                <div><strong>常见错误:</strong></div>
                <ul>
                    ${point.commonErrors.map(error => `<li>${error}</li>`).join('')}
                </ul>
                ${point.examples.map(example => `
                    <div style="margin-top: 10px;">
                        <div><strong>例题:</strong> ${example.question}</div>
                        <div><strong>答案:</strong> ${example.answer}</div>
                        <div><strong>解析:</strong> ${example.explanation}</div>
                    </div>
                `).join('')}
            </div>
        `).join('')}
    </div>

    <div class="section">
        <div class="section-title">弱点训练试题</div>
        ${reportData.weaknessTraining.map(question => `
            <div class="question-item">
                <div><strong>${this.getQuestionTypeText(question.type)}</strong> (难度: ${question.difficulty}星)</div>
                <div style="margin: 10px 0;">${question.question}</div>
                ${question.options ? `
                    <div style="margin: 10px 0;">
                        ${question.options.map((option, index) => 
                          `<div>${String.fromCharCode(65 + index)}. ${option}</div>`
                        ).join('')}
                    </div>
                ` : ''}
                <div><strong>正确答案:</strong> ${question.correctAnswer}</div>
                <div><strong>解析:</strong> ${question.explanation}</div>
            </div>
        `).join('')}
    </div>
</body>
</html>
    `
  }

  /**
   * 创建Word内容（简化版）
   */
  private static createWordContent(reportData: CompleteReportData): string {
    // 这里应该使用Word生成库，现在返回HTML格式作为示例
    return this.createPDFContent(reportData)
  }

  /**
   * 获取题目类型文本
   */
  private static getQuestionTypeText(type: string): string {
    const typeMap: Record<string, string> = {
      'multiple_choice': '选择题',
      'fill_blank': '填空题',
      'essay': '问答题',
      'calculation': '计算题'
    }
    return typeMap[type] || type
  }

  /**
   * 获取报告标题
   */
  private static getReportTitle(reportData: CompleteReportData): string {
    if (reportData.basicInfo.reportType === 'individual') {
      return reportData.basicInfo.studentName + '个人学情报告分析'
    } else {
      return '班级学情报告分析'
    }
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
   * 生成报告文件名
   */
  static generateFilename(reportData: CompleteReportData, format: 'pdf' | 'word'): string {
    const timestamp = new Date().toISOString().slice(0, 10)
    const studentName = reportData.basicInfo.studentName
    const assignmentName = reportData.basicInfo.assignmentName
    
    return `${studentName}_${assignmentName}_学情报告_${timestamp}.${format === 'pdf' ? 'pdf' : 'docx'}`
  }
}