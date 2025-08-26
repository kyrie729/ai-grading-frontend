/**
 * CDN配置工具
 */

// CDN基础URL
const CDN_BASE_URL = import.meta.env.VITE_CDN_BASE_URL || ''

/**
 * 获取CDN资源URL
 * @param path 资源路径
 * @returns 完整的CDN URL
 */
export function getCdnUrl(path: string): string {
  if (!CDN_BASE_URL) {
    return path
  }
  
  // 确保路径以/开头
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  
  return `${CDN_BASE_URL}${normalizedPath}`
}

/**
 * 获取静态资源URL
 * @param path 资源路径
 * @returns 静态资源URL
 */
export function getAssetUrl(path: string): string {
  // 开发环境直接返回路径
  if (import.meta.env.DEV) {
    return path
  }
  
  return getCdnUrl(`/assets/${path}`)
}

/**
 * 获取图片资源URL
 * @param path 图片路径
 * @returns 图片URL
 */
export function getImageUrl(path: string): string {
  return getAssetUrl(`images/${path}`)
}

/**
 * 预加载CDN资源
 * @param urls 资源URL列表
 */
export function preloadCdnResources(urls: string[]): void {
  urls.forEach(url => {
    const link = document.createElement('link')
    link.rel = 'preload'
    link.href = getCdnUrl(url)
    link.as = 'fetch'
    link.crossOrigin = 'anonymous'
    document.head.appendChild(link)
  })
}

/**
 * 设置资源缓存策略
 */
export function setupCacheStrategy(): void {
  // 设置静态资源缓存
  if ('serviceWorker' in navigator && import.meta.env.PROD) {
    navigator.serviceWorker.register('/sw.js').catch(error => {
      console.warn('Service Worker registration failed:', error)
    })
  }
}