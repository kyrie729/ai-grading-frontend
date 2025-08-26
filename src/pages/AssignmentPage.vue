<template>
  <div class="assignment-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <h2>布置作业</h2>
      <p class="header-subtitle">创建并发布新的作业任务</p>
    </div>

    <!-- 主要内容区域 -->
    <el-card class="assignment-card custom-card" shadow="never">
      <template #header>
        <div class="card-header">
          <span>作业信息</span>
        </div>
      </template>
      
      <el-form 
        ref="assignmentFormRef" 
        :model="assignmentForm" 
        :rules="assignmentRules" 
        label-width="120px" 
        class="assignment-form"
      >
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="作业标题" prop="title">
              <el-input 
                v-model="assignmentForm.title" 
                placeholder="请输入作业标题"
                clearable
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="作业类型" prop="type">
              <el-select 
                v-model="assignmentForm.type" 
                placeholder="请选择作业类型" 
                style="width: 100%"
              >
                <el-option label="家庭作业" :value="AssignmentType.HOMEWORK" />
                <el-option label="课堂练习" :value="AssignmentType.EXERCISE" />
                <el-option label="测试" :value="AssignmentType.TEST" />
                <el-option label="考试" :value="AssignmentType.EXAM" />
              </el-select>
            </el-form-item>
          </el-col>
          
          <el-col :span="12">
            <el-form-item label="所属班级" prop="classId">
              <el-select 
                v-model="assignmentForm.classId" 
                placeholder="请选择班级" 
                style="width: 100%"
              >
                <el-option label="一年级一班" value="class-1-1" />
                <el-option label="一年级二班" value="class-1-2" />
                <el-option label="二年级一班" value="class-2-1" />
                <el-option label="二年级二班" value="class-2-2" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="截止时间" prop="deadline">
              <el-date-picker
                v-model="assignmentForm.deadline"
                type="datetime"
                placeholder="请选择截止时间"
                style="width: 100%"
                value-format="YYYY-MM-DD HH:mm:ss"
              />
            </el-form-item>
          </el-col>
          
          <el-col :span="12">
            <el-form-item label="满分" prop="maxScore">
              <el-input-number
                v-model="assignmentForm.maxScore"
                :min="1"
                :max="100"
                controls-position="right"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="作业描述" prop="description">
              <el-input
                v-model="assignmentForm.description"
                type="textarea"
                :rows="4"
                placeholder="请输入作业描述和要求"
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="附件" prop="attachments">
              <el-upload
                class="upload-demo"
                action="/api/upload"
                :multiple="true"
                :limit="5"
                :on-exceed="handleExceed"
                :on-success="handleUploadSuccess"
                :on-remove="handleRemove"
              >
                <el-button type="primary">点击上传附件</el-button>
                <template #tip>
                  <div class="el-upload__tip">
                    最多可上传5个附件，支持图片、文档等格式
                  </div>
                </template>
              </el-upload>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="24">
            <div class="form-actions">
              <el-button type="primary" @click="submitAssignment" :loading="isSubmitting">
                {{ isSubmitting ? (editingAssignmentId ? '更新中...' : '发布中...') : (editingAssignmentId ? '更新作业' : '发布作业') }}
              </el-button>
              <el-button @click="resetForm">重置</el-button>
            </div>
          </el-col>
        </el-row>
      </el-form>
    </el-card>
    
    <!-- 已发布的作业列表 -->
    <el-card class="published-card custom-card" shadow="never">
      <template #header>
        <div class="card-header">
          <span>已发布的作业</span>
        </div>
      </template>
      
      <el-table :data="publishedAssignments" style="width: 100%">
        <el-table-column prop="title" label="作业标题" />
        <el-table-column prop="type" label="类型">
          <template #default="scope">
            <el-tag :type="getAssignmentTypeTag(scope.row.type)">
              {{ getAssignmentTypeName(scope.row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="classId" label="班级" />
        <el-table-column prop="deadline" label="截止时间" />
        <el-table-column prop="status" label="状态">
          <template #default="scope">
            <el-tag :type="getAssignmentStatusTag(scope.row.status)">
              {{ getAssignmentStatusName(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作">
          <template #default="scope">
            <el-button size="small" type="primary" link @click="editAssignment(scope.row)">编辑</el-button>
            <el-button size="small" type="danger" link @click="deleteAssignment(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox, UploadProps, UploadUserFile } from 'element-plus'
import { DocumentAdd } from '@element-plus/icons-vue'
import { useResponsive } from '@/composables/useResponsive'
import type { Assignment } from '@/types'
import { AssignmentType, AssignmentStatus } from '@/types'

const { isMobile } = useResponsive()

// 表单引用
const assignmentFormRef = ref()

// 表单数据
const assignmentForm = reactive({
  title: '',
  type: AssignmentType.HOMEWORK,
  classId: '',
  deadline: '',
  maxScore: 100,
  description: '',
  attachments: [] as UploadUserFile[]
})

// 编辑状态
const editingAssignmentId = ref<string | null>(null)

// 表单验证规则
const assignmentRules = {
  title: [
    { required: true, message: '请输入作业标题', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择作业类型', trigger: 'change' }
  ],
  classId: [
    { required: true, message: '请选择班级', trigger: 'change' }
  ],
  deadline: [
    { required: true, message: '请选择截止时间', trigger: 'change' }
  ],
  maxScore: [
    { required: true, message: '请输入满分', trigger: 'blur' }
  ]
}

// 提交状态
const isSubmitting = ref(false)

// 已发布的作业列表
const publishedAssignments = ref<Assignment[]>([
  {
    id: '1',
    title: '数学第一章练习',
    type: AssignmentType.HOMEWORK,
    classId: 'class-1-1',
    deadline: '2023-06-15 23:59:59',
    maxScore: 100,
    description: '完成数学第一章课后习题',
    status: AssignmentStatus.PUBLISHED,
    files: [],
    createdAt: new Date(),
    teacherId: 'teacher-1'
  },
  {
    id: '2',
    title: '英语单词默写',
    type: AssignmentType.EXERCISE,
    classId: 'class-1-2',
    deadline: '2023-06-10 23:59:59',
    maxScore: 50,
    description: '默写Unit 1-3的单词',
    status: AssignmentStatus.PUBLISHED,
    files: [],
    createdAt: new Date(),
    teacherId: 'teacher-1'
  }
])

// 处理文件超出限制
const handleExceed: UploadProps['onExceed'] = (files) => {
  ElMessage.warning(`当前限制选择 5 个文件，本次选择了 ${files.length} 个文件，共选择了 ${files.length + assignmentForm.attachments.length} 个文件`)
}

// 处理上传成功
const handleUploadSuccess: UploadProps['onSuccess'] = (response, uploadFile) => {
  assignmentForm.attachments.push(uploadFile)
  ElMessage.success('文件上传成功')
}

// 处理文件移除
const handleRemove: UploadProps['onRemove'] = (uploadFile, uploadFiles) => {
  assignmentForm.attachments = uploadFiles as UploadUserFile[]
}

// 获取作业类型标签
const getAssignmentTypeTag = (type: AssignmentType) => {
  const typeMap: Record<AssignmentType, string> = {
    [AssignmentType.HOMEWORK]: 'primary',
    [AssignmentType.EXERCISE]: 'success',
    [AssignmentType.TEST]: 'warning',
    [AssignmentType.EXAM]: 'danger',
    [AssignmentType.ESSAY]: 'info'
  }
  return typeMap[type] || 'info'
}

// 获取作业类型名称
const getAssignmentTypeName = (type: AssignmentType) => {
  const typeMap: Record<AssignmentType, string> = {
    [AssignmentType.HOMEWORK]: '家庭作业',
    [AssignmentType.EXERCISE]: '课堂练习',
    [AssignmentType.TEST]: '测试',
    [AssignmentType.EXAM]: '考试',
    [AssignmentType.ESSAY]: '作文'
  }
  return typeMap[type] || '未知'
}

// 获取作业状态标签
const getAssignmentStatusTag = (status: AssignmentStatus) => {
  const statusMap: Record<AssignmentStatus, string> = {
    [AssignmentStatus.DRAFT]: 'info',
    [AssignmentStatus.PUBLISHED]: 'success',
    [AssignmentStatus.CLOSED]: 'warning',
    [AssignmentStatus.UPLOADING]: 'info',
    [AssignmentStatus.UPLOADED]: 'info',
    [AssignmentStatus.GRADING]: 'info',
    [AssignmentStatus.COMPLETED]: 'success'
  }
  return statusMap[status] || 'info'
}

// 获取作业状态名称
const getAssignmentStatusName = (status: AssignmentStatus) => {
  const statusMap: Record<AssignmentStatus, string> = {
    [AssignmentStatus.DRAFT]: '草稿',
    [AssignmentStatus.PUBLISHED]: '已发布',
    [AssignmentStatus.CLOSED]: '已关闭',
    [AssignmentStatus.UPLOADING]: '上传中',
    [AssignmentStatus.UPLOADED]: '已上传',
    [AssignmentStatus.GRADING]: '批改中',
    [AssignmentStatus.COMPLETED]: '已完成'
  }
  return statusMap[status] || '未知'
}

// 提交作业
const submitAssignment = async () => {
  if (!assignmentFormRef.value) return
  
  await assignmentFormRef.value.validate((valid: boolean) => {
    if (valid) {
      isSubmitting.value = true
      // 模拟提交作业
      setTimeout(() => {
        if (editingAssignmentId.value) {
          // 更新现有作业
          const index = publishedAssignments.value.findIndex(item => item.id === editingAssignmentId.value)
          if (index !== -1) {
            publishedAssignments.value[index] = {
              ...publishedAssignments.value[index],
              title: assignmentForm.title,
              type: assignmentForm.type,
              classId: assignmentForm.classId,
              deadline: assignmentForm.deadline,
              maxScore: assignmentForm.maxScore,
              description: assignmentForm.description,
              updatedAt: new Date()
            }
            ElMessage.success('作业更新成功')
          }
          editingAssignmentId.value = null
        } else {
          // 创建新的作业对象
          const newAssignment: Assignment = {
            id: Date.now().toString(),
            title: assignmentForm.title,
            type: assignmentForm.type,
            classId: assignmentForm.classId,
            deadline: assignmentForm.deadline,
            maxScore: assignmentForm.maxScore,
            description: assignmentForm.description,
            status: AssignmentStatus.PUBLISHED,
            files: [],
            createdAt: new Date(),
            teacherId: 'teacher-1' // 在实际应用中，这应该从用户信息中获取
          }
          
          // 将新作业添加到已发布作业列表的开头
          publishedAssignments.value.unshift(newAssignment)
          
          ElMessage.success('作业发布成功')
        }
        
        // 重置表单
        resetForm()
        isSubmitting.value = false
      }, 1000)
    } else {
      // 添加调试信息
      console.log('表单验证失败:', assignmentForm)
      ElMessage.error('请完善表单信息')
    }
  })
}

// 重置表单
const resetForm = () => {
  if (assignmentFormRef.value) {
    assignmentFormRef.value.resetFields()
    assignmentForm.attachments = []
  }
  editingAssignmentId.value = null
}

// 编辑作业
const editAssignment = (assignment: Assignment) => {
  // 填充表单数据
  assignmentForm.title = assignment.title || ''
  assignmentForm.type = assignment.type || AssignmentType.HOMEWORK
  assignmentForm.classId = assignment.classId || ''
  assignmentForm.deadline = assignment.deadline || ''
  assignmentForm.maxScore = assignment.maxScore || 100
  assignmentForm.description = assignment.description || ''
  assignmentForm.attachments = [] // 附件需要单独处理
  
  // 设置编辑状态
  editingAssignmentId.value = assignment.id
  
  // 切换到上传标签页
  activeTab.value = 'upload'
  
  ElMessage.info('已加载作业信息，可进行编辑')
}

// 删除作业
const deleteAssignment = (assignment: Assignment) => {
  ElMessageBox.confirm(
    `确定要删除作业 "${assignment.title}" 吗？此操作不可撤销。`,
    '删除确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    // 从已发布作业列表中移除
    const index = publishedAssignments.value.findIndex(item => item.id === assignment.id)
    if (index !== -1) {
      publishedAssignments.value.splice(index, 1)
      ElMessage.success('作业删除成功')
    }
  }).catch(() => {
    ElMessage.info('已取消删除')
  })
}
</script>

<style scoped>
.assignment-page {
  padding: 24px;
  max-width: 1200px;
  margin: 0 auto;
  background-color: #f5f7fa;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto,
    'Helvetica Neue', Arial, sans-serif;
}

.page-header {
  margin-bottom: 24px;
}

.page-header h2 {
  margin: 0 0 8px 0;
  font-size: 24px;
  font-weight: 500;
  color: #303133;
}

.header-subtitle {
  margin: 0;
  font-size: 14px;
  color: #909399;
}

.custom-card {
  margin-bottom: 24px;
  border: 1px solid #e4e7ed;
  border-radius: 12px;
  background-color: white;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #e4e7ed;
  font-size: 18px;
  font-weight: 500;
  color: #303133;
  border-top-left-radius: 12px;
  border-top-right-radius: 12px;
}

.assignment-form {
  padding: 20px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 16px;
  margin-top: 24px;
}

.upload-demo :deep(.el-upload-list__item) {
  transition: none;
}

.upload-demo :deep(.el-upload__tip) {
  margin-top: 8px;
  color: #909399;
  font-size: 12px;
}

@media (max-width: 768px) {
  .assignment-page {
    padding: 16px;
  }
  
  .page-header h2 {
    font-size: 20px;
  }
  
  .card-header {
    padding: 16px;
    font-size: 16px;
  }
  
  .assignment-form {
    padding: 16px;
  }
  
  .form-actions {
    flex-direction: column;
  }
  
  .form-actions .el-button {
    width: 100%;
  }
}
</style>