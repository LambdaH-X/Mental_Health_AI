<template>
  <Layout :userInfo="userStore.userInfo">
    <div class="home-container">
      <div class="welcome-message">
        <h1 class="welcome-title">AI心理医生</h1>
        <p class="welcome-subtitle">专业的在线心理咨询服务</p>
        <el-button type="primary" size="large" @click="startChat" class="start-chat-button">
          <el-icon><ChatDotRound /></el-icon>
          开始聊天
        </el-button>
      </div>
    </div>
  </Layout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Layout from '../components/Layout.vue'
import { useUserStore } from '../stores/userStore'
import { useChatStore } from '../stores/chatStore'
import { ElMessage } from 'element-plus'
import { ChatDotRound } from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()
const chatStore = useChatStore()

// 开始聊天，跳转到咨询页面
const startChat = async () => {
  try {
    // 创建新会话
    await chatStore.createSession()
    // 跳转到聊天页面
    await router.push('/chat')
  } catch (error) {
    console.error('跳转失败:', error)
    ElMessage.error('跳转失败，请稍后重试')
  }
}

// 页面加载时执行
onMounted(async () => {
  // 初始化用户信息（从API获取）
  await userStore.initializeUserInfo()
})
</script>

<style scoped>
/* 主容器 */
.home-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: calc(100vh - 64px); /* 减去顶部导航栏高度 */
  background-color: #f9fafc;
  padding: 20px;
}

/* 欢迎信息区域 */
.welcome-message {
  text-align: center;
  max-width: 500px;
}

.welcome-title {
  font-size: 36px;
  font-weight: 700;
  color: #132144;
  margin-bottom: 16px;
}

.welcome-subtitle {
  font-size: 18px;
  color: #8a8c93;
  margin-bottom: 40px;
  line-height: 1.6;
}

/* 开始聊天按钮 */
.start-chat-button {
  font-size: 18px;
  padding: 16px 32px;
  border-radius: 50px;
  background-color: #377dff;
  border: none;
  box-shadow: 0 4px 12px rgba(55, 125, 255, 0.3);
  transition: all 0.3s ease;
}

.start-chat-button:hover {
  background-color: #2a63d4;
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(55, 125, 255, 0.4);
}

.start-chat-button:active {
  transform: translateY(0);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .welcome-title {
    font-size: 28px;
  }
  
  .welcome-subtitle {
    font-size: 16px;
    margin-bottom: 32px;
  }
  
  .start-chat-button {
    font-size: 16px;
    padding: 14px 28px;
  }
}
</style>