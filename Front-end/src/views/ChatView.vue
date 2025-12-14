<template>
  <Layout :userInfo="userStore.userInfo">
    <div class="chat-container">
      <!-- 会话列表 -->
      <div class="session-list">
        <div class="session-header">
          <h2 class="session-list-title">会话列表</h2>
          <el-button type="primary" size="small" @click="createNewSession" class="new-session-btn">
            <el-icon><Plus /></el-icon> 新建会话
          </el-button>
        </div>
        <el-scrollbar class="session-scrollbar">
          <div 
            v-for="session in sessions" 
            :key="session.id"
            :class="{
              'session-item': true,
              'active': String(currentSessionId) === String(session.id),
              'new-session': session.title === '新会话'
            }"
            @click="selectSession(session.id)"
          >
            <div class="session-avatar">
              <el-avatar :size="48" src="https://cube.elemecdn.com/9/c2/f0ee8a3c7c9638a54940382568c9dpng.png" />
            </div>
            <div class="session-info">
              <div class="session-title-row">
                <div class="session-title">{{ session.title }}</div>
                <div class="session-time">{{ formatTime(session.updatedAt || session.createdAt) }}</div>
              </div>
              <div class="session-preview">
                <el-icon v-if="session.unreadCount > 0"><Bell /></el-icon>
                <span class="session-last-message">{{ getLastMessagePreview(session) }}</span>
              </div>
            </div>
          </div>
        </el-scrollbar>
      </div>

      <!-- 聊天区域 -->
      <div class="chat-area" v-if="currentSessionId">
        <!-- 聊天头部 -->
        <div class="chat-header">
          <div class="header-content">
            <div class="header-left">
              <div class="chat-avatar">
                <el-avatar :size="40" src="https://cube.elemecdn.com/9/c2/f0ee8a3c7c9638a54940382568c9dpng.png" />
              </div>
              <div class="chat-info">
                <h2 class="chat-title">{{ currentSession?.title || '新会话' }}</h2>
                <div class="chat-status">在线</div>
              </div>
            </div>
            <div class="header-actions">
              <el-button type="danger" size="small" @click="deleteCurrentSession" class="delete-btn">
                <el-icon><Delete /></el-icon> 删除会话
              </el-button>
            </div>
          </div>
        </div>

        <!-- 消息列表 -->
        <el-scrollbar class="message-list" ref="messageScrollbar">
          <div class="message-day-divider" v-if="messages.length > 0">
            <span class="day-text">今天</span>
          </div>
          <div v-for="message in messages" :key="message.id" :class="['message-item', message.senderType === 1 ? 'user-message' : 'ai-message']">
            <div class="message-avatar">
              <el-avatar :size="40" :src="message.senderType === 1 ? userAvatar : aiAvatar" />
            </div>
            <div class="message-content-wrapper">
              <div class="message-content">
                <div class="message-text">{{ message.content }}</div>
                <div class="message-time">{{ formatTime(message.createdAt) }}</div>
              </div>
            </div>
          </div>
          <div class="typing-indicator" v-if="sending">
            <div class="typing-dots">
              <span class="dot"></span>
              <span class="dot"></span>
              <span class="dot"></span>
            </div>
            <span class="typing-text">AI正在回复...</span>
          </div>
        </el-scrollbar>

        <!-- 输入区域 -->
        <div class="input-area">
          <div class="input-toolbar">
            <el-button type="text" size="large" class="input-tool-btn">
              <el-icon><Comment /></el-icon>
            </el-button>
            <el-button type="text" size="large" class="input-tool-btn">
              <el-icon><Picture /></el-icon>
            </el-button>
            <el-button type="text" size="large" class="input-tool-btn">
              <el-icon><Document /></el-icon>
            </el-button>
          </div>
          <div class="input-main">
            <el-input
              v-model="inputMessage"
              type="textarea"
              :rows="3"
              placeholder="请输入您的问题..."
              @keyup.enter="sendMessage"
              @keydown.ctrl.enter.prevent="handleCtrlEnter"
              resize="none"
              class="message-input"
            ></el-input>
            <el-button type="primary" @click="sendMessage" :loading="sending" size="large" class="send-button">
              <el-icon><ArrowRight /></el-icon>
            </el-button>
          </div>
          <div class="input-tips">
            <span>Enter 发送，Ctrl+Enter 换行</span>
          </div>
        </div>
      </div>

      <!-- 无会话提示 -->
      <div class="no-session" v-else>
        <div class="welcome-container">
          <div class="welcome-icon">
            <el-icon><ChatDotRound /></el-icon>
          </div>
          <h3 class="welcome-title">欢迎使用心理咨询助手</h3>
          <p class="welcome-text">点击左侧按钮创建新会话，开始与AI助手交流</p>
          <el-button type="primary" @click="createNewSession" class="start-btn">
            <el-icon><Plus /></el-icon> 开始会话
          </el-button>
        </div>
      </div>
    </div>
  </Layout>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import { ElMessage, ElScrollbar, ElButton, ElInput, ElAvatar } from 'element-plus'
import { Plus, Delete, ArrowRight, Comment, Picture, Document, Bell, ChatDotRound } from '@element-plus/icons-vue'
import Layout from '../components/Layout.vue'
import { useUserStore } from '../stores/userStore'
import { useChatStore } from '../stores/chatStore'

const userStore = useUserStore()
const chatStore = useChatStore()

// 状态管理
const inputMessage = ref('')
const sending = ref(false)
const messageScrollbar = ref(null)
const messages = computed(() => chatStore.currentMessages)
const sessions = computed(() => chatStore.sessions)
const currentSessionId = computed(() => chatStore.currentSessionId)
const currentSession = computed(() => chatStore.currentSession)

// 头像配置
const userAvatar = 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png'
const aiAvatar = 'https://cube.elemecdn.com/9/c2/f0ee8a3c7c9638a54940382568c9dpng.png'

// 当前会话通过chatStore获取

// 格式化时间 - 兼容不同浏览器版本
const formatTime = (time) => {
  if (!time) return ''
  
  try {
    let date = new Date(time)
    
    // 检查是否为有效日期
    if (isNaN(date.getTime())) {
      return ''
    }
    
    // 安全地处理时区：确保日期使用正确的时区显示
    // 使用toLocaleString方法自动处理时区转换，添加try-catch确保兼容性
    const now = new Date()
    const diff = now - date
    
    if (diff < 60000) { // 1分钟内
      return '刚刚'
    } else if (diff < 3600000) { // 1小时内
      return `${Math.floor(diff / 60000)}分钟前`
    } else if (diff < 86400000) { // 1天内
      try {
        // 尝试使用带时区的方法
        return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
      } catch (e) {
        // 兼容处理
        return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
      }
    } else {
      try {
        // 尝试使用带时区的方法
        return date.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
      } catch (e) {
        // 兼容处理
        return `${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getDate().toString().padStart(2, '0')} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
      }
    }
  } catch (error) {
    console.error('时间格式化错误:', error)
    return ''
  }
}

// 获取最后一条消息预览
const getLastMessagePreview = (session) => {
  // 简单实现，实际应该从API获取
  return session.title === '新会话' ? '开始新的对话' : '点击查看更多消息'
}

// 创建新会话
const createNewSession = async () => {
  try {
    const newSession = await chatStore.createSession()
    ElMessage.success('会话创建成功')
  } catch (error) {
    console.error('创建会话失败:', error)
    ElMessage.error('创建会话失败，请稍后重试')
  }
}

// 选择会话
const selectSession = async (sessionId) => {
  await chatStore.loadMessages(sessionId)
}

// 删除当前会话
const deleteCurrentSession = async () => {
  if (!currentSessionId.value) return
  
  try {
    await chatStore.deleteSession(currentSessionId.value)
    ElMessage.success('会话删除成功')
  } catch (error) {
    console.error('删除会话失败:', error)
    ElMessage.error('删除会话失败，请稍后重试')
  }
}

// 加载会话列表
const loadSessions = async () => {
  try {
    const sessionsData = await chatStore.loadSessions()
    // 如果有会话，默认选择第一个
    if (sessionsData.length > 0 && !currentSessionId.value) {
      await chatStore.loadMessages(sessionsData[0].id)
    }
  } catch (error) {
    console.error('加载会话列表失败:', error)
    
    // 检查是否是认证错误（401或403状态码）
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      ElMessage.error('登录已过期，请重新登录')
      
      // 清除用户信息
      userStore.clearUserInfo()
      
      // 重定向到登录页
      setTimeout(() => {
        window.location.href = '/'
      }, 1500)
    } else {
      ElMessage.error('加载会话列表失败，请稍后重试')
    }
  }
}

// 加载消息（通过store调用）
const loadMessages = async (sessionId) => {
  try {
    await chatStore.loadMessages(sessionId)
    // 滚动到底部
    setTimeout(() => {
      if (messageScrollbar.value?.wrapRef) {
        messageScrollbar.value.wrapRef.scrollTop = messageScrollbar.value.wrapRef.scrollHeight
      }
    }, 100)
  } catch (error) {
    console.error('加载消息失败:', error)
    ElMessage.error('加载消息失败，请稍后重试')
  }
}

// 发送消息
const sendMessage = async () => {
  if (!inputMessage.value.trim() || !currentSessionId.value || sending.value) return
  
  console.log('准备发送消息，当前会话ID:', currentSessionId.value)
  const content = inputMessage.value.trim()
  inputMessage.value = ''
  
  // 消息将在chatStore.sendMessage中自动添加
  
  sending.value = true
  
  try {
    // 发送消息到服务器
    console.log('调用chatService.sendMessage，参数:', currentSessionId.value, content)
    await chatStore.sendMessage(currentSessionId.value, content)
    
    // 滚动到底部
    setTimeout(() => {
      if (messageScrollbar.value?.wrapRef) {
        messageScrollbar.value.wrapRef.scrollTop = messageScrollbar.value.wrapRef.scrollHeight
      }
    }, 100)
  } catch (error) {
    console.error('发送消息失败:', error)
    ElMessage.error('发送消息失败，请稍后重试')
  } finally {
    sending.value = false
  }
}

// 处理Ctrl+Enter换行
const handleCtrlEnter = () => {
  inputMessage.value += '\n'
}

// 监听消息变化，自动滚动到底部
watch(messages, () => {
  setTimeout(() => {
    if (messageScrollbar.value?.wrapRef) {
      messageScrollbar.value.wrapRef.scrollTop = messageScrollbar.value.wrapRef.scrollHeight
    }
  }, 100)
}, { deep: true })

// 初始化
onMounted(async () => {
  console.log('对话中心页面已加载')
  // 确保用户信息已初始化
  if (!userStore.initialized) {
    await userStore.initializeUserInfo()
  }
  // 加载会话列表
  await loadSessions()
})
</script>

<style scoped>
/* 全局样式重置 */
:deep(*) {
  box-sizing: border-box;
}

/* 整体容器 */
.chat-container {
  display: flex;
  height: 100%; /* 设置聊天容器高度为视口高度 */
  width: 100%;
  overflow: hidden;
  background-color: #f5f5f5;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif;
}

/* 会话列表 */
.session-list {
  width: 250px; /* 缩小会话列表宽度 */
  height: 100%;
  background-color: #fff;
  border-right: 1px solid #e0e0e0;
  display: flex;
  flex-direction: column;
  flex-shrink: 0; /* 防止被压缩 */
}

.session-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #e0e0e0;
  background-color: #fff;
}

.session-list-title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.new-session-btn {
  border-radius: 18px;
  padding: 6px 16px;
  background-color: #07c160;
  border: none;
  transition: all 0.2s ease;
}

.new-session-btn:hover {
  background-color: #06b356;
  transform: scale(1.05);
}

.session-scrollbar {
  flex: 1;
  overflow-y: auto;
}

.session-item {
  display: flex;
  align-items: flex-start;
  padding: 12px 20px;
  cursor: pointer;
  transition: background-color 0.2s ease;
  border-bottom: 1px solid #f5f5f5;
}

.session-item:hover {
  background-color: #f8f8f8;
}

.session-item.active {
  background-color: #6b7280;
  color: white;
  transition: all 0.3s ease;
}

/* 选中的新会话特殊样式 */
.session-item.active.new-session {
  background-color: #6b7280;
  border-left: 4px solid #ff9a3c;
  color: white;
}

.session-item.active.new-session .session-title {
  color: #ff9a3c;
}

.session-item.active.new-session .session-time {
  color: #e2e8f0;
}

.session-avatar {
  margin-right: 12px;
  flex-shrink: 0;
}

.session-info {
  flex: 1;
  min-width: 0;
}

.session-title-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.session-title {
  font-size: 16px;
  font-weight: 500;
  color: #132144;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.session-item.active .session-title {
  color: white;
  font-weight: 600;
}

.session-time {
  font-size: 12px;
  color: #8a8c93;
}

.session-item.active .session-time {
  color: #e2e8f0;
}

.session-preview {
  display: flex;
  align-items: center;
  gap: 6px;
}

.session-preview :deep(.el-icon) {
  font-size: 14px;
  color: #ff9a3c;
}

.session-last-message {
  font-size: 14px;
  color: #8a8c93;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.session-item.active .session-last-message {
  color: #cbd5e0;
}

/* 聊天区域 */
.chat-area {
  flex: 1;
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: #f0f2f5;
}

/* 聊天头部 */
.chat-header {
  background-color: #fff;
  border-bottom: 1px solid #e0e0e0;
  padding: 12px 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.chat-avatar :deep(.el-avatar) {
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.chat-info {
  display: flex;
  flex-direction: column;
}

.chat-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.chat-status {
  font-size: 12px;
  color: #07c160;
}

.delete-btn {
  border-radius: 16px;
  padding: 4px 12px;
  font-size: 12px;
}

/* 消息列表 */
.message-list {
  flex: 1;
  overflow: auto;
  padding: 20px;
  background-color: #f0f2f5;
  /* 使用纯色背景替代外部微信图片，避免ERR_BLOCKED_BY_ORB错误 */
}

.message-day-divider {
  text-align: center;
  margin: 20px 0;
}

.day-text {
  background-color: rgba(255, 255, 255, 0.7);
  color: #666;
  padding: 4px 12px;
  border-radius: 10px;
  font-size: 12px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.message-item {
  display: flex;
  margin-bottom: 16px;
  animation: messageSlideIn 0.3s ease-out;
}

@keyframes messageSlideIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.user-message {
  justify-content: flex-end;
}

.ai-message {
  justify-content: flex-start;
}

.message-avatar {
  margin: 0 12px;
  flex-shrink: 0;
}

.message-avatar :deep(.el-avatar) {
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
}

.message-content-wrapper {
  max-width: 70%;
}

.message-content {
  position: relative;
  display: flex;
  flex-direction: column;
}

.message-text {
  padding: 10px 14px;
  border-radius: 18px;
  line-height: 1.6;
  word-break: break-word;
  font-size: 15px;
  max-width: 100%;
}

.user-message .message-text {
  background-color: #07c160;
  color: white;
  border-bottom-right-radius: 4px;
  align-self: flex-end;
}

.ai-message .message-text {
  background-color: white;
  color: #333;
  border-bottom-left-radius: 4px;
  align-self: flex-start;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.message-time {
  font-size: 11px;
  color: #999;
  margin-top: 4px;
  padding: 0 8px;
}

.user-message .message-time {
  text-align: right;
}

.ai-message .message-time {
  text-align: left;
}

/* 打字指示器 */
.typing-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  background-color: white;
  border-radius: 18px;
  border-bottom-left-radius: 4px;
  margin-left: 64px;
  margin-bottom: 16px;
  box-shadow: 0 1px 3px rgba(13, 26, 75, 0.12);
  border: 1px solid #e6e8f0;
}

.typing-dots {
  display: flex;
  gap: 4px;
}

.typing-dots .dot {
  width: 6px;
  height: 6px;
  background-color: #8a8c93;
  border-radius: 50%;
  animation: typingPulse 1.4s infinite ease-in-out;
}

.typing-dots .dot:nth-child(1) {
  animation-delay: -0.32s;
}

.typing-dots .dot:nth-child(2) {
  animation-delay: -0.16s;
}

@keyframes typingPulse {
  0%, 80%, 100% {
    transform: scale(0);
  }
  40% {
    transform: scale(1);
  }
}

.typing-text {
  font-size: 14px;
  color: #4e5166;
}

/* 输入区域 */
.input-area {
  background-color: #fff;
  border-top: 1px solid #e6e8f0;
  padding: 12px 20px;
}

.input-toolbar {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}

.input-tool-btn {
  color: #4e5166;
  font-size: 20px;
  padding: 4px;
}

.input-tool-btn:hover {
  color: #132144;
}

.input-main {
  display: flex;
  gap: 12px;
  align-items: flex-end;
}

.message-input {
  flex: 1;
  border-radius: 20px;
  border: 1px solid #e0e0e0;
  padding: 8px 16px;
}

.message-input :deep(.el-textarea__inner) {
  border: none;
  resize: none;
  min-height: 40px;
  max-height: 120px;
  font-size: 14px;
  line-height: 1.5;
  padding: 10px 16px;
}

.message-input :deep(.el-textarea__inner:focus) {
  box-shadow: none;
}

.send-button {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  padding: 0;
  background-color: #07c160;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.send-button:hover {
  background-color: #06b356;
  transform: scale(1.05);
}

.send-button:disabled {
  background-color: #c9c9c9;
}

.input-tips {
  text-align: center;
  margin-top: 8px;
}

.input-tips span {
  font-size: 12px;
  color: #999;
}

/* 无会话提示 */
.no-session {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f9fafc;
}

.welcome-container {
  text-align: center;
  padding: 60px 40px;
}

.welcome-icon {
  font-size: 80px;
  color: #e6e8f0;
  margin-bottom: 20px;
}

.welcome-title {
  font-size: 24px;
  font-weight: 600;
  color: #132144;
  margin: 0 0 12px 0;
}

.welcome-text {
  font-size: 16px;
  color: #4e5166;
  margin: 0 0 32px 0;
  line-height: 1.5;
}

.start-btn {
  border-radius: 24px;
  padding: 10px 32px;
  font-size: 16px;
  background-color: #377dff;
  border: none;
  transition: all 0.2s ease;
}

.start-btn:hover {
  background-color: #2a63d4;
  transform: scale(1.05);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .chat-container {
    flex-direction: column;
  }

  .session-list {
    width: 100%;
    height: 200px;
    border-right: none;
    border-bottom: 1px solid #e0e0e0;
  }

  .chat-area {
    height: calc(100vh - 264px);
  }

  .message-content-wrapper {
    max-width: 85%;
  }
}
</style>