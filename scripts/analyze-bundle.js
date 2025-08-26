/**
 * Bundle分析脚本
 */

import { build } from 'vite'
import { visualizer } from 'rollup-plugin-visualizer'
import { fileURLToPath, URL } from 'node:url'

async function analyzeBuild() {
  console.log('开始构建和分析...')
  
  try {
    await build({
      plugins: [
        visualizer({
          filename: 'dist/stats.html',
          open: true,
          gzipSize: true,
          brotliSize: true,
          template: 'treemap' // 可选: sunburst, treemap, network
        })
      ],
      resolve: {
        alias: {
          '@': fileURLToPath(new URL('../src', import.meta.url))
        }
      },
      build: {
        rollupOptions: {
          output: {
            manualChunks: {
              'vue-vendor': ['vue', 'vue-router', 'pinia'],
              'ui-vendor': ['element-plus', '@element-plus/icons-vue'],
              'chart-vendor': ['echarts', 'vue-echarts'],
              'utils-vendor': ['axios']
            }
          }
        }
      }
    })
    
    console.log('构建完成！分析报告已生成到 dist/stats.html')
  } catch (error) {
    console.error('构建失败:', error)
    process.exit(1)
  }
}

analyzeBuild()