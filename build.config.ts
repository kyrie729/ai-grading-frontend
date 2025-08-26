/**
 * 构建优化配置
 */

import type { BuildOptions } from 'vite'

/**
 * 获取构建配置
 */
export function getBuildConfig(mode: string): BuildOptions {
  const isProduction = mode === 'production'
  const isStaging = mode === 'staging'
  const isDevelopment = mode === 'development'

  return {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: isDevelopment || isStaging,
    
    // 生产环境优化
    rollupOptions: {
      output: {
        // 静态资源文件命名策略
        assetFileNames: (assetInfo) => {
          const info = assetInfo.name?.split('.') || []
          let extType = info[info.length - 1]
          
          // 根据文件类型分类
          if (/\.(mp4|webm|ogg|mp3|wav|flac|aac)(\?.*)?$/i.test(assetInfo.name || '')) {
            extType = 'media'
          } else if (/\.(png|jpe?g|gif|svg)(\?.*)?$/i.test(assetInfo.name || '')) {
            extType = 'images'
          } else if (/\.(woff2?|eot|ttf|otf)(\?.*)?$/i.test(assetInfo.name || '')) {
            extType = 'fonts'
          }
          
          return `assets/${extType}/[name]-[hash][extname]`
        },
        
        // JS文件命名
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        
        // 代码分割策略
        manualChunks: (id) => {
          // Vue核心库
          if (id.includes('vue') || id.includes('pinia') || id.includes('vue-router')) {
            return 'vue-vendor'
          }
          
          // UI组件库
          if (id.includes('element-plus') || id.includes('@element-plus')) {
            return 'ui-vendor'
          }
          
          // 图表库
          if (id.includes('echarts') || id.includes('vue-echarts')) {
            return 'chart-vendor'
          }
          
          // 工具库
          if (id.includes('axios') || id.includes('lodash') || id.includes('dayjs')) {
            return 'utils-vendor'
          }
          
          // 第三方库
          if (id.includes('node_modules')) {
            return 'vendor'
          }
        }
      },
      
      // 外部依赖配置（如果需要CDN加载）
      external: isProduction ? [] : [],
      
      // Rollup插件
      plugins: []
    },
    
    // 代码压缩配置
    minify: isProduction ? 'terser' : false,
    terserOptions: isProduction ? {
      compress: {
        // 移除console和debugger
        drop_console: true,
        drop_debugger: true,
        // 移除无用代码
        pure_funcs: ['console.log', 'console.info', 'console.debug']
      },
      mangle: {
        // 混淆变量名
        safari10: true
      },
      format: {
        // 移除注释
        comments: false
      }
    } : undefined,
    
    // 启用压缩报告
    reportCompressedSize: isProduction,
    
    // chunk大小警告限制
    chunkSizeWarningLimit: isProduction ? 500 : 1000,
    
    // 资源内联限制
    assetsInlineLimit: 4096,
    
    // CSS代码分割
    cssCodeSplit: true,
    
    // 构建目标
    target: 'es2015',
    
    // 清空输出目录
    emptyOutDir: true
  }
}

/**
 * 获取优化配置
 */
export function getOptimizeDepsConfig() {
  return {
    include: [
      'vue',
      'vue-router',
      'pinia',
      'element-plus',
      '@element-plus/icons-vue',
      'echarts',
      'vue-echarts',
      'axios'
    ],
    exclude: [
      // 排除不需要预构建的依赖
    ]
  }
}

/**
 * 获取CSS配置
 */
export function getCssConfig(mode: string) {
  const isProduction = mode === 'production'
  
  return {
    preprocessorOptions: {
      scss: {
        additionalData: `@use "@/styles/variables.scss" as *;`
      }
    },
    
    // 生产环境CSS优化
    ...(isProduction && {
      postcss: {
        plugins: [
          require('autoprefixer')({
            overrideBrowserslist: [
              '> 1%',
              'last 2 versions',
              'not dead',
              'not ie 11'
            ]
          }),
          require('cssnano')({
            preset: ['default', {
              discardComments: {
                removeAll: true
              },
              normalizeWhitespace: true,
              minifySelectors: true
            }]
          })
        ]
      }
    })
  }
}