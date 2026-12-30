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
              <span>文件上传与扫描</span>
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
            <!-- <el-menu-item index="/assignment">
              <el-icon><DocumentAdd /></el-icon>
              <span>布置作业</span>
            </el-menu-item> -->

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

.el-header {
  height: 60px;
  min-height: 60px;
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

/* 桌面端：空间不足时菜单可横向滚动，避免撑破头部 */
.header-center {
  flex: 1;
  min-width: 0;
  display: flex;
  justify-content: center;
  margin: 0 20px;
  overflow: hidden;
}

.header-menu {
  border: none;
  background-color: transparent;
  display: flex;
  flex-wrap: nowrap;
  width: auto;
  justify-content: center;
  overflow-x: auto;
  overflow-y: hidden;
}

.header-menu :deep(.el-menu-item) {
  padding: 0 12px;
  height: 60px;
  line-height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  white-space: nowrap;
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
  .main-layout {
    height: 100vh;
    height: 100dvh;
  }

  .el-header {
    height: auto;
    min-height: 0;
    padding: 0;
  }

  .mobile-header {
    height: auto !important;
  }

  /* 头部两行布局：第一行 Logo + 用户，第二行可横向滚动的菜单 */
  .header-content {
    flex-wrap: wrap;
    align-items: center;
    padding: 0;
    height: auto;
  }

  .header-left {
    order: 1;
    flex: 1;
    margin: 0;
    padding: 8px 12px;
    min-width: 0;
  }

  .header-right {
    order: 2;
    margin: 0;
    padding: 8px 8px;
  }

  .title {
    font-size: 16px;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .mobile-title {
    font-size: 16px;
  }

  .username {
    display: none;
  }

  .user-info {
    padding: 4px 6px;
  }

  .header-center {
    order: 3;
    flex: 0 0 100%;
    width: 100%;
    margin: 0;
    border-top: 1px solid #ebeef5;
  }

  .header-menu {
    width: 100%;
    overflow-x: auto;
    overflow-y: hidden;
    justify-content: flex-start;
    flex-wrap: nowrap;
    scrollbar-width: none;
    -webkit-overflow-scrolling: touch;
  }

  .header-menu::-webkit-scrollbar {
    display: none;
  }

  .header-menu :deep(.el-menu-item) {
    padding: 0 12px;
    height: 44px;
    line-height: 44px;
    flex-shrink: 0;
    font-size: 13px;
    min-width: max-content;
  }

  .header-menu :deep(.el-menu-item .el-icon) {
    margin-right: 4px;
    font-size: 15px;
  }
}

/* 平板适配 */
@media (min-width: 769px) and (max-width: 992px) {
  .header-content {
    padding: 0 8px;
  }

  .main-content {
    padding: 16px;
  }

  .title {
    font-size: 17px;
  }

  .header-menu :deep(.el-menu-item) {
    padding: 0 8px;
    font-size: 12px;
  }

  .header-menu :deep(.el-menu-item .el-icon) {
    font-size: 14px;
    margin-right: 2px;
  }

  .username {
    display: none;
  }

  .header-left,
  .header-right {
    margin: 0 8px;
  }

  .header-center {
    margin: 0 8px;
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
