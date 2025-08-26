import { createRouter, createWebHistory } from 'vue-router'
import { ROUTES } from '@/utils/constants'
import StatisticsPage from '@/pages/StatisticsPage.vue'
import StudentDetailPage from '@/pages/StudentDetailPage.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: ROUTES.HOME,
      name: 'Home',
      redirect: ROUTES.UPLOAD,
    },
    {
      path: ROUTES.UPLOAD,
      name: 'Upload',
      component: () => import('../pages/UploadPage.vue'),
      meta: {
        title: '批量上传',
      },
    },
    {
      path: ROUTES.GRADING,
      name: 'Grading',
      component: () => import('../pages/GradingPage.vue'),
      meta: {
        title: 'AI批改',
      },
    },
    {
      path: ROUTES.REPORT,
      name: 'Report',
      component: () => import('../pages/ReportPage.vue'),
      meta: {
        title: '报告导出',
      },
    },
    {
      path: ROUTES.ANALYTICS,
      name: 'Analytics',
      component: () => import('../pages/AnalyticsPage.vue'),
      meta: {
        title: '数据分析',
      },
    },
    {
      path: '/scan',
      name: 'Scan',
      component: () => import('../pages/ScanPage.vue'),
      meta: {
        title: '扫描上传',
      },
    },
    {
      path: '/statistics',
      name: 'Statistics',
      component: StatisticsPage, // 使用直接导入的组件
      meta: {
        title: '统计分析',
      },
    },
    {
      path: '/student-detail/:name',
      name: 'StudentDetail',
      component: StudentDetailPage,
      meta: {
        title: '学生详情',
      },
    },
    {
      path: ROUTES.SUGGESTIONS,
      name: 'Suggestions',
      component: () => import('../pages/SuggestionsPage.vue'),
      meta: {
        title: '智能建议',
      },
    },
    {
      path: ROUTES.ASSIGNMENT,
      name: 'Assignment',
      component: () => import('../pages/AssignmentPage.vue'),
      meta: {
        title: '布置作业',
      },
    }
  ],
})

// 路由守卫
router.beforeEach((to, from, next) => {
  if (to.meta?.title) {
    document.title = `${to.meta.title} - ${import.meta.env.VITE_APP_TITLE || 'AI批阅系统'}`
  }
  next()
})

export default router