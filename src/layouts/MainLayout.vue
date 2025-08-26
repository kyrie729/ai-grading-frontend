<template>
  <el-container class="main-layout">
    <!-- 顶部导航栏 -->
    <el-header class="header" :class="{ 'mobile-header': isMobile }">
      <div class="header-content">
        <div class="header-left">
          <h1 class="title" :class="{ 'mobile-title': isMobile }">
            {{ isMobile ? 'AI批阅' : 'AI批阅系统' }}
          </h1>
        </div>
        
        <!-- 水平菜单 -->
        <div class="header-center">
          <el-menu
            :default-active="activeIndex"
            mode="horizontal"
            class="header-menu"
            @select="handleSelect"
            :ellipsis="false"
          >
            <el-menu-item index="/upload">
              <el-icon><Upload /></el-icon>
              <span>批量上传</span>
            </el-menu-item>
            <el-menu-item index="/scan">
              <el-icon><Camera /></el-icon>
              <span>扫描上传</span>
            </el-menu-item>

            
            <el-menu-item index="/grading">
              <el-icon><EditPen /></el-icon>
              <span>AI批改</span>
            </el-menu-item>
            
            <el-menu-item index="/statistics">
              <el-icon><DataAnalysis /></el-icon>
              <span>统计分析（个人）</span>
</el-menu-item>
            <el-menu-item index="/analytics">
              <el-icon><DataAnalysis /></el-icon>
              <span>数据分析（班级）</span>
            </el-menu-item>
            <el-menu-item index="/report">
              <el-icon><Document /></el-icon>
              <span>报告导出</span>
            </el-menu-item>
            <el-menu-item index="/suggestions">
              <el-icon><ChatDotRound /></el-icon>
              <span>智能学习助手</span>
            </el-menu-item>
            <el-menu-item index="/assignment">
              <el-icon><DocumentAdd /></el-icon>
              <span>布置作业</span>
            </el-menu-item>
            
          </el-menu>
        </div>

        <div class="header-right">
          <el-dropdown :size="isMobile ? 'small' : 'default'">
            <span class="user-info">
              <el-avatar :size="isMobile ? 24 : 32" :src="userAvatar" />
              <span v-if="!isMobile" class="username">{{ username }}</span>
              <el-icon><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item>个人设置</el-dropdown-item>
                <el-dropdown-item divided>退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
    </el-header>

    <!-- 主内容区域 -->
    <el-main class="main-content" :class="{ 'mobile-content': isMobile }">
      <router-view />
    </el-main>
  </el-container>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Upload,
  EditPen,
  Document,
  DataAnalysis,
  ChatDotRound,
  Setting,
  ArrowDown,
  Camera,
  DocumentAdd
} from '@element-plus/icons-vue'
import { useResponsive } from '@/composables/useResponsive'

const route = useRoute()
const router = useRouter()
const { isMobile } = useResponsive()

// 用户信息
const username = ref('教师用户')
const userAvatar = ref('')

const activeIndex = computed(() => route.path)

function handleSelect(key: string) {
  router.push(key)
}
</script>

<style scoped>
.main-layout {
  height: 100vh;
  overflow: hidden;
  flex-direction: column;
}

.header {
  background-color: #fff;
  border-bottom: 1px solid #e4e7ed;
  padding: 0;
  z-index: 1000;
  position: relative;
}

.mobile-header {
  height: 60px !important;
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
  padding: 0 20px;
}

.header-left {
  display: flex;
  align-items: center;
  margin-right: 20px; /* 添加右边距 */
}

.title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  white-space: nowrap;
}

.mobile-title {
  font-size: 16px;
}

.header-center {
  flex: 1;
  display: flex;
  justify-content: center;
  margin: 0 20px; /* 添加左右边距 */
}

.header-menu {
  border: none;
  background-color: transparent;
  display: flex;
  flex-wrap: nowrap;
  width: auto;
  justify-content: center;
}

.header-menu :deep(.el-menu-item) {
  padding: 0 12px;
  height: 60px;
  line-height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.header-right {
  display: flex;
  align-items: center;
  margin-left: 20px; /* 添加左边距 */
}

.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 4px;
  transition: background-color 0.3s;
}

.user-info:hover {
  background-color: #f5f7fa;
}

.username {
  margin: 0 8px;
  font-size: 14px;
  color: #606266;
}

.main-content {
  padding: 20px;
  background-color: #f5f7fa;
  overflow-y: auto;
  flex: 1;
}

.mobile-content {
  padding: 12px;
}

/* 移动端适配 */
@media (max-width: 768px) {
  .header-content {
    padding: 0 12px;
  }
  
  .user-info {
    padding: 4px 8px;
  }
  
  .header-menu {
    overflow-x: auto;
    justify-content: flex-start;
  }
  
  .header-menu :deep(.el-menu-item) {
    padding: 0 10px;
    height: 50px;
    line-height: 50px;
    flex-shrink: 0;
    min-width: max-content;
  }
  
  .mobile-header {
    height: 50px !important;
  }
  
  .title {
    font-size: 16px;
  }
  
  .username {
    display: none;
  }
  
  .header-left,
  .header-right {
    margin: 0 10px;
  }
  
  .header-center {
    margin: 0 10px;
  }
}

/* 平板适配 */
@media (min-width: 769px) and (max-width: 992px) {
  .header-content {
    padding: 0 16px;
  }
  
  .main-content {
    padding: 16px;
  }
  
  .header-menu :deep(.el-menu-item) {
    padding: 0 10px;
    font-size: 13px;
  }
  
  .header-left,
  .header-right {
    margin: 0 15px;
  }
  
  .header-center {
    margin: 0 15px;
  }
}

/* 大屏适配 */
@media (min-width: 993px) and (max-width: 1199px) {
  .main-content {
    padding: 20px;
  }
  
  .header-menu :deep(.el-menu-item) {
    padding: 0 12px;
  }
  
  .header-left,
  .header-right {
    margin: 0 20px;
  }
  
  .header-center {
    margin: 0 20px;
  }
}

/* 超大屏适配 */
@media (min-width: 1200px) {
  .main-content {
    padding: 24px;
  }
  
  .header-menu :deep(.el-menu-item) {
    padding: 0 15px;
  }
  
  .header-left,
  .header-right {
    margin: 0 25px;
  }
  
  .header-center {
    margin: 0 25px;
  }
}
</style>