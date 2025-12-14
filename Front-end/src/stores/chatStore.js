import { defineStore } from 'pinia'
import chatService from '../api/chat'

/**
 * 聊天记录状态管理Store - 实时获取版本
 */
export const useChatStore = defineStore('chat', {
  state: () => ({
    /** 会话列表 */
    sessions: [],
    /** 当前会话ID */
    currentSessionId: null,
    /** 当前会话的实时消息列表 */
    currentMessages: [],
    /** 是否正在加载 */
    loading: false,
    /** 错误信息 */
    error: null,
    /** 轮询定时器ID */
    pollingTimer: null,
    /** 是否正在轮询 */
    isPolling: false,
    /** 基础轮询间隔（毫秒） */
    basePollingInterval: 1000,
    /** 快速轮询间隔（毫秒）- 等待AI回复时使用 */
    fastPollingInterval: 500,
    /** 当前轮询间隔 */
    currentPollingInterval: 1000,
    /** 上一次消息数量 */
    lastMessageCount: 0,
    /** 最后一条消息ID */
    lastMessageId: null,
    /** 轮询开始时间 */
    pollingStartTime: null,
    /** 轮询尝试次数 */
    pollingAttempts: 0,
    /** 最大轮询尝试次数 */
    maxPollingAttempts: 60,
    /** 是否正在等待AI回复 */
    waitingForAiResponse: false,
    /** 最后一条AI消息内容 */
    lastAiMessageContent: ''
  }),

  getters: {
    /**
     * 获取当前会话对象
     */
    currentSession: (state) => {
      if (!state.currentSessionId) return null
      return state.sessions.find(session => session.id === state.currentSessionId) || null
    }
  },

  actions: {
    /**
     * 加载所有会话
     */
    async loadSessions() {
      this.loading = true
      this.error = null
      
      try {
        const sessionsData = await chatService.getSessions()
        this.sessions = sessionsData
        return sessionsData
      } catch (error) {
        this.error = error.message || '加载会话失败'
        console.error('加载会话失败:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    /**
     * 创建新会话
     */
    async createSession() {
      this.loading = true
      this.error = null
      
      try {
        const newSession = await chatService.createSession()
        this.sessions.unshift(newSession)
        this.currentSessionId = newSession.id
        // 实时获取新会话的消息列表
        const messagesData = await chatService.getMessages(newSession.id)
        this.currentMessages = messagesData
        return newSession
      } catch (error) {
        this.error = error.message || '创建会话失败'
        console.error('创建会话失败:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    /**
     * 删除指定会话
     */
    async deleteSession(sessionId) {
      this.loading = true
      this.error = null
      
      try {
        await chatService.deleteSession(sessionId)
        // 从会话列表中移除
        this.sessions = this.sessions.filter(session => session.id !== sessionId)
        // 如果删除的是当前会话，重置当前会话ID
        if (this.currentSessionId === sessionId) {
          this.currentSessionId = this.sessions.length > 0 ? this.sessions[0].id : null
          // 实时获取新会话的消息列表
          if (this.currentSessionId) {
            const messagesData = await chatService.getMessages(this.currentSessionId)
            this.currentMessages = messagesData
          } else {
            this.currentMessages = []
          }
        }
      } catch (error) {
        this.error = error.message || '删除会话失败'
        console.error('删除会话失败:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    /**
     * 加载指定会话的消息 - 实时获取版本
     */
    async loadMessages(sessionId) {
      // 设置当前会话ID
      this.currentSessionId = sessionId

      this.loading = true
      this.error = null
      
      try {
        // 每次都从API获取最新消息，不使用缓存
        const messagesData = await chatService.getMessages(String(sessionId))
        this.currentMessages = messagesData
        return messagesData
      } catch (error) {
        this.error = error.message || '加载消息失败'
        console.error('加载消息失败:', error)
        this.currentMessages = []
        throw error
      } finally {
        this.loading = false
      }
    },

    /**
     * 开始轮询获取最新消息
     */
    startPolling(waitingForAi = false) {
      if (this.isPolling || !this.currentSessionId) {
        console.log('轮询: 跳过启动，已在轮询中或无会话ID')
        return
      }
      
      // 初始化轮询状态
      this.isPolling = true
      this.waitingForAiResponse = waitingForAi
      this.pollingStartTime = new Date()
      this.pollingAttempts = 0
      
      // 设置轮询间隔
      this.currentPollingInterval = waitingForAi ? this.fastPollingInterval : this.basePollingInterval
      
      // 记录当前状态
      this.lastMessageCount = this.currentMessages.length
      const lastMessage = this.currentMessages[this.currentMessages.length - 1]
      this.lastMessageId = lastMessage ? lastMessage.id : null
      this.lastAiMessageContent = lastMessage?.senderType === 0 ? lastMessage.content : ''
      
      console.log('轮询启动前状态: 当前消息数=' + this.lastMessageCount + 
                  ', 最后消息ID=' + this.lastMessageId + 
                  ', 最后AI消息内容=' + (this.lastAiMessageContent ? this.lastAiMessageContent.substring(0, 20) + '...' : '无'))
      
      const poll = async () => {
        this.pollingAttempts++
        console.log('轮询执行中: 第' + this.pollingAttempts + '次尝试，间隔=' + this.currentPollingInterval + 'ms')
        
        try {
          const messagesData = await chatService.getMessages(this.currentSessionId)
          console.log('轮询: 获取到' + messagesData.length + '条消息')
          
          // 检查是否有新消息或消息内容变化
          const hasNewMessages = messagesData.length > this.lastMessageCount
          const lastMessage = messagesData[messagesData.length - 1]
          const hasAiMessageContentChanged = lastMessage?.senderType === 0 && lastMessage.content !== this.lastAiMessageContent
          
          console.log('轮询: hasNewMessages=' + hasNewMessages + ', hasAiMessageContentChanged=' + hasAiMessageContentChanged)
          if (lastMessage) {
            console.log('轮询: 最后一条消息 - ID:' + lastMessage.id + 
                        ', senderType:' + lastMessage.senderType + 
                        ', 内容:' + lastMessage.content.substring(0, 30) + '...')
          }
          
          if (hasNewMessages || hasAiMessageContentChanged) {
            this.currentMessages = messagesData
            this.lastMessageCount = messagesData.length
            
            // 更新最后消息状态
            if (lastMessage) {
              this.lastMessageId = lastMessage.id
              if (lastMessage.senderType === 0) {
                this.lastAiMessageContent = lastMessage.content
                console.log('🎉 轮询: 检测到AI回复，ID=' + lastMessage.id + ', 内容:' + lastMessage.content.substring(0, 20) + '...')
                
                // 只要收到AI消息，立即停止轮询
                this.stopPolling()
                return
              } else {
                console.log('轮询: 检测到用户消息，继续轮询')
              }
            }
          } else if (this.waitingForAiResponse) {
            // 等待AI回复但没有新消息
            console.log('轮询: 等待AI回复中... 第' + this.pollingAttempts + '/' + this.maxPollingAttempts + '次尝试')
            
            // 检查是否超过最大尝试次数
            if (this.pollingAttempts >= this.maxPollingAttempts) {
              console.log('⏰ 轮询: 超过最大尝试次数，停止轮询')
              this.stopPolling()
              return
            }
          }
          
        } catch (error) {
          console.error('轮询获取消息失败:', error)
          
          // 错误时降低轮询频率
          this.adjustPollingInterval(false)
        }
      }
      
      // 立即执行一次轮询
      poll()
      
      // 设置定时器
      this.pollingTimer = setInterval(poll, this.currentPollingInterval)
      
      console.log('🔄 轮询已启动，间隔:', this.currentPollingInterval, 'ms，等待AI回复:', waitingForAi)
    },
    
    /**
     * 调整轮询间隔
     */
    adjustPollingInterval(fastMode) {
      const newInterval = fastMode ? this.fastPollingInterval : this.basePollingInterval
      
      if (newInterval !== this.currentPollingInterval) {
        this.currentPollingInterval = newInterval
        
        // 重启定时器以应用新间隔
        if (this.pollingTimer) {
          clearInterval(this.pollingTimer)
          this.pollingTimer = setInterval(async () => {
            await this.checkForNewMessages()
          }, this.currentPollingInterval)
          
          console.log('轮询间隔已调整为:', this.currentPollingInterval, 'ms')
        }
      }
    },
    
    /**
     * 检查AI回复是否完成
     */
    isAiResponseComplete(aiMessage) {
      if (!aiMessage || aiMessage.senderType !== 0) return false
      
      // 简化判断逻辑：只要收到AI消息就认为回复完成
      // 用户需求：AI回复后就停止GET请求
      return true
    },
    
    /**
     * 停止轮询
     */
    stopPolling() {
      if (this.pollingTimer) {
        clearInterval(this.pollingTimer)
        this.pollingTimer = null
        this.isPolling = false
        console.log('轮询已停止')
      }
    },
    
    /**
     * 发送消息 - 智能轮询版本
     */
    async sendMessage(sessionId, content) {
      // 确保sessionId是字符串类型
      const strSessionId = String(sessionId)
      
      this.loading = true
      this.error = null
      
      try {
        // 更新会话列表的时间
        const updatedSessions = [...this.sessions]
        const sessionIndex = updatedSessions.findIndex(s => s.id == strSessionId) // 使用==进行类型无关比较
        if (sessionIndex !== -1) {
          updatedSessions[sessionIndex] = {
            ...updatedSessions[sessionIndex],
            updatedAt: new Date()
          }
          this.sessions = updatedSessions
        }

        // 创建临时用户消息对象
        const tempUserMessage = {
          id: Date.now(), // 使用时间戳作为临时ID
          sessionId: strSessionId,
          senderType: 1, // 1表示用户
          content: content,
          contentType: 'text',
          createdAt: new Date()
        }

        // 先在前端添加用户消息（即时显示）
        this.currentMessages = [...this.currentMessages, tempUserMessage]
        this.lastMessageCount = this.currentMessages.length
        this.lastMessageId = tempUserMessage.id

        console.log('📤 发送消息: sessionId=' + strSessionId + ', 内容:' + content.substring(0, 20) + '...')
        // 调用后端API发送消息
        const messagesData = await chatService.sendMessage(strSessionId, content)
        
        // 更新最后消息状态 - 使用临时消息的状态
        this.lastMessageId = tempUserMessage.id
        this.lastAiMessageContent = ''
        
        // 启动轮询，等待AI回复
        console.log('🚀 启动轮询等待AI回复')
        this.startPolling(true)  // 参数true表示正在等待AI回复
        
        return messagesData
      } catch (error) {
        // 直接记录并抛出所有错误，方便调试
        this.error = error.message || '发送消息失败'
        console.error('发送消息失败:', error)
        console.error('错误详情:', error.response ? error.response.data : error)
        
        // 即使发送失败，也尝试获取最新消息列表
        try {
          const messagesData = await chatService.getMessages(strSessionId)
          this.currentMessages = messagesData
          this.lastMessageCount = messagesData.length
        } catch (getError) {
          console.error('获取最新消息失败:', getError)
        }
        
        throw error
      } finally {
        this.loading = false
      }
    },

    /**
     * 设置当前会话
     */
    async setCurrentSession(sessionId) {
      this.currentSessionId = sessionId
      // 实时获取消息列表
      if (sessionId) {
        await this.loadMessages(sessionId)
      } else {
        this.currentMessages = []
      }
    },

    /**
     * 实时刷新当前会话的消息列表
     */
    async refreshCurrentMessages() {
      if (!this.currentSessionId) return []
      
      try {
        const messagesData = await chatService.getMessages(this.currentSessionId)
        this.currentMessages = messagesData
        this.lastMessageCount = messagesData.length
        
        // 更新最后消息状态
        const lastMessage = messagesData[messagesData.length - 1]
        if (lastMessage) {
          this.lastMessageId = lastMessage.id
          if (lastMessage.senderType === 0) {
            this.lastAiMessageContent = lastMessage.content
          }
        }
        
        return messagesData
      } catch (error) {
        console.error('刷新消息失败:', error)
        return this.currentMessages
      }
    },
    
    /**
     * 检查是否有新消息
     */
    async checkForNewMessages() {
      if (!this.currentSessionId) return false
      
      try {
        const messagesData = await chatService.getMessages(this.currentSessionId)
        const lastMessage = messagesData[messagesData.length - 1]
        
        // 检查是否有新消息或AI消息内容变化
        const hasNewMessages = messagesData.length > this.lastMessageCount
        const hasAiMessageContentChanged = lastMessage?.senderType === 0 && lastMessage.content !== this.lastAiMessageContent
        
        if (hasNewMessages || hasAiMessageContentChanged) {
          this.currentMessages = messagesData
          this.lastMessageCount = messagesData.length
          
          // 更新最后消息状态
          if (lastMessage) {
            this.lastMessageId = lastMessage.id
            if (lastMessage.senderType === 0) {
              this.lastAiMessageContent = lastMessage.content
              console.log('checkForNewMessages: 检测到AI消息内容更新:', lastMessage.content.substring(0, 20) + '...')
              
              // 只要检测到AI消息，立即停止轮询
              this.stopPolling()
            }
          }
          
          return true
        }
        
        return false
      } catch (error) {
        console.error('检查新消息失败:', error)
        return false
      }
    }
  }
})