<template>
  <div class="statistics-page">
    <!-- 作业统计 -->
    <div class="section">
      <h2 class="section-title">作业统计</h2>

      <!-- 筛选区域 -->
      <div class="filter-container">
        <div class="filter-item">
          <label>作业类型：</label>
          <el-select v-model="assignmentType" placeholder="全部" style="width: 180px;">
            <el-option label="全部" value="all" />
            <el-option label="数学" value="math" />
            <el-option label="语文" value="chinese" />
            <el-option label="英语" value="english" />
          </el-select>
        </div>
        <div class="filter-item">
          <label>排序：</label>
          <el-select v-model="sortField" placeholder="试题正确率" style="width: 180px;">
            <el-option label="试题正确率" value="correctRate" />
            <el-option label="平均分" value="averageScore" />
            <el-option label="作业及时提交率" value="submitRate" />
          </el-select>
        </div>
        <div class="filter-item">
          <label>排序类型：</label>
          <el-select v-model="sortOrder" placeholder="升序" style="width: 180px;">
            <el-option label="升序" value="asc" />
            <el-option label="降序" value="desc" />
          </el-select>
        </div>
        <div class="filter-item">
          <el-button type="primary" @click="queryData" style="margin-right: 8px;">
            <i class="el-icon-search"></i> 查询
          </el-button>
          <el-button @click="resetFilters">
            <i class="el-icon-refresh"></i> 重置
          </el-button>
        </div>
      </div>

      <!-- 作业统计表格 -->
      <el-table :data="assignmentStats" border style="width: 100%" :header-cell-style="{ background: '#e6f7ff', color: '#303133', fontWeight: '500' }">
        <el-table-column prop="index" label="序号" width="60" align="center" />
        <el-table-column prop="studentName" label="学生姓名" align="center" />
        <el-table-column prop="correctRate" label="满分" align="center" />
        <el-table-column prop="averageScore" label="得分" align="center" />
        <el-table-column prop="highestScore" label="年级排名" align="center" />

        <el-table-column prop="gradeRank" label="班级排名" align="center" />
        <el-table-column prop="classRank" label="试题正确率" align="center" />
        <el-table-column prop="errorCount" label="错题数" align="center" />
        <el-table-column label="操作" align="center">
          <template #default="{ row }">
            <div class="button-group">
              <el-button type="primary" size="small" @click="viewCurrentDetail(row)" class="action-button">本次</el-button>
              <el-button type="success" size="small" @click="viewPeriodDetail(row)" class="action-button">阶段</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 自主学练 -->
    <!--
    <div class="section">
      <h2 class="section-title">自主学练</h2>
      <el-table :data="selfStudyStats" border style="width: 100%" :header-cell-style="{ background: '#e6f7ff', color: '#303133', fontWeight: '500' }">
        <el-table-column prop="index" label="序号" width="60" align="center" />
        <el-table-column prop="studentName" label="学生姓名" align="center" />
        <el-table-column prop="subject" label="科目" align="center" />
        <el-table-column prop="practiceCount" label="训练次数" align="center" />
        <el-table-column prop="questionCount" label="做题量(道)" align="center" />
        <el-table-column prop="accuracyRate" label="正确率" align="center" />
        <el-table-column prop="difficulty" label="整体难度" align="center" />
        <el-table-column prop="videoCount" label="学习视频(个)" align="center" />
        <el-table-column prop="studyTime" label="学练时长(分)" align="center" />
        <el-table-column prop="todayStudyTime" label="今日学练时长(分)" align="center" />
        <el-table-column label="操作" align="center">
          <template #default="{ row }">
            <a href="#" class="detail-link" @click.prevent="viewDetail(row)">详情</a>
          </template>
        </el-table-column>
      </el-table>
    </div>
    -->
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
const router = useRouter()

// 筛选条件
const dateRange = ref<[string, string]>(['', ''])
const assignmentType = ref('all')
const sortField = ref('correctRate')
const sortOrder = ref('desc')

// 模拟数据
// ... existing code ...
// 模拟数据
const assignmentStats = ref([
  { index: 1, studentName: '小优-高中生', correctRate: '-', averageScore: '-', highestScore: '-', lowestScore: '-', gradeRank: '-', classRank: '-', errorCount: 0 },
  { index: 2, studentName: '', correctRate: '-', averageScore: '-', highestScore: '-', lowestScore: '-', gradeRank: '-', classRank: '-', errorCount: 0 },
  { index: 3, studentName: '小优-初中生', correctRate: '10.12%', averageScore: '3.42', highestScore: '85', lowestScore: '20', gradeRank: '25', classRank: '5', errorCount: 96 },
  { index: 4, studentName: '小优-小学', correctRate: '16.37%', averageScore: '5.35', highestScore: '92', lowestScore: '30', gradeRank: '18', classRank: '3', errorCount: 99 },
  { index: 5, studentName: '学生A', correctRate: '25.62%', averageScore: '8.42', highestScore: '95', lowestScore: '60', gradeRank: '12', classRank: '2', errorCount: 85 },
  { index: 6, studentName: '学生B', correctRate: '75.12%', averageScore: '9.22', highestScore: '100', lowestScore: '80', gradeRank: '3', classRank: '1', errorCount: 25 },
  { index: 7, studentName: '学生C', correctRate: '45.32%', averageScore: '7.15', highestScore: '90', lowestScore: '50', gradeRank: '15', classRank: '4', errorCount: 54 },
  { index: 8, studentName: '学生D', correctRate: '30.27%', averageScore: '6.33', highestScore: '88', lowestScore: '42', gradeRank: '20', classRank: '6', errorCount: 72 },

])
// ... existing code ...

// Deleted:const selfStudyStats = ref([
// Deleted:  { index: 1, studentName: '小优-高中生', subject: '数学', practiceCount: 46, questionCount: 327, accuracyRate: '69.57%', difficulty: '较易', videoCount: 40, studyTime: 154, todayStudyTime: 20 },
// Deleted:  { index: 2, studentName: '小优-小学...', subject: '数学', practiceCount: 155, questionCount: 966, accuracyRate: '52.33%', difficulty: '较易', videoCount: 365, studyTime: 1925, todayStudyTime: 0 },
// Deleted:  { index: 3, studentName: '小优-初中生', subject: '数学', practiceCount: 434, questionCount: 2253, accuracyRate: '47.80%', difficulty: '较易', videoCount: 1040, studyTime: 5458, todayStudyTime: 0 }
// Deleted:])

// 查询数据
const queryData = () => {
  ElMessage.success('查询成功！')
}

// 重置筛选
const resetFilters = () => {
  dateRange.value = ['', '']
  assignmentType.value = 'all'
  sortField.value = 'correctRate'
  sortOrder.value = 'desc'
  ElMessage.info('已重置筛选条件')
}

// 查看本次详情
const viewCurrentDetail = (row: any) => {
  // 传递查询参数，告诉详情页面显示当前内容
  router.push({
    path: `/student-detail/${row.studentName}`,
    query: { tab: 'current' }
  })
}

// 查看阶段详情
const viewPeriodDetail = (row: any) => {
  // 传递查询参数，告诉详情页面显示阶段内容
  router.push({
    path: `/student-detail/${row.studentName}`,
    query: { tab: 'period' }
  })
}
</script>

<style scoped>
.statistics-page {
  padding: 24px;
  max-width: 100%;
  margin: 0 auto;
  background-color: #f5f7fa;
}

.section {
  margin-bottom: 40px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow-x: auto;
}

.section-title {
  overflow: hidden;
}

.section-title {
  padding: 16px 24px;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  border-bottom: 2px solid #e4e7ed;
}

.filter-container {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  padding: 16px 24px;
  background: #f0f2f5;
}

.filter-item {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 220px;
  flex: 1 1 220px;
}

.filter-item label {
  font-weight: 500;
  color: #606266;
  font-size: 14px;
  white-space: nowrap;
}

.el-date-editor,
.el-select,
.el-button {
  width: 180px;
  max-width: 100%;
  font-size: 14px;
}

/* 操作链接样式 */
.detail-link {
  color: #409eff;
  text-decoration: none;
  font-size: 12px;
}

.detail-link:hover {
  text-decoration: underline;
}

/* 表格列头样式 */
.el-table th {
  background-color: #e6f7ff;
  color: #303133;
  font-weight: 600;
  font-size: 14px;
  padding: 10px 0;
}

.el-table td {
  padding: 10px 0;
}

.el-table .cell {
  font-size: 14px;
  text-align: center;
  word-break: break-word;
}

/* 按钮图标 */
.el-button i {
  margin-right: 6px;
  font-size: 16px;
}

/* 操作按钮组 */
.button-group {
  display: flex;
  gap: 8px;
  justify-content: center;
}

.action-button {
  padding: 8px 16px;
  font-size: 14px;
  min-height: 32px;
  border-radius: 6px;
}

/* 表格列宽调整 */
:deep(.el-table__body-wrapper) .el-table__body td {
  height: 50px;
}

:deep(.el-table__header-wrapper) .el-table__header th {
  height: 50px;
}

/* 大屏优化 */
@media (min-width: 1200px) {
  .statistics-page {
    max-width: 1600px;
    padding: 32px;
  }

  .section-title {
    font-size: 22px;
    padding: 20px 28px;
  }

  .filter-container {
    padding: 20px 28px;
  }

  .el-table th {
    font-size: 15px;
    padding: 12px 0;
  }

  .el-table .cell {
    font-size: 15px;
  }

  :deep(.el-table__body-wrapper) .el-table__body td {
    height: 50px;
  }

  :deep(.el-table__header-wrapper) .el-table__header th {
    height: 50px;
  }
}

@media (max-width: 768px) {
  .statistics-page {
    padding: 12px;
  }

  .section {
    margin-bottom: 20px;
    border-radius: 8px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
    overflow-x: auto;
  }

  /* 表格列较多，小屏允许横向滚动，避免挤压变形 */
  .section :deep(.el-table) {
    overflow-x: auto;
  }

  .section :deep(.el-table__inner-wrapper) {
    overflow-x: auto;
  }

  .section-title {
    padding: 16px 20px;
    font-size: 18px;
  }

  .filter-container {
    flex-direction: column;
    gap: 12px;
    padding: 16px 20px;
  }

  .filter-item {
    width: 100%;
    min-width: auto;
  }

  .filter-item label {
    font-size: 14px;
  }

  .el-date-editor,
  .el-select,
  .el-button {
    width: 100%;
  }

  .el-table th {
    font-size: 14px;
    padding: 8px 0;
  }

  .el-table .cell {
    font-size: 14px;
  }

  .action-button {
    padding: 6px 12px;
    font-size: 12px;
    min-height: 28px;
  }

  :deep(.el-table__body-wrapper) .el-table__body td {
    height: 40px;
  }

  :deep(.el-table__header-wrapper) .el-table__header th {
    height: 40px;
  }
}
</style>
