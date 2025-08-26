import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

import App from './App.vue'
import router from './router'
import { errorHandler } from './utils/errorHandler'

const app = createApp(App)

// 注册Element Plus图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

// 配置全局错误处理
app.config.errorHandler = (error, instance, info) => {
  errorHandler.handleError(error as Error, {
    level: 'error' as any,
    showNotification: true,
    customMessage: '应用程序遇到错误，请稍后重试'
  })
}

app.use(createPinia())
app.use(router)
app.use(ElementPlus)

app.mount('#app')
