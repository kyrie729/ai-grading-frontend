<template>
  <div class="upload-and-scan-page">


    <!-- 创建作业按钮 -->
    <div v-if="!showAssignmentForm && !currentAssignment" class="create-assignment-section">
      <el-card class="custom-card" shadow="never">
        <div class="create-assignment-header">
          <h1>基于智能体的智慧学习系统</h1>
          <p class="assignment-description">开始新的批改任务，上传学生作业或试卷进行AI智能批改</p>
        </div>
        <div class="create-assignment-content">
          <div class="feature-cards">
            <div class="feature-card">
              <el-icon class="feature-icon"><Document /></el-icon>
              <h3>批量上传</h3>
              <p>支持多种格式文件批量上传，提高工作效率</p>
            </div>
            <div class="feature-card">
              <el-icon class="feature-icon"><Camera /></el-icon>
              <h3>扫描识别</h3>
              <p>连接扫描仪直接扫描纸质作业，自动识别内容</p>
            </div>
            <div class="feature-card">
              <el-icon class="feature-icon"><MagicStick /></el-icon>
              <h3>AI批改</h3>
              <p>智能AI批改，快速准确，减轻教师负担</p>
            </div>
          </div>
          <el-button
            @click="showAssignmentForm = true"
            class="ai-button large"
            size="large"
          >
            创建作业
          </el-button>
          <p class="hint-text">点击上方按钮开始创建新的作业批改任务</p>
        </div>
      </el-card>
    </div>

    <el-tabs v-if="showAssignmentForm || currentAssignment" v-model="activeTab" class="main-tabs">
      <!-- 上传标签页 -->
      <el-tab-pane label="批量上传" name="upload">
        <!-- 创建作业表单 -->
        <div v-if="!currentAssignment || showUploadMethodSelection">
          <el-card class="assignment-config custom-card" shadow="never">
            <template #header>
              <div class="card-header">
                <span>作业和试卷信息</span>
              </div>
            </template>

            <el-form
              ref="assignmentFormRef"
              :model="assignmentForm"
              :rules="assignmentRules"
              label-width="100px"
            >
            <el-row :gutter="getResponsiveGutter({ xs: 12, sm: 16, md: 20 })">
              <el-col :span="getResponsiveSpan({ xs: 24, sm: 12, md: 12 })">
                <el-form-item label="标题" prop="title">
                  <el-input
                    v-model="assignmentForm.title"
                    placeholder="请输入作业或试卷标题"
                    maxlength="50"
                    show-word-limit
                    :size="isMobile ? 'small' : 'default'"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="getResponsiveSpan({ xs: 24, sm: 12, md: 12 })">
                <el-form-item label="类型" prop="type">
                  <el-select
                    v-model="assignmentForm.type"
                    placeholder="请选择作业或试卷类型"
                    style="width: 100%"
                    :size="isMobile ? 'small' : 'default'"
                  >
                    <el-option
                      v-for="option in assignmentTypeOptions"
                      :key="option.value"
                      :label="option.label"
                      :value="option.value"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="getResponsiveGutter({ xs: 12, sm: 16, md: 20 })">
              <el-col :span="getResponsiveSpan({ xs: 24, sm: 12, md: 12 })">
                <el-form-item label="科目" prop="subject">
                  <el-select
                    v-model="assignmentForm.subject"
                    placeholder="请选择科目"
                    style="width: 100%"
                    :size="isMobile ? 'small' : 'default'"
                  >
                    <el-option
                      v-for="option in subjectOptions"
                      :key="option.value"
                      :label="option.label"
                      :value="option.value"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="getResponsiveGutter({ xs: 12, sm: 16, md: 20 })">
              <el-col :span="getResponsiveSpan({ xs: 24, sm: 12, md: 12 })">
                <el-form-item label="满分分值" prop="maxScore">
                  <el-input-number
                    v-model="assignmentForm.maxScore"
                    :min="1"
                    :max="1000"
                    placeholder="请输入满分分值"
                    style="width: 100%"
                    :size="isMobile ? 'small' : 'default'"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="getResponsiveSpan({ xs: 24, sm: 12, md: 12 })">
                <el-form-item label="班级" prop="classId">
                  <el-select
                    v-model="assignmentForm.classId"
                    placeholder="请选择班级"
                    style="width: 100%"
                    :size="isMobile ? 'small' : 'default'"
                  >
                    <el-option
                      v-for="option in classOptions"
                      :key="option.value"
                      :label="option.label"
                      :value="option.value"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>

            <el-form-item label="描述">
              <el-input
                v-model="assignmentForm.description"
                type="textarea"
                :rows="isMobile ? 2 : 3"
                placeholder="请输入描述（可选）"
                maxlength="200"
                show-word-limit
                :size="isMobile ? 'small' : 'default'"
              />
            </el-form-item>

            <el-form-item v-if="!currentAssignment">
              <el-button
                @click="createAssignment"
                :loading="uploadStore.isLoading"
                :size="isMobile ? 'small' : 'default'"
                :style="{ width: isMobile ? '100%' : 'auto' }"
                class="ai-button"
              >
                创建作业和试卷
              </el-button>
              <el-button
                @click="showAssignmentForm = false"
                :size="isMobile ? 'small' : 'default'"
                :style="{ width: isMobile ? '100%' : 'auto', marginLeft: '10px' }"
                class="ai-button secondary"
              >
                返回
              </el-button>
            </el-form-item>

            <!-- 上传方式选择 -->
            <el-form-item v-if="currentAssignment" label="上传方式">
              <div class="upload-method-selection">
                <el-button
                  @click="selectUploadMethod('manual')"
                  :type="uploadMethod === 'manual' ? 'primary' : 'default'"
                  class="upload-method-button"
                >
                  <el-icon><Upload /></el-icon>
                  <div class="method-text">
                    <div class="method-title">手动上传</div>

                  </div>
                </el-button>

                <el-button
                  @click="selectUploadMethod('scanner')"
                  :type="uploadMethod === 'scanner' ? 'primary' : 'default'"
                  class="upload-method-button"
                  style="margin-left: 16px;"
                >
                  <el-icon><Camera /></el-icon>
                  <div class="method-text">
                    <div class="method-title">扫描仪上传</div>

                  </div>
                </el-button>
              </div>
            </el-form-item>
          </el-form>
        </el-card>
      </div>

        <!-- 上传方式选择 -->
        <el-card v-if="showUploadMethodSelection" class="upload-method-card custom-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span>选择上传方式</span>
              <el-tag type="info" size="small">作业: {{ currentAssignment.title }}</el-tag>
            </div>
          </template>
          <div class="upload-method-selection">
            <el-button
              @click="selectUploadMethod('manual')"
              type="primary"
              class="upload-method-button large"
            >
              <el-icon><Upload /></el-icon>
              <div class="method-text">
                <div class="method-title">手动上传</div>

              </div>
            </el-button>

            <el-button
              @click="selectUploadMethod('scanner')"
              type="success"
              class="upload-method-button large"
              style="margin-left: 16px;"
            >
              <el-icon><Camera /></el-icon>
              <div class="method-text">
                <div class="method-title">扫描仪上传</div>

              </div>
            </el-button>
          </div>
        </el-card>

        <!-- 文件上传区域 -->
        <el-card v-if="currentAssignment && uploadMethod === 'manual'" class="upload-section custom-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span>手动上传</span>
              <div class="upload-header-actions">
                <div class="upload-stats">
                  <el-tag v-if="selectedFiles.length > 0" type="info">
                    已选择 {{ selectedFiles.length }} 个文件
                  </el-tag>
                  <el-tag v-if="uploadStore.completedUploads > 0" type="success">
                    已上传 {{ uploadStore.completedUploads }} 个文件
                  </el-tag>
                  <el-tag v-if="uploadStore.failedUploads.length > 0" type="danger">
                    失败 {{ uploadStore.failedUploads.length }} 个文件
                  </el-tag>
                </div>
                <el-button @click="reselectUploadMethod" class="ai-button small secondary">
                  重新选择上传方式
                </el-button>
              </div>
            </div>
          </template>

          <!-- 文件上传组件 -->
          <FileUploader
            ref="fileUploaderRef"
            v-model="selectedFiles"
            :multiple="true"
            :accept="acceptedFileTypes"
            :max-files="100"
            :max-size="maxFileSize"
            :disabled="uploadStore.isUploading"
            @change="handleFilesChange"
            @remove="handleFileRemove"
            @preview="handleFilePreview"
          />

          <!-- 上传进度 -->
          <div v-if="uploadStore.hasActiveUploads || Object.keys(uploadStore.uploadProgress).length > 0" class="upload-progress-section">
            <div class="progress-header">
              <h4>上传进度</h4>
              <div class="progress-actions">
                <el-button
                  v-if="uploadStore.hasActiveUploads"
                  size="small"
                  @click="cancelUpload"
                  class="ai-button small secondary"
                >
                  取消上传
                </el-button>
                <el-button
                  v-if="!uploadStore.hasActiveUploads"
                  size="small"
                  @click="clearProgress"
                  class="ai-button small secondary"
                >
                  清除记录
                </el-button>
              </div>
            </div>

            <!-- 总体进度 -->
            <ProgressBar
              :percentage="uploadStore.totalProgress"
              :status="getOverallProgressStatus()"
              title="总体进度"
              :show-detail="true"
              :current="uploadStore.completedUploads"
              :total="Object.keys(uploadStore.uploadProgress).length"
              class="overall-progress"
            />

            <!-- 单个文件进度 -->
            <div class="file-progress-list">
              <div
                v-for="progress in Object.values(uploadStore.uploadProgress)"
                :key="progress.fileId"
                class="file-progress-item"
              >
                <ProgressBar
                  :percentage="progress.progress"
                  :status="progress.status === 'completed' ? 'success' :
                          progress.status === 'failed' ? 'error' :
                          progress.status === 'uploading' ? 'active' : 'pending'"
                  :title="progress.fileName"
                  :error-message="progress.errorMessage"
                  size="small"
                  :show-footer="progress.status === 'failed'"
                  :retryable="progress.status === 'failed'"
                  @retry="retryUpload(progress.fileId)"
                />
              </div>
            </div>
          </div>

          <!-- 上传操作 -->
          <div v-if="selectedFiles.length > 0 && !uploadStore.hasActiveUploads" class="upload-actions">
            <el-button
              size="large"
              @click="startUpload"
              :loading="uploadStore.isUploading"
              :disabled="selectedFiles.length === 0"
              class="ai-button large"
            >
              开始上传 ({{ selectedFiles.length }} 个文件)
            </el-button>
            <el-button
              size="large"
              @click="clearSelectedFiles"
              class="ai-button large secondary"
            >
              清空选择
            </el-button>
          </div>
        </el-card>

        <!-- 作业列表 -->
        <el-card class="assignment-list custom-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span>历史上传</span>
              <el-button @click="refreshAssignments" class="ai-button small secondary">
                刷新
              </el-button>
            </div>
          </template>

          <el-table
            :data="uploadStore.assignments"
            style="width: 100%"
            empty-text="暂无数据"
            v-bind="getResponsiveTableConfig()"
            class="custom-table"
          >
            <el-table-column prop="title" label="标题" :min-width="isMobile ? 120 : 150" />
            <el-table-column v-if="!isMobile" prop="type" label="类型" width="100">
              <template #default="{ row }">
                <el-tag :type="getAssignmentTypeTag(row.type)" size="small">
                  {{ getAssignmentTypeLabel(row.type) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" :width="isMobile ? 80 : 100">
              <template #default="{ row }">
                <el-tag :type="getAssignmentStatusTag(row.status)" size="small">
                  {{ getAssignmentStatusLabel(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column v-if="!isMobile" prop="files" label="文件数量" width="100">
              <template #default="{ row }">
                {{ (row.files || []).length }}
              </template>
            </el-table-column>
            <el-table-column v-if="!isMobile" prop="maxScore" label="满分" width="80" />
            <el-table-column v-if="!isMobile" prop="createdAt" label="创建时间" width="180">
              <template #default="{ row }">
                {{ formatDate(row.createdAt) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" :width="isMobile ? 180 : 200" :fixed="isMobile ? false : 'right'">
              <template #default="{ row }">
                <div class="action-buttons-row">
                  <el-button
                    size="small"
                    @click="selectAssignment(row)"
                    class="ai-button small"
                  >
                    选择
                  </el-button>
                  <el-button
                    v-if="!isMobile"
                    size="small"
                    @click="viewAssignment(row)"
                    class="ai-button small secondary"
                  >
                    查看
                  </el-button>
                  <el-button
                    size="small"
                    @click="deleteAssignment(row)"
                    :disabled="row.status === 'grading'"
                    class="ai-button small"
                  >
                    删除
                  </el-button>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>

      <!-- 扫描标签页 -->
      <el-tab-pane label="扫描识别" name="scan">
        <!-- 主要内容区域 -->
        <el-card class="main-section custom-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span>扫描仪上传</span>
              <el-button @click="reselectUploadMethod" class="ai-button small secondary">
                重新选择上传方式
              </el-button>
            </div>
          </template>
          <div class="scene-selection-container">
            <el-select
              v-model="selectedScene"
              placeholder="请选择场景"
              size="small"
              class="scene-select"
              style="width: 220px; margin: 16px 0 0 auto; display: block;"
            >
              <el-option
                label="印刷题+手写答案"
                value="print-handwritten"
              />
              <el-option
                label="印刷题+单面手写答题卡"
                value="print-single-handwritten"
              />
              <el-option
                label="印刷题+双面手写答题卡"
                value="print-double-handwritten"
              />
            </el-select>
          </div>
          <el-tabs v-model="activeScanTab" class="scan-tabs">
            <!-- 扫描仪标签页 -->
            <el-tab-pane label="扫描仪" name="scanner">
              <div class="scanner-container">
                <div class="scanner-placeholder">
                  <el-icon class="placeholder-icon"><Camera /></el-icon>
                  <p>扫描仪连接区域</p>
                  <p class="hint">请连接扫描仪设备以开始扫描</p>

                  <!-- 扫描状态信息 -->
                  <div v-if="scanStatus === 'scanning'" class="scan-progress">
                    <el-progress
                      :percentage="scanProgress"
                      :show-text="true"
                      status="success"
                      style="width: 80%; margin: 20px 0;"
                    />
                    <p>正在扫描中... {{ scanProgress }}%</p>
                  </div>

                  <div class="scanner-actions">
                    <el-button
                      type="primary"
                      class="ai-button large"
                      @click="connectScanner"
                      :loading="scanStatus === 'connecting'"
                    >
                      {{ scannerConnected ? '断开连接' : '连接扫描仪' }}
                    </el-button>
                    <el-button
                      type="success"
                      class="ai-button large"
                      @click="startScan"
                      :loading="isScanning"
                      :disabled="!scannerConnected || isScanning"
                      style="margin-left: 16px;"
                    >
                      {{ isScanning ? '扫描中...' : '开始扫描' }}
                    </el-button>
                  </div>

                  <!-- 扫描统计信息 -->
                  <div v-if="scannerConnected" class="scanner-info">
                    <el-divider />
                    <h4>扫描仪状态</h4>
                    <div class="info-item">
                      <span>连接状态:</span>
                      <el-tag type="success">已连接</el-tag>
                    </div>
                    <div class="info-item">
                      <span>已扫描文档:</span>
                      <el-tag>{{ recognizedResults.length }} 份</el-tag>
                    </div>
                    <div class="info-item">
                      <span>当前状态:</span>
                      <el-tag :type="scanStatus === 'completed' ? 'success' : scanStatus === 'error' ? 'danger' : 'info'">
                        {{ scanStatus === 'idle' ? '空闲' : scanStatus === 'scanning' ? '扫描中' : scanStatus === 'completed' ? '扫描完成' : '错误' }}
                      </el-tag>
                    </div>
                  </div>
                </div>
              </div>
            </el-tab-pane>

            <!-- 识别结果标签页 -->
            <el-tab-pane label="识别结果" name="recognized">
              <div v-if="recognizedResults.length === 0" class="preview-placeholder">
                <el-icon class="placeholder-icon"><Document /></el-icon>
                <p>暂无识别结果</p>
                <p class="hint">请先上传文件并等待识别完成</p>
              </div>
              <div v-else class="result-content">
                <!-- 一键提交按钮 -->
                <div class="batch-submit-section">
                  <el-button
                    type="success"
                    size="medium"
                    @click="batchSubmitToExtracted"
                    class="ai-button"
                    :disabled="recognizedResults.length === 0"
                  >
                    一键提交
                  </el-button>

                </div>

                <div v-for="(result, index) in recognizedResults" :key="index" class="result-item">
                  <h4>识别结果 {{ index + 1 }}</h4>
                  <el-input
                    v-model="result.text"
                    type="textarea"
                    :rows="6"
                    class="editable-result"
                    placeholder="请输入识别结果内容"
                  />
                  <div class="result-actions">
                    <el-button
                      type="primary"
                      size="small"
                      @click="confirmEdit(index)"
                      class="confirm-button"
                    >
                      确定
                    </el-button>
                  </div>
                  <div class="result-meta">
                    <span>时间：{{ result.time }}</span>
                  </div>
                </div>
              </div>
            </el-tab-pane>

            <!-- 抽取结果标签页 -->
            <el-tab-pane label="抽取结果" name="extracted">
              <div v-if="extractedResults.length === 0" class="preview-placeholder">
                <el-icon class="placeholder-icon"><Document /></el-icon>
                <p>暂无抽取结果</p>
                <p class="hint">请先在"识别结果"中查看并编辑</p>
              </div>
              <div v-else class="result-content">
                <!-- 一键提交到AI批改按钮 -->
                <div class="batch-submit-section">
                  <el-button
                    type="success"
                    size="medium"
                    @click="batchSubmitToAiGrading"
                    class="ai-button"
                    :disabled="extractedResults.length === 0"
                  >
                    一键提交AI批改
                  </el-button>
                </div>

                <div v-for="(result, index) in extractedResults" :key="index" class="result-item">
                  <h4>抽取结果 {{ index + 1 }}</h4>
                  <pre class="result-text">{{ result.text }}</pre>
                  <div class="result-meta">
                    <span>时间：{{ result.time }}</span>
                  </div>
                  <div class="result-actions">
                    <el-button
                      type="primary"
                      size="small"
                      @click="sendToAiGrading(result)"
                      class="ai-button small"
                    >
                      发送到AI批改
                    </el-button>
                  </div>
                </div>
              </div>
            </el-tab-pane>
          </el-tabs>
        </el-card>

        <!-- 作业列表 -->
        <el-card class="assignment-list custom-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span>历史上传</span>
              <el-button @click="refreshAssignments" class="ai-button small secondary">
                刷新
              </el-button>
            </div>
          </template>

          <el-table
            :data="uploadStore.assignments"
            style="width: 100%"
            empty-text="暂无数据"
            v-bind="getResponsiveTableConfig()"
            class="custom-table"
          >
            <el-table-column prop="title" label="标题" :min-width="isMobile ? 120 : 150" />
            <el-table-column v-if="!isMobile" prop="type" label="类型" width="100">
              <template #default="{ row }">
                <el-tag :type="getAssignmentTypeTag(row.type)" size="small">
                  {{ getAssignmentTypeLabel(row.type) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" :width="isMobile ? 80 : 100">
              <template #default="{ row }">
                <el-tag :type="getAssignmentStatusTag(row.status)" size="small">
                  {{ getAssignmentStatusLabel(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column v-if="!isMobile" prop="files" label="文件数量" width="100">
              <template #default="{ row }">
                {{ (row.files || []).length }}
              </template>
            </el-table-column>
            <el-table-column v-if="!isMobile" prop="maxScore" label="满分" width="80" />
            <el-table-column v-if="!isMobile" prop="createdAt" label="创建时间" width="180">
              <template #default="{ row }">
                {{ formatDate(row.createdAt) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" :width="isMobile ? 180 : 200" :fixed="isMobile ? false : 'right'">
              <template #default="{ row }">
                <div class="action-buttons-row">
                  <el-button
                    size="small"
                    @click="selectAssignment(row)"
                    class="ai-button small"
                  >
                    选择
                  </el-button>
                  <el-button
                    v-if="!isMobile"
                    size="small"
                    @click="viewAssignment(row)"
                    class="ai-button small secondary"
                  >
                    查看
                  </el-button>
                  <el-button
                    size="small"
                    @click="deleteAssignment(row)"
                    :disabled="row.status === 'grading'"
                    class="ai-button small"
                  >
                    删除
                  </el-button>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>
    </el-tabs>

    <!-- 上传方式选择弹窗 -->
    <el-dialog
      v-model="showUploadMethodSelection"
      title="选择上传方式"
      width="500px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
    >
      <div class="upload-method-selection-dialog">
        <el-button
          @click="selectUploadMethod('manual')"
          type="primary"
          class="upload-method-button large"
          size="large"
        >
          <el-icon><Upload /></el-icon>
          <div class="method-text">
            <div class="method-title">手动上传</div>

          </div>
        </el-button>

        <el-button
          @click="selectUploadMethod('scanner')"
          type="success"
          class="upload-method-button large"
          size="large"
          style="margin-left: 16px;"
        >
          <el-icon><Camera /></el-icon>
          <div class="method-text">
            <div class="method-title">扫描仪上传</div>

          </div>
        </el-button>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="reselectAssignment">重新选择作业</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Document, Camera, Upload, MagicStick } from '@element-plus/icons-vue'
import { useUploadStore } from '@/stores/upload'
import { useGradingStore } from '@/stores/grading'
import { addScannedGradingResult } from '@/api/grading'
import { useResponsive } from '@/composables/useResponsive'
import FileUploader from '@/components/FileUploader.vue'
import ProgressBar from '@/components/ProgressBar.vue'
import type {
  Assignment,
  CreateAssignmentParams,
  FileInfo
} from '@/types'
import { AssignmentType, AssignmentStatus } from '@/types'
import { FILE_TYPES, FILE_SIZE } from '@/constants/file'
import { ROUTES } from '@/utils/constants'
import { formatDate, formatFileSize } from '@/utils'
import AiGradingLogo from '@/components/icons/AiGradingLogo.vue'

const router = useRouter()
const uploadStore = useUploadStore()
const gradingStore = useGradingStore()
const {
  isMobile,
  isTablet,
  getResponsiveSpan,
  getResponsiveGutter,
  getResponsiveTableConfig,
  getResponsiveDialogConfig,
  getResponsiveCardConfig
} = useResponsive()

// 当前激活的主标签页
const activeTab = ref('upload')

// 当前激活的扫描标签页
const activeScanTab = ref('upload')

// 场景选择
const selectedScene = ref('print-handwritten')

// 响应式数据
const assignmentFormRef = ref<FormInstance>()
const fileUploaderRef = ref()

// 上传页面相关数据
const selectedFiles = ref<FileInfo[]>([])

// 识别结果和抽取结果
const recognizedResults = ref<Array<{ text: string; time: string }>>([])
const extractedResults = ref<Array<{ text: string; time: string }>>([])

// 扫描仪相关数据
const scannerConnected = ref(false)
const isScanning = ref(false)
const scannerResults = ref<Array<{ id: string; name: string; url: string }>>([])
const scanProgress = ref(0)
const scanStatus = ref('idle') // idle, scanning, completed, error

// 流程控制数据
const uploadMethod = ref<'manual' | 'scanner' | null>(null)
const showUploadMethodSelection = ref(false)
const showAssignmentForm = ref(false)

// 作业表单
const assignmentForm = reactive<CreateAssignmentParams>({
  title: '',
  type: AssignmentType.HOMEWORK,
  description: '',
  maxScore: 100,
  classId: '',
  subject: ''
})

// 表单验证规则
const assignmentRules: FormRules = {
  title: [
    { required: true, message: '请输入作业标题', trigger: 'blur' },
    { min: 2, max: 50, message: '标题长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择作业类型', trigger: 'change' }
  ],
  subject: [
    { required: true, message: '请选择科目', trigger: 'change' }
  ],
  maxScore: [
    { required: true, message: '请输入满分分值', trigger: 'blur' },
    { type: 'number', min: 1, max: 1000, message: '分值范围 1-1000', trigger: 'blur' }
  ],
  classId: [
    { required: true, message: '请选择班级', trigger: 'change' }
  ]
}

// 计算属性
const currentAssignment = computed(() => uploadStore.currentAssignment)

const canStartGrading = computed(() => {
  return currentAssignment.value &&
         (currentAssignment.value.files || []).length > 0 &&
         currentAssignment.value.status === AssignmentStatus.UPLOADED
})

const acceptedFileTypes = computed(() => {
  return FILE_TYPES.ALL.join(',')
})

const maxFileSize = computed(() => {
  return FILE_SIZE.MAX_SIZE
})

// 选项数据
const assignmentTypeOptions = [
  { label: '日常作业', value: AssignmentType.HOMEWORK },
  { label: '单元测试', value: AssignmentType.TEST },
  { label: '期中期末', value: AssignmentType.EXAM },
  { label: '作文写作', value: AssignmentType.ESSAY },
  { label: '试卷', value: AssignmentType.PAPER }
]

const classOptions = [
  { label: '一年级1班', value: 'class-1-1' },
  { label: '一年级2班', value: 'class-1-2' },
  { label: '二年级1班', value: 'class-2-1' },
  { label: '二年级2班', value: 'class-2-2' }
]

const subjectOptions = [
  { label: '语文', value: 'chinese' },
  { label: '数学', value: 'math' },
  { label: '英语', value: 'english' },
  { label: '物理', value: 'physics' },
  { label: '化学', value: 'chemistry' },
  { label: '生物', value: 'biology' },
  { label: '历史', value: 'history' },
  { label: '地理', value: 'geography' },
  { label: '政治', value: 'politics' }
]

// 上传页面方法
async function createAssignment() {
  if (!assignmentFormRef.value) return

  try {
    const valid = await assignmentFormRef.value.validate()
    if (!valid) return

    const assignment = await uploadStore.createAssignment(assignmentForm)
    if (assignment) {
      ElMessage.success('作业创建成功')
      // 设置当前作业并显示上传方式选择界面
      uploadStore.setCurrentAssignment(assignment)
      // 保持作业表单显示，作为对话框的背景
      showAssignmentForm.value = true
      showUploadMethodSelection.value = true
    }
  } catch (error) {
    console.error('创建作业失败:', error)
  }
}

function selectUploadMethod(method: 'manual' | 'scanner') {
  uploadMethod.value = method
  if (method === 'scanner') {
    activeTab.value = 'scan'
    activeScanTab.value = 'scanner'
  } else {
    // 手动上传时切换到上传标签页
    activeTab.value = 'upload'
  }
  // 隐藏上传方式选择界面
  showUploadMethodSelection.value = false
}

function reselectUploadMethod() {
  // 重置上传方式
  uploadMethod.value = null
  // 显示上传方式选择弹窗
  showUploadMethodSelection.value = true
}

async function reselectAssignment() {
  // 如果有当前作业，先删除它
  if (currentAssignment.value) {
    try {
      // 直接删除当前作业，不需要确认
      await uploadStore.deleteAssignment(currentAssignment.value.id)
    } catch (error) {
      console.error('删除作业失败:', error)
    }
  }

  // 重置所有状态
  uploadStore.setCurrentAssignment(null)
  selectedFiles.value = []
  uploadStore.clearUploadProgress()
  uploadMethod.value = null
  showUploadMethodSelection.value = false
  // 清空表单
  assignmentForm.title = ''
  assignmentForm.type = AssignmentType.HOMEWORK
  assignmentForm.description = ''
  assignmentForm.maxScore = 100
  assignmentForm.classId = ''
  assignmentForm.subject = ''
  // 显示作业表单
  showAssignmentForm.value = true
  // 切换到上传标签页
  activeTab.value = 'upload'
}

function resetAssignment() {
  uploadStore.setCurrentAssignment(null)
  selectedFiles.value = []
  standardAnswerFiles.value = []
  uploadStore.clearUploadProgress()
  uploadMethod.value = null
  showUploadMethodSelection.value = false
  showAssignmentForm.value = false
}

function handleFilesChange(files: FileInfo[]) {
  selectedFiles.value = files
}

function handleFileRemove(file: FileInfo, index: number) {
  selectedFiles.value.splice(index, 1)
}

function handleFilePreview(file: FileInfo) {
  // 文件预览逻辑已在 FileUploader 组件中处理
}

async function startUpload() {
  if (!currentAssignment.value || selectedFiles.value.length === 0) return

  // 获取实际的 File 对象
  const files = fileUploaderRef.value?.getFiles()?.map((item: any) => item.file) || []

  const success = await uploadStore.uploadFiles(currentAssignment.value.id, files)
  if (success) {
    selectedFiles.value = []
    fileUploaderRef.value?.clearFiles()
    ElMessage.success('文件上传成功')
    // 更新作业状态为已上传
    await uploadStore.updateAssignmentStatus(currentAssignment.value.id, AssignmentStatus.UPLOADED)

    // 为每个上传的文件创建批改结果
    files.forEach((file, index) => {
      const gradingResult = {
        id: `gr-${Date.now()}-${index}`,
        assignmentId: currentAssignment.value!.id,
        studentId: `student-${Math.floor(Math.random() * 1000)}`,
        score: 0,
        maxScore: currentAssignment.value!.maxScore,
        feedback: '',
        annotations: [],
        gradedAt: new Date(),
        gradedBy: 'ai' as const,
        isModified: false,
        files: [file.name]
      }

      // 添加到批改结果中
      gradingStore.addGradingResult(gradingResult)
    })

    // 上传成功后自动跳转到AI批改页面
    router.push(`${ROUTES.GRADING}?id=${currentAssignment.value.id}`)
  }
}

function cancelUpload() {
  // 实际应用中应该调用 API 取消上传
  uploadStore.clearUploadProgress()
  ElMessage.info('上传已取消')
}

function clearProgress() {
  uploadStore.clearUploadProgress()
}

function clearSelectedFiles() {
  selectedFiles.value = []
  fileUploaderRef.value?.clearFiles()
}

function retryUpload(fileId: string) {
  // 实际应用中实现重试逻辑
  ElMessage.info('重试功能开发中')
}

function getOverallProgressStatus() {
  if (uploadStore.failedUploads.length > 0) return 'error'
  if (uploadStore.hasActiveUploads) return 'active'
  if (uploadStore.completedUploads > 0) return 'success'
  return 'pending'
}

// 作业管理
function selectAssignment(assignment: Assignment) {
  uploadStore.setCurrentAssignment(assignment)
  ElMessage.success(`已选择作业: ${assignment.title}`)
}

function viewAssignment(assignment: Assignment) {
  // 跳转到作业详情页面
  router.push(`/grading/${assignment.id}`)
}

async function deleteAssignment(assignment: Assignment) {
  try {
    await ElMessageBox.confirm(
      `确定要删除作业"${assignment.title}"吗？此操作不可恢复。`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const success = await uploadStore.deleteAssignment(assignment.id)
    if (success && currentAssignment.value?.id === assignment.id) {
      resetAssignment()
    }
  } catch (error) {
    // 用户取消删除
  }
}

function refreshAssignments() {
  // 实际应用中重新获取作业列表
  ElMessage.success('列表已刷新')
}

function startGrading() {
  if (currentAssignment.value) {
    router.push(`/grading/${currentAssignment.value.id}`)
  }
}

// 工具函数
function getAssignmentTypeLabel(type: AssignmentType): string {
  const typeMap = {
    [AssignmentType.HOMEWORK]: '日常作业',
    [AssignmentType.TEST]: '单元测试',
    [AssignmentType.EXAM]: '期中期末',
    [AssignmentType.ESSAY]: '作文写作',
    [AssignmentType.PAPER]: '试卷'
  }
  return typeMap[type] || type
}

function getAssignmentTypeTag(type: AssignmentType): string {
  const tagMap = {
    [AssignmentType.HOMEWORK]: 'info',
    [AssignmentType.TEST]: 'warning',
    [AssignmentType.EXAM]: 'danger',
    [AssignmentType.ESSAY]: 'success',
    [AssignmentType.PAPER]: 'primary'
  }
  return tagMap[type] || 'info'
}

function getAssignmentStatusLabel(status: AssignmentStatus): string {
  const statusMap = {
    [AssignmentStatus.UPLOADING]: '上传中',
    [AssignmentStatus.UPLOADED]: '已上传',
    [AssignmentStatus.GRADING]: '批改中',
    [AssignmentStatus.COMPLETED]: '已完成'
  }
  return statusMap[status] || status
}

function getAssignmentStatusTag(status: AssignmentStatus): string {
  const tagMap = {
    [AssignmentStatus.UPLOADING]: 'info',
    [AssignmentStatus.UPLOADED]: 'success',
    [AssignmentStatus.GRADING]: 'warning',
    [AssignmentStatus.COMPLETED]: 'success'
  }
  return tagMap[status] || 'info'
}

// 扫描页面方法
// 确认编辑并传递到抽取结果
function confirmEdit(index: number) {
  const result = recognizedResults.value[index]
  // 将编辑后的内容添加到抽取结果中
  extractedResults.value.push({
    text: result.text,
    time: new Date().toLocaleString()
  })
  ElMessage.success('已将矫正后的结果保存到抽取结果')
  // 自动切换到抽取结果标签页
  activeScanTab.value = 'extracted'
}

// 一键提交所有识别结果到抽取结果
function batchSubmitToExtracted() {
  if (recognizedResults.value.length === 0) {
    ElMessage.warning('暂无识别结果可提交')
    return
  }

  // 将所有识别结果添加到抽取结果中
  recognizedResults.value.forEach(result => {
    extractedResults.value.push({
      text: result.text,
      time: new Date().toLocaleString()
    })
  })

  ElMessage.success(`已将 ${recognizedResults.value.length} 份识别结果提交到抽取结果`)
  // 自动切换到抽取结果标签页
  activeScanTab.value = 'extracted'
}

function sendToAiGrading(extractedResult: { text: string; time: string }) {
  if (!currentAssignment.value) {
    ElMessage.warning('请先创建作业')
    return
  }

  // 创建批改结果对象
  const gradingResult = {
    id: `gr-${Date.now()}`,
    assignmentId: currentAssignment.value.id,
    studentId: `student-${Math.floor(Math.random() * 1000)}`,
    score: 0,
    maxScore: currentAssignment.value.maxScore,
    feedback: '',
    annotations: [],
    gradedAt: new Date(),
    gradedBy: 'ai' as const,
    isModified: false,
    files: [extractedResult.text]
  }

  // 添加到批改结果中
  gradingStore.addGradingResult(gradingResult)
  ElMessage.success('已将结果发送到AI批改')

  // 更新作业文件数量
  if (currentAssignment.value) {
    // 创建模拟的文件信息
    const fileInfo = {
      name: `抽取结果${Date.now()}.txt`,
      size: extractedResult.text.length,
      type: 'text/plain'
    }

    // 将文件添加到当前作业
    if (!currentAssignment.value.files) {
      currentAssignment.value.files = []
    }
    currentAssignment.value.files.push(fileInfo)
  }

  // 更新作业状态为已上传
  uploadStore.updateAssignmentStatus(currentAssignment.value.id, AssignmentStatus.UPLOADED)
  // 跳转到AI批改页面
  router.push(`${ROUTES.GRADING}?id=${currentAssignment.value.id}`)
}

// 一键提交所有抽取结果到AI批改
function batchSubmitToAiGrading() {
  if (extractedResults.value.length === 0) {
    ElMessage.warning('暂无抽取结果可提交')
    return
  }

  if (!currentAssignment.value) {
    ElMessage.warning('请先创建作业')
    return
  }

  // 将所有抽取结果提交到AI批改
  extractedResults.value.forEach((result, index) => {
    const gradingResult = {
      id: `gr-${Date.now()}-${index}`,
      assignmentId: currentAssignment.value!.id,
      studentId: `student-${Math.floor(Math.random() * 1000)}`,
      score: 0,
      maxScore: currentAssignment.value!.maxScore,
      feedback: '',
      annotations: [],
      gradedAt: new Date(),
      gradedBy: 'ai' as const,
      isModified: false,
      files: [result.text]
    }

    // 添加到批改结果中
    gradingStore.addGradingResult(gradingResult)
  })

  ElMessage.success(`已将 ${extractedResults.value.length} 份抽取结果提交到AI批改`)
  // 更新作业状态为已上传
  uploadStore.updateAssignmentStatus(currentAssignment.value.id, AssignmentStatus.UPLOADED)
  // 跳转到AI批改页面
  router.push(`${ROUTES.GRADING}?id=${currentAssignment.value.id}`)
}

// 处理拖拽文件
function handleDrop(event: DragEvent) {
  event.preventDefault()
  if (event.dataTransfer && event.dataTransfer.files.length > 0) {
    const files = Array.from(event.dataTransfer.files)
    ElMessage.success(`已拖拽 ${files.length} 个文件`)
  }
}

// 处理拖拽事件
function handleDragOver(event: DragEvent) {
  event.preventDefault()
}

// 扫描仪相关函数
async function connectScanner() {
  if (scannerConnected.value) {
    // 断开连接
    scannerConnected.value = false
    ElMessage.info('扫描仪已断开连接')
    return
  }

  // 模拟连接过程
  scannerConnected.value = true
  scanStatus.value = 'connecting'
  ElMessage.success('正在连接扫描仪...')

  // 模拟连接延迟
  setTimeout(() => {
    scannerConnected.value = true
    scanStatus.value = 'idle'
    ElMessage.success('扫描仪连接成功')
  }, 1500)
}

async function startScan() {
  // 开始扫描的逻辑将在未来实现
  if (!scannerConnected.value) {
    ElMessage.warning('请先连接扫描仪')
    return
  }

  isScanning.value = true
  scanStatus.value = 'scanning'
  scanProgress.value = 0
  ElMessage.success('开始扫描...')

  try {
    // 模拟扫描进度
    const scanInterval = setInterval(() => {
      scanProgress.value += Math.floor(Math.random() * 10) + 5
      if (scanProgress.value >= 100) {
        scanProgress.value = 100
        clearInterval(scanInterval)

        // 模拟扫描完成
        setTimeout(() => {
          // 生成更真实的扫描结果
          const sampleTexts = [
            "人工智能是计算机科学的一个分支，它企图了解智能的实质，并生产出一种新的能以人类智能相似的方式做出反应的智能机器。",
            "机器学习是人工智能的一个重要分支，它使计算机能够从数据中学习并做出预测或决策。",
            "深度学习是机器学习的一个子集，它模仿人脑的神经网络结构来处理复杂的数据。",
            "自然语言处理是人工智能领域中的一个重要方向，它致力于让计算机理解和生成人类语言。",
            "计算机视觉是人工智能的一个分支，它使计算机能够识别和理解图像和视频内容。"
          ]

          const randomText = sampleTexts[Math.floor(Math.random() * sampleTexts.length)]
          const scanResult = {
            text: `扫描结果内容${recognizedResults.value.length + 1}:\n\n${randomText}\n\n[扫描时间: ${new Date().toLocaleString()}]\n[页码: ${recognizedResults.value.length + 1}]\n[分辨率: 300 DPI]\n[色彩模式: 彩色]`,
            time: new Date().toLocaleString()
          }

          recognizedResults.value.push(scanResult)
          isScanning.value = false
          scanStatus.value = 'completed'

          // 更新当前作业的文件数量
          if (currentAssignment.value) {
            // 创建模拟的文件信息
            const fileInfo = {
              name: `扫描文档${recognizedResults.value.length}.txt`,
              size: Math.floor(Math.random() * 1000000) + 100000,
              type: 'text/plain'
            }

            // 将扫描的文件添加到当前作业
            if (!currentAssignment.value.files) {
              currentAssignment.value.files = []
            }
            currentAssignment.value.files.push(fileInfo)

            // 更新上传进度
            const fileId = `scan-${Date.now()}-${recognizedResults.value.length}`
            uploadProgress.value[fileId] = {
              fileId,
              fileName: fileInfo.name,
              progress: 100,
              status: 'completed'
            }
          }

          ElMessage.success('扫描完成，已自动跳转到识别结果页面进行矫正')
          // 自动切换到识别结果标签页
          activeScanTab.value = 'recognized'
        }, 500)
      }
    }, 100)
  } catch (error) {
    isScanning.value = false
    scanStatus.value = 'error'
    ElMessage.error('扫描过程中出现错误: ' + (error as Error).message)
  }
}

// 生命周期
onMounted(() => {
  // 初始化时可以加载历史作业列表
})
</script>

<style scoped>
.upload-and-scan-page {
  padding: 0;
  width: 100%;
  margin: 0;
  background: linear-gradient(135deg, #f0f4f8 0%, #e6eef7 100%);
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  min-height: 100vh;
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow-x: hidden;
}


/* 主标签页 */
.main-tabs {
  margin-top: 20px;
}

/* 卡片样式 */
.custom-card {
  margin-bottom: 24px;
  border: 1px solid #e4e7ed;
  border-radius: 12px;
  background-color: white;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  width: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
}

/* 确保卡片头部不会伸展 */
.custom-card :deep(.el-card__header) {
  flex: 0 0 auto;
}

/* 让卡片内容区域自动填充剩余空间 */
.custom-card :deep(.el-card__body) {
  flex: 1;
  display: flex;
  flex-direction: column;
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

.header-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.upload-header-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.scene-select {
  background: rgba(255, 255, 255, 0.9);
  border-radius: 6px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
}

.scene-selection-container {
  text-align: right;
  padding: 0 20px;
}

/* 表单样式 */
.el-form {
  padding: 20px;
}

.el-form-item {
  margin-bottom: 20px;
}

.el-form-item__label {
  font-weight: 500;
  color: #303133;
}

/* 上传方式选择样式 */
.upload-method-selection {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  padding: 20px;
}

.upload-method-button {
  flex: 1;
  min-width: 200px;
  height: auto;
  padding: 20px;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  text-align: left;
}

.upload-method-button .el-icon {
  font-size: 24px;
  margin-right: 12px;
}

.method-text {
  flex: 1;
}

.method-title {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 4px;
}

.method-desc {
  font-size: 12px;
  color: #909399;
}

.el-input,
.el-select,
.el-input-number {
  border-radius: 8px;
  border: 1px solid #dcdfe6;
  transition: border-color 0.2s ease;
}

.el-input:focus,
.el-select .el-input__inner:focus,
.el-input-number:focus {
  border-color: #409eff;
  outline: none;
}

.el-input__inner {
  height: 40px;
  line-height: 40px;
}

.el-textarea__inner {
  min-height: 80px;
  resize: vertical;
  border-radius: 8px;
}

/* 上传区域 */
.upload-section {
  padding: 20px;
  width: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.upload-stats {
  display: flex;
  gap: 8px;
}

.upload-stats .el-tag {
  font-size: 12px;
  padding: 4px 8px;
  border-radius: 6px;
}

/* 上传进度 */
.upload-progress-section {
  margin-top: 24px;
  padding: 20px;
  background-color: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #e4e7ed;
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.progress-header h4 {
  margin: 0;
  font-size: 16px;
  color: #303133;
}

.progress-actions {
  display: flex;
  gap: 8px;
}

.overall-progress {
  margin-bottom: 16px;
}

.file-progress-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.file-progress-item {
  background: white;
  padding: 12px;
  border-radius: 6px;
  border: 1px solid #e4e7ed;
}

/* 上传操作按钮 */
.upload-actions {
  margin-top: 24px;
  text-align: center;
  display: flex;
  justify-content: center;
  gap: 16px;
}

/* 标准答案上传 */
.standard-answer-content {
  min-height: 100px;
  padding: 20px;
}

.upload-standard {
  text-align: center;
}

.standard-actions {
  margin-top: 16px;
  text-align: center;
}

.standard-answer-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background-color: #f0f9ff;
  border-radius: 8px;
  border: 1px solid #b3d8ff;
}

.answer-file-info {
  display: flex;
  align-items: center;
  flex: 1;
}

.file-icon {
  color: #409eff;
  margin-right: 12px;
  font-size: 24px;
}

.file-details {
  flex: 1;
}

.file-name {
  font-size: 14px;
  color: #303133;
  margin-bottom: 4px;
}

.file-meta {
  font-size: 12px;
  color: #909399;
}

.answer-actions {
  display: flex;
  gap: 8px;
}

/* 作业列表 */
.assignment-list {
  margin-bottom: 24px;
  width: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.custom-table {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  width: 100%;
}

.custom-table th {
  background-color: #f5f7fa;
  color: #606266;
  font-weight: 500;
}

.custom-table td {
  padding: 12px 16px;
}

.custom-table .cell {
  font-size: 14px;
  color: #303133;
}

/* 操作按钮样式 - 保持在一行 */
.action-buttons-row {
  display: flex;
  gap: 6px;
  flex-wrap: nowrap;
  justify-content: flex-start;
}

.table-button {
  padding: 5px 10px;
  border-radius: 4px;
  font-size: 12px;
  min-width: 50px;
}

/* 按钮样式统一 */
.ai-button {
  background: linear-gradient(90deg, #409eff, #8a2be2);
  border: none;
  color: white;
  font-size: 14px;
  padding: 8px 16px;
  border-radius: 16px;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.2);
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.ai-button:hover:not(:disabled) {
  background: linear-gradient(90deg, #66b1ff, #a837e6);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3);
}

.ai-button:disabled {
  background: linear-gradient(90deg, #cccccc, #999999);
  cursor: not-allowed;
  opacity: 0.7;
}

.ai-button.large {
  padding: 18px 56px;
  font-size: 22px;
  font-weight: 600;
  border-radius: 35px;
  box-shadow: 0 8px 25px rgba(64, 158, 255, 0.35);
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  letter-spacing: 1px;
}

.ai-button.large:hover:not(:disabled) {
  transform: translateY(-5px);
  box-shadow: 0 12px 35px rgba(64, 158, 255, 0.5);
  background: linear-gradient(90deg, #55a1ff, #9a45f0);
}

.ai-button.small {
  padding: 6px 12px;
  font-size: 12px;
}

.ai-button.secondary {
  background: linear-gradient(90deg, #f0f9ff, #e6f7ff);
  color: #409eff;
  border: 1px solid #dcdfe6;
}

.ai-button.secondary:hover:not(:disabled) {
  background: linear-gradient(90deg, #e6f7ff, #d0edff);
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.1);
}

/* 扫描页面样式 */
.scan-tabs {
  height: 100%;
}

.scan-tabs :deep(.el-tabs__content) {
  height: calc(100% - 60px);
}

.scan-tabs :deep(.el-tab-pane) {
  height: 100%;
}

/* 上传区域 */
.upload-container {
  min-height: 500px;
  height: calc(100% - 60px);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  padding: 20px;
  box-sizing: border-box;
}

.upload-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  color: #909399;
}

.placeholder-icon {
  font-size: 48px;
  color: #c0c4cc;
}

.hint {
  font-size: 14px;
  color: #c0c4cc;
}

.upload-footer {
  margin-top: 24px;
  width: 100%;
  display: flex;
  justify-content: center;
}

.selected-files {
  margin-top: 12px;
  padding: 8px 16px;
  background-color: #ecf5ff;
  border-radius: 4px;
  color: #409eff;
  font-size: 14px;
  font-weight: 500;
}

.result-content {
  padding: 16px;
  min-height: 460px;
  height: calc(100% - 60px);
  overflow-y: auto;
  width: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.batch-submit-section {
  text-align: center;
  padding: 20px 0;
  margin-bottom: 20px;
  border-bottom: 1px solid #e4e7ed;
}

.batch-submit-section .hint {
  margin-top: 8px;
  font-size: 12px;
  color: #909399;
}

.result-item {
  margin-bottom: 20px;
  padding: 16px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  background-color: #fff;
}

.result-text {
  margin: 12px 0;
  white-space: pre-wrap;
  word-break: break-all;
  color: #303133;
  font-family: monospace;
  background-color: #f5f7fa;
  padding: 12px;
  border-radius: 4px;
}

.result-actions {
  margin: 12px 0;
  text-align: right;
}

.editable-result {
  margin: 12px 0;
}

.result-actions {
  margin: 12px 0;
  text-align: right;
}

.confirm-button {
  background: linear-gradient(90deg, #409eff, #8a2be2);
  border: none;
  color: white;
  font-size: 14px;
  padding: 8px 16px;
  border-radius: 16px;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.2);
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.result-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: #909399;
}

/* 预览区域 */
.preview-placeholder {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: calc(100% - 60px);
  min-height: 460px;
  color: #909399;
  padding: 20px;
  text-align: center;
  box-sizing: border-box;
}

.preview-placeholder .placeholder-icon {
  font-size: 48px;
  margin-bottom: 16px;
  color: #c0c4cc;
}

.preview-placeholder .hint {
  font-size: 14px;
  color: #c0c4cc;
  margin-top: 8px;
}

/* 扫描仪区域 */
.scanner-container,
.preview-placeholder,
.result-content {
  min-height: 500px;
  height: calc(100% - 60px);
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  padding: 20px;
  box-sizing: border-box;
  flex: 1;
}

.scanner-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  color: #909399;
}

.scanner-placeholder .placeholder-icon {
  font-size: 48px;
  color: #c0c4cc;
}

.scanner-placeholder .hint {
  font-size: 14px;
  color: #c0c4cc;
}

.scanner-actions {
  margin-top: 24px;
  width: 100%;
  display: flex;
  justify-content: center;
}

.scanner-info {
  width: 80%;
  margin-top: 30px;
  text-align: left;
}

.scanner-info h4 {
  margin: 10px 0;
  color: #303133;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 8px 0;
}

.info-item span {
  font-size: 14px;
  color: #606266;
}

.scan-progress p {
  margin: 10px 0;
  color: #409eff;
  font-weight: 500;
}

/* 主要区域 */
.main-section {
  min-height: 500px;
  width: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.main-tabs :deep(.el-tabs__content) {
  height: calc(100% - 60px);
}

.main-tabs :deep(.el-tab-pane) {
  height: 100%;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .upload-and-scan-page {
    padding: 0;
  }

  .create-assignment-section {
    flex: 1;
    padding: 10px;
  }

  .custom-card {
    border-radius: 0;
    box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
  }

  .create-assignment-header {
    padding: 20px 10px 10px;
  }

  .create-assignment-header h1 {
    font-size: 24px;
  }

  .assignment-description {
    font-size: 16px;
    margin-bottom: 30px;
  }

  .feature-cards {
    flex-direction: column;
    align-items: center;
    gap: 20px;
    margin: 30px 0;
  }

  .feature-card {
    width: 100%;
    max-width: 280px;
    padding: 20px 15px;
  }

  .feature-icon {
    font-size: 48px;
  }

  .feature-card h3 {
    font-size: 20px;
  }

  .feature-card p {
    font-size: 15px;
  }

  .ai-button.large {
    padding: 14px 36px;
    font-size: 18px;
    border-radius: 30px;
  }

  .hint-text {
    font-size: 14px;
  }

  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
    padding: 16px;
  }

  .scene-selection-container {
    padding: 0 16px;
    text-align: center;
  }

  .scene-select {
    width: 100% !important;
    margin: 12px 0 !important;
  }

  .upload-stats {
    flex-wrap: wrap;
    gap: 4px;
  }

  .upload-stats .el-tag {
    font-size: 11px;
  }

  .progress-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .upload-method-selection {
    flex-direction: column;
    gap: 12px;
    padding: 16px;
  }

  .upload-method-button {
    width: 100%;
    margin: 0;
  }

  .upload-method-button .el-icon {
    font-size: 20px;
  }

  .method-title {
    font-size: 14px;
  }

  .method-desc {
    font-size: 11px;
  }

  .progress-actions {
    align-self: stretch;
    justify-content: center;
  }

  .upload-actions {
    flex-direction: column;
    gap: 12px;
  }

  .upload-actions .el-button {
    width: 100%;
    margin: 0;
  }

  .standard-answer-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .answer-actions {
    align-self: stretch;
    justify-content: center;
  }

  /* 在移动端也保持按钮在一行 */
  .action-buttons-row {
    flex-wrap: nowrap;
    gap: 4px;
  }

  .table-button {
    padding: 4px 8px;
    font-size: 12px;
    min-width: 45px;
  }

  /* 减小操作列的最小宽度以适应小屏幕 */
  :deep(.el-table__body-wrapper .el-table__body tr td:last-child) {
    padding: 4px;
  }

  .upload-container {
    min-height: 400px;
    height: calc(100% - 60px);
  }

  .result-content {
    min-height: 340px;
    height: calc(100% - 60px);
  }

  .batch-submit-section {
    padding: 16px 0;
    margin-bottom: 16px;
  }

  .preview-placeholder {
    min-height: 340px;
    height: calc(100% - 60px);
  }

  .scanner-container {
    min-height: 400px;
    height: calc(100% - 60px);
  }

  .scanner-actions {
    flex-direction: column;
    gap: 12px;
  }

  .scanner-actions .el-button {
    width: 100%;
    margin: 0;
  }

  .scanner-info {
    width: 100%;
  }

  .info-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }

  .upload-footer {
    margin-top: 16px;
  }
}


.create-assignment-section {
  display: flex;
  justify-content: center;
  align-items: center;
  flex: 1;
  padding: 20px;
  background: transparent;
}

.custom-card {
  width: 100%;
  margin: 0 auto;
  border: none;
  border-radius: 12px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  transition: all 0.4s ease;
  overflow: hidden;
}

.create-assignment-header {
  text-align: center;
  padding: 40px 20px 20px;
  animation: fadeInDown 0.8s ease-out;
}

.create-assignment-header h1 {
  font-size: 32px;
  color: #303133;
  margin-bottom: 20px;
  font-weight: 600;
  animation: fadeIn 1s ease-out;
}

.assignment-description {
  font-size: 18px;
  color: #606266;
  margin-bottom: 40px;
  max-width: 800px;
  margin-left: auto;
  margin-right: auto;
  animation: fadeIn 1.2s ease-out;
}

@keyframes fadeInDown {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.create-assignment-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 30px;
  min-height: 400px;
  width: 100%;
  justify-content: center;
  animation: fadeInUp 0.8s ease-out;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.feature-cards {
  display: flex;
  justify-content: space-around;
  gap: 40px;
  margin: 40px 0 50px;
  flex-wrap: wrap;
  width: 100%;
}

.feature-card {
  text-align: center;
  width: 220px;
  padding: 25px 20px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.8);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.08);
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  border: 1px solid rgba(255, 255, 255, 0.5);
  backdrop-filter: blur(5px);
  animation: fadeInUp 0.6s ease-out forwards;
  opacity: 0;
}

.feature-card:nth-child(1) {
  animation-delay: 0.1s;
}

.feature-card:nth-child(2) {
  animation-delay: 0.3s;
}

.feature-card:nth-child(3) {
  animation-delay: 0.5s;
}

.feature-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 12px 30px rgba(64, 158, 255, 0.25);
  background: rgba(255, 255, 255, 0.95);
}

.feature-icon {
  font-size: 64px;
  color: #409eff;
  margin-bottom: 20px;
}

.feature-card h3 {
  font-size: 22px;
  color: #303133;
  margin-bottom: 12px;
  font-weight: 500;
}

.feature-card p {
  font-size: 16px;
  color: #606266;
  line-height: 1.6;
}

.hint-text {
  font-size: 16px;
  color: #909399;
  margin-top: 20px;
  font-style: italic;
  animation: fadeIn 1.4s ease-out;
}

.upload-method-selection-dialog {
  display: flex;
  gap: 16px;
  padding: 20px;
  justify-content: center;
}

.dialog-footer {
  text-align: center;
  padding: 20px 0;
}

@media (max-width: 768px) {
  .upload-method-selection-dialog {
    flex-direction: column;
    align-items: center;
  }

  .upload-method-button {
    width: 100%;
    margin-left: 0 !important;
    margin-bottom: 12px;
  }

  .feature-cards {
    flex-direction: column;
    align-items: center;
    gap: 20px;
  }

  .feature-card {
    width: 100%;
    max-width: 250px;
  }

  .create-assignment-header h2 {
    font-size: 20px;
  }

  .assignment-description {
    font-size: 14px;
  }
}
</style>
