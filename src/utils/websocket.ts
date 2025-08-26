/**
 * WebSocket实时通信工具
 */

import { ref, onUnmounted } from 'vue'
import type { Ref } from 'vue'

// WebSocket连接状态
export enum WebSocketStatus {
  CONNECTING = 'connecting',
  CONNECTED = 'connected',
  DISCONNECTED = 'disconnected',
  ERROR = 'error'
}

// WebSocket消息类型
export interface WebSocketMessage<T = any> {
  type: string
  data: T
  timestamp: number
  id?: string
}

// WebSocket配置
export interface WebSocketConfig {
  url: string
  protocols?: string[]
  reconnectInterval?: number
  maxReconnectAttempts?: number
  heartbeatInterval?: number
  onOpen?: (event: Event) => void
  onClose?: (event: CloseEvent) => void
  onError?: (event: Event) => void
  onMessage?: (message: WebSocketMessage) => void
}

// WebSocket客户端类
export class WebSocketClient {
  private ws: WebSocket | null = null
  private config: WebSocketConfig
  private reconnectAttempts = 0
  private heartbeatTimer: number | null = null
  private reconnectTimer: number | null = null
  
  public status: Ref<WebSocketStatus> = ref(WebSocketStatus.DISCONNECTED)
  public lastError: Ref<string | null> = ref(null)
  
  private messageHandlers = new Map<string, Array<(data: any) => void>>()

  constructor(config: WebSocketConfig) {
    this.config = {
      reconnectInterval: 5000,
      maxReconnectAttempts: 5,
      heartbeatInterval: 30000,
      ...config
    }
  }

  // 连接WebSocket
  connect(): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      return
    }

    this.status.value = WebSocketStatus.CONNECTING
    this.lastError.value = null

    try {
      this.ws = new WebSocket(this.config.url, this.config.protocols)
      this.setupEventListeners()
    } catch (error) {
      this.handleError(error as Error)
    }
  }

  // 断开连接
  disconnect(): void {
    this.clearTimers()
    
    if (this.ws) {
      this.ws.close(1000, 'Manual disconnect')
      this.ws = null
    }
    
    this.status.value = WebSocketStatus.DISCONNECTED
    this.reconnectAttempts = 0
  }

  // 发送消息
  send<T = any>(type: string, data: T): void {
    if (this.ws?.readyState !== WebSocket.OPEN) {
      throw new Error('WebSocket is not connected')
    }

    const message: WebSocketMessage<T> = {
      type,
      data,
      timestamp: Date.now(),
      id: this.generateMessageId()
    }

    this.ws.send(JSON.stringify(message))
  }

  // 订阅消息类型
  on<T = any>(type: string, handler: (data: T) => void): () => void {
    if (!this.messageHandlers.has(type)) {
      this.messageHandlers.set(type, [])
    }
    
    this.messageHandlers.get(type)!.push(handler)
    
    // 返回取消订阅函数
    return () => {
      const handlers = this.messageHandlers.get(type)
      if (handlers) {
        const index = handlers.indexOf(handler)
        if (index > -1) {
          handlers.splice(index, 1)
        }
      }
    }
  }

  // 取消订阅
  off(type: string, handler?: (data: any) => void): void {
    if (!handler) {
      this.messageHandlers.delete(type)
      return
    }

    const handlers = this.messageHandlers.get(type)
    if (handlers) {
      const index = handlers.indexOf(handler)
      if (index > -1) {
        handlers.splice(index, 1)
      }
    }
  }

  // 设置事件监听器
  private setupEventListeners(): void {
    if (!this.ws) return

    this.ws.onopen = (event) => {
      this.status.value = WebSocketStatus.CONNECTED
      this.reconnectAttempts = 0
      this.startHeartbeat()
      this.config.onOpen?.(event)
    }

    this.ws.onclose = (event) => {
      this.status.value = WebSocketStatus.DISCONNECTED
      this.clearTimers()
      this.config.onClose?.(event)
      
      // 自动重连
      if (event.code !== 1000 && this.shouldReconnect()) {
        this.scheduleReconnect()
      }
    }

    this.ws.onerror = (event) => {
      this.status.value = WebSocketStatus.ERROR
      this.handleError(new Error('WebSocket connection error'))
      this.config.onError?.(event)
    }

    this.ws.onmessage = (event) => {
      try {
        const message: WebSocketMessage = JSON.parse(event.data)
        this.handleMessage(message)
        this.config.onMessage?.(message)
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error)
      }
    }
  }

  // 处理消息
  private handleMessage(message: WebSocketMessage): void {
    const handlers = this.messageHandlers.get(message.type)
    if (handlers) {
      handlers.forEach(handler => {
        try {
          handler(message.data)
        } catch (error) {
          console.error(`Error handling message type ${message.type}:`, error)
        }
      })
    }
  }

  // 开始心跳
  private startHeartbeat(): void {
    if (this.config.heartbeatInterval && this.config.heartbeatInterval > 0) {
      this.heartbeatTimer = window.setInterval(() => {
        if (this.ws?.readyState === WebSocket.OPEN) {
          this.send('ping', { timestamp: Date.now() })
        }
      }, this.config.heartbeatInterval)
    }
  }

  // 清除定时器
  private clearTimers(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer)
      this.heartbeatTimer = null
    }
    
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
  }

  // 是否应该重连
  private shouldReconnect(): boolean {
    return this.reconnectAttempts < (this.config.maxReconnectAttempts || 5)
  }

  // 安排重连
  private scheduleReconnect(): void {
    this.reconnectAttempts++
    this.reconnectTimer = window.setTimeout(() => {
      console.log(`Attempting to reconnect (${this.reconnectAttempts}/${this.config.maxReconnectAttempts})`)
      this.connect()
    }, this.config.reconnectInterval)
  }

  // 处理错误
  private handleError(error: Error): void {
    this.lastError.value = error.message
    console.error('WebSocket error:', error)
  }

  // 生成消息ID
  private generateMessageId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }
}

// 创建WebSocket连接的组合式函数
export function useWebSocket(config: WebSocketConfig) {
  const client = new WebSocketClient(config)
  
  // 组件卸载时自动断开连接
  onUnmounted(() => {
    client.disconnect()
  })
  
  return {
    client,
    status: client.status,
    lastError: client.lastError,
    connect: () => client.connect(),
    disconnect: () => client.disconnect(),
    send: client.send.bind(client),
    on: client.on.bind(client),
    off: client.off.bind(client)
  }
}

// 批改进度WebSocket连接
export function useGradingWebSocket(assignmentId: string) {
  const wsUrl = `${import.meta.env.VITE_WS_BASE_URL || 'ws://localhost:3000'}/grading/${assignmentId}`
  
  return useWebSocket({
    url: wsUrl,
    reconnectInterval: 3000,
    maxReconnectAttempts: 10,
    heartbeatInterval: 30000
  })
}