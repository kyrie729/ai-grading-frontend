<template>
  <div class="user-feedback">
    <!-- 反馈触发按钮 -->
    <el-button
      v-if="!showFeedbackForm"
      class="feedback-trigger"
      type="primary"
      circle
      @click="openFeedback"
      :icon="ChatDotRound"
    />

    <!-- 反馈表单对话框 -->
    <el-dialog
      v-model="showFeedbackForm"
      title="用户反馈"
      width="500px"
      :before-close="closeFeedback"
    >
      <el-form
        ref="feedbackFormRef"
        :model="feedbackForm"
        :rules="feedbackRules"
        label-width="80px"
      >
        <!-- 反馈类型 -->
        <el-form-item label="反馈类型" prop="type">
          <el-select
            v-model="feedbackForm.type"
            placeholder="请选择反馈类型"
            style="width: 100%"
          >
            <el-option
              v-for="type in feedbackTypes"
              :key="type.value"
              :label="type.label"
              :value="type.value"
              :icon="type.icon"
            />
          </el-select>
        </el-form-item>

        <!-- 页面信息 -->
        <el-form-item label="相关页面">
          <el-input
            v-model="feedbackForm.page"
            readonly
            placeholder="当前页面"
          />
        </el-form-item>

        <!-- 反馈内容 -->
        <el-form-item label="详细描述" prop="content">
          <el-input
            v-model="feedbackForm.content"
            type="textarea"
            :rows="4"
            placeholder="请详细描述您遇到的问题或建议..."
            maxlength="500"
            show-word-limit
          />
        </el-form-item>

        <!-- 严重程度 -->
        <el-form-item label="严重程度" v-if="feedbackForm.type === 'bug'">
          <el-radio-group v-model="feedbackForm.severity">
            <el-radio value="low">轻微</el-radio>
            <el-radio value="medium">中等</el-radio>
            <el-radio value="high">严重</el-radio>
            <el-radio value="critical">紧急</el-radio>
          </el-radio-group>
        </el-form-item>

        <!-- 满意度评分 -->
        <el-form-item label="满意度" v-if="feedbackForm.type === 'general'">
          <el-rate
            v-model="feedbackForm.rating"
            :max="5"
            show-text
            :texts="ratingTexts"
          />
        </el-form-item>

        <!-- 联系方式 -->
        <el-form-item label="联系方式">
          <el-input
            v-model="feedbackForm.contact"
            placeholder="邮箱或电话（可选）"
          />
        </el-form-item>

        <!-- 截图上传 -->
        <el-form-item label="相关截图">
          <el-upload
            ref="uploadRef"
            :file-list="feedbackForm.screenshots"
            :before-upload="beforeUpload"
            :on-change="handleFileChange"
            :on-remove="handleFileRemove"
            :auto-upload="false"
            accept="image/*"
            multiple
            drag
          >
            <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
            <div class="el-upload__text">
              将截图拖到此处，或<em>点击上传</em>
            </div>
            <template #tip>
              <div class="el-upload__tip">
                支持 jpg/png 格式，单个文件不超过 5MB
              </div>
            </template>
          </el-upload>
        </el-form-item>

        <!-- 系统信息 -->
        <el-form-item>
          <el-checkbox v-model="includeSystemInfo">
            包含系统信息（有助于问题诊断）
          </el-checkbox>
        </el-form-item>

        <!-- 系统信息详情 -->
        <el-collapse v-if="includeSystemInfo" class="system-info">
          <el-collapse-item title="系统信息" name="system">
            <div class="system-details">
              <div class="info-item">
                <strong>浏览器:</strong> {{ systemInfo.browser }}
              </div>
              <div class="info-item">
                <strong>操作系统:</strong> {{ systemInfo.os }}
              </div>
              <div class="info-item">
                <strong>屏幕分辨率:</strong> {{ systemInfo.screen }}
              </div>
              <div class="info-item">
                <strong>时间:</strong> {{ systemInfo.timestamp }}
              </div>
              <div class="info-item">
                <strong>URL:</strong> {{ systemInfo.url }}
              </div>
            </div>
          </el-collapse-item>
        </el-collapse>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="closeFeedback">取消</el-button>
          <el-button
            type="primary"
            @click="submitFeedback"
            :loading="submitting"
          >
            {{ submitting ? '提交中...' : '提交反馈' }}
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 快速反馈浮动面板 -->
    <div
      v-if="showQuickFeedback"
      class="quick-feedback-panel"
    >
      <div class="quick-feedback-header">
        <span>快速反馈</span>
        <el-button
          text
          size="small"
          @click="showQuickFeedback = false"
          :icon="Close"
        />
      </div>
      <div class="quick-feedback-content">
        <div class="quick-options">
          <el-button
            v-for="option in quickOptions"
            :key="option.value"
            size="small"
            @click="quickFeedback(option.value)"
            :icon="option.icon"
          >
            {{ option.label }}
          </el-button>
        </div>
      </div>
    </div>

    <!-- 反馈成功提示 -->
    <el-dialog
      v-model="showSuccessDialog"
      title="反馈提交成功"
      width="400px"
      :show-close="false"
    >
      <div class="success-content">
        <el-icon size="64" color="#67c23a">
          <CircleCheckFilled />
        </el-icon>
        <p>感谢您的反馈！我们会认真处理您的建议。</p>
        <p v-if="feedbackId">反馈编号：{{ feedbackId }}</p>
      </div>
      <template #footer>
        <el-button type="primary" @click="showSuccessDialog = false">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules, UploadFile } from 'element-plus'
import {
  ChatDotRound,
  UploadFilled,
  Close,
  CircleCheckFilled,
  Warning,
  Promotion,
  Star,
  QuestionFilled
} from '@element-plus/icons-vue'

interface Props {
  // 是否显示快速反馈
  showQuickFeedback?: boolean
  // 自动收集系统信息
  autoCollectSystemInfo?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  showQuickFeedback: false,
  autoCollectSystemInfo: true
})

const route = useRoute()

// 表单引用
const feedbackFormRef = ref<FormInstance>()
const uploadRef = ref()

// 显示状态
const showFeedbackForm = ref(false)
const showSuccessDialog = ref(false)
const showQuickFeedback = ref(props.showQuickFeedback)
const submitting = ref(false)
const includeSystemInfo = ref(props.autoCollectSystemInfo)

// 反馈ID
const feedbackId = ref('')

// 反馈表单数据
const feedbackForm = reactive({
  type: '',
  page: '',
  content: '',
  severity: 'medium',
  rating: 0,
  contact: '',
  screenshots: [] as UploadFile[]
})

// 反馈类型
const feedbackTypes = [
  { value: 'bug', label: '问题反馈', icon: Warning },
  { value: 'feature', label: '功能建议', icon: Promotion },
  { value: 'general', label: '一般反馈', icon: Star },
  { value: 'question', label: '使用咨询', icon: QuestionFilled }
]

// 快速反馈选项
const quickOptions = [
  { value: 'like', label: '很好用', icon: Star },
  { value: 'slow', label: '加载慢', icon: Warning },
  { value: 'confusing', label: '不好理解', icon: QuestionFilled },
  { value: 'suggestion', label: '有建议', icon: Promotion }
]

// 满意度文本
const ratingTexts = ['很不满意', '不满意', '一般', '满意', '很满意']

// 表单验证规则
const feedbackRules: FormRules = {
  type: [
    { required: true, message: '请选择反馈类型', trigger: 'change' }
  ],
  content: [
    { required: true, message: '请输入反馈内容', trigger: 'blur' },
    { min: 10, message: '反馈内容至少10个字符', trigger: 'blur' }
  ]
}

// 系统信息
const systemInfo = computed(() => {
  return {
    browser: navigator.userAgent,
    os: navigator.platform,
    screen: `${screen.width}x${screen.height}`,
    timestamp: new Date().toLocaleString(),
    url: window.location.href
  }
})

// 打开反馈表单
const openFeedback = () => {
  showFeedbackForm.value = true
  feedbackForm.page = route.path
}

// 关闭反馈表单
const closeFeedback = () => {
  ElMessageBox.confirm(
    '确定要关闭反馈表单吗？已填写的内容将丢失。',
    '确认关闭',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    showFeedbackForm.value = false
    resetForm()
  }).catch(() => {
    // 用户取消
  })
}

// 重置表单
const resetForm = () => {
  feedbackFormRef.value?.resetFields()
  feedbackForm.screenshots = []
  feedbackForm.rating = 0
}

// 文件上传前检查
const beforeUpload = (file: File) => {
  const isImage = file.type.startsWith('image/')
  const isLt5M = file.size / 1024 / 1024 < 5

  if (!isImage) {
    ElMessage.error('只能上传图片文件!')
    return false
  }
  if (!isLt5M) {
    ElMessage.error('图片大小不能超过 5MB!')
    return false
  }
  return false // 阻止自动上传
}

// 文件变化处理
const handleFileChange = (file: UploadFile) => {
  if (file.status === 'ready') {
    feedbackForm.screenshots.push(file)
  }
}

// 文件移除处理
const handleFileRemove = (file: UploadFile) => {
  const index = feedbackForm.screenshots.findIndex(f => f.uid === file.uid)
  if (index > -1) {
    feedbackForm.screenshots.splice(index, 1)
  }
}

// 提交反馈
const submitFeedback = async () => {
  if (!feedbackFormRef.value) return

  try {
    await feedbackFormRef.value.validate()
    
    submitting.value = true

    // 准备提交数据
    const submitData = {
      ...feedbackForm,
      systemInfo: includeSystemInfo.value ? systemInfo.value : null,
      timestamp: new Date().toISOString()
    }

    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 2000))

    // 生成反馈ID
    feedbackId.value = `FB${Date.now().toString().slice(-6)}`

    showFeedbackForm.value = false
    showSuccessDialog.value = true
    resetForm()

    ElMessage.success('反馈提交成功！')
  } catch (error) {
    ElMessage.error('反馈提交失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

// 快速反馈
const quickFeedback = async (type: string) => {
  try {
    const quickFeedbackData = {
      type: 'quick',
      quickType: type,
      page: route.path,
      timestamp: new Date().toISOString(),
      systemInfo: systemInfo.value
    }

    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1000))

    showQuickFeedback.value = false
    ElMessage.success('感谢您的快速反馈！')
  } catch (error) {
    ElMessage.error('反馈提交失败')
  }
}

onMounted(() => {
  // 可以在这里添加一些初始化逻辑
  // 比如检查是否需要显示反馈提示等
})
</script>

<style scoped>
.user-feedback {
  position: relative;
}

/* 反馈触发按钮 */
.feedback-trigger {
  position: fixed;
  bottom: 80px;
  right: 20px;
  z-index: 9999;
  width: 56px;
  height: 56px;
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3);
}

.feedback-trigger:hover {
  transform: scale(1.1);
  transition: transform 0.2s ease;
}

/* 系统信息 */
.system-info {
  margin-top: 16px;
}

.system-details {
  font-size: 12px;
  color: #606266;
}

.info-item {
  margin-bottom: 8px;
  word-break: break-all;
}

.info-item strong {
  color: #303133;
  margin-right: 8px;
}

/* 快速反馈面板 */
.quick-feedback-panel {
  position: fixed;
  bottom: 150px;
  right: 20px;
  width: 200px;
  background: white;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  z-index: 9998;
}

.quick-feedback-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #ebeef5;
  background: #f5f7fa;
  border-radius: 8px 8px 0 0;
  font-size: 14px;
  font-weight: 500;
}

.quick-feedback-content {
  padding: 16px;
}

.quick-options {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.quick-options .el-button {
  justify-content: flex-start;
  width: 100%;
}

/* 成功对话框 */
.success-content {
  text-align: center;
  padding: 20px;
}

.success-content p {
  margin: 16px 0 8px 0;
  color: #606266;
}

/* 对话框样式 */
.dialog-footer {
  text-align: right;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .feedback-trigger {
    bottom: 60px;
    right: 16px;
    width: 48px;
    height: 48px;
  }

  .quick-feedback-panel {
    bottom: 120px;
    right: 16px;
    width: 180px;
  }

  :deep(.el-dialog) {
    width: 90% !important;
    margin: 5vh auto !important;
  }
}

/* 无障碍优化 */
.feedback-trigger:focus {
  outline: 2px solid #409eff;
  outline-offset: 2px;
}

/* 暗色模式支持 */
@media (prefers-color-scheme: dark) {
  .quick-feedback-panel {
    background: #1d1e1f;
    border-color: #4c4d4f;
  }

  .quick-feedback-header {
    background: #2d2e2f;
    border-color: #4c4d4f;
    color: #e5eaf3;
  }

  .system-details {
    color: #a3a6ad;
  }

  .info-item strong {
    color: #e5eaf3;
  }
}

/* 动画效果 */
.feedback-trigger {
  transition: all 0.3s ease;
}

.quick-feedback-panel {
  animation: slideInRight 0.3s ease;
}

@keyframes slideInRight {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}
</style>