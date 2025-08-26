/**
 * Service Worker for caching strategy
 */

const CACHE_NAME = 'ai-grading-v1'
const STATIC_CACHE_NAME = 'ai-grading-static-v1'

// 需要缓存的静态资源
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json'
]

// 需要缓存的API路径
const API_CACHE_PATTERNS = [
  /^\/api\/analytics/,
  /^\/api\/reports/
]

// 安装事件
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(STATIC_CACHE_NAME)
      .then(cache => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting())
  )
})

// 激活事件
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(cacheNames => {
        return Promise.all(
          cacheNames.map(cacheName => {
            if (cacheName !== CACHE_NAME && cacheName !== STATIC_CACHE_NAME) {
              return caches.delete(cacheName)
            }
          })
        )
      })
      .then(() => self.clients.claim())
  )
})

// 拦截请求
self.addEventListener('fetch', event => {
  const { request } = event
  const url = new URL(request.url)

  // 静态资源缓存策略
  if (request.destination === 'script' || 
      request.destination === 'style' || 
      request.destination === 'image') {
    event.respondWith(
      caches.match(request)
        .then(response => {
          if (response) {
            return response
          }
          return fetch(request)
            .then(response => {
              if (response.status === 200) {
                const responseClone = response.clone()
                caches.open(STATIC_CACHE_NAME)
                  .then(cache => cache.put(request, responseClone))
              }
              return response
            })
        })
    )
    return
  }

  // API缓存策略
  if (url.pathname.startsWith('/api/')) {
    // 分析数据API使用缓存优先策略
    if (API_CACHE_PATTERNS.some(pattern => pattern.test(url.pathname))) {
      event.respondWith(
        caches.match(request)
          .then(response => {
            if (response) {
              // 后台更新缓存
              fetch(request)
                .then(fetchResponse => {
                  if (fetchResponse.status === 200) {
                    caches.open(CACHE_NAME)
                      .then(cache => cache.put(request, fetchResponse.clone()))
                  }
                })
                .catch(() => {})
              return response
            }
            return fetch(request)
              .then(fetchResponse => {
                if (fetchResponse.status === 200) {
                  const responseClone = fetchResponse.clone()
                  caches.open(CACHE_NAME)
                    .then(cache => cache.put(request, responseClone))
                }
                return fetchResponse
              })
          })
      )
      return
    }
  }

  // 默认网络优先策略
  event.respondWith(fetch(request))
})