import axios from 'axios'

// 聊天相关API
export default {
  // 创建新会话
  async createSession() {
    const response = await axios.post('/api/chat/sessions')
    return response.data.data
  },

  // 获取用户会话列表
  async getSessions() {
    const response = await axios.get('/api/chat/sessions')
    return response.data.data
  },

  // 删除会话
  async deleteSession(id) {
    const response = await axios.delete(`/api/chat/sessions/${id}`)
    return response.data.data
  },

  // 获取会话消息列表
  async getMessages(sessionId) {
    const response = await axios.get(`/api/chat/sessions/${sessionId}/messages`)
    return response.data.data
  },

  // 发送消息
  async sendMessage(sessionId, content) {
    const response = await axios.post('/api/chat/send', {
      sessionId,
      content
    })
    return response.data.data
  }
}