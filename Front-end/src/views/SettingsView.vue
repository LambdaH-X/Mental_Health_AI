<template>
  <Layout>
    <div class="settings-container">
      <!-- 个人信息模块 -->
      <div class="user-info-header">
        <h2 class="card-title">个人信息</h2>
        <button 
          class="edit-button" 
          @click="toggleEditMode"
        >
          {{ isEditing ? '取消' : '修改信息' }}
        </button>
      </div>
      <div class="user-info-content">
        <div class="user-avatar-section">
          <div class="user-avatar">
            <img v-if="userStore.userInfo.avatar" :src="userStore.userInfo.avatar" :alt="userStore.displayName" />
            <span v-else class="avatar-placeholder">{{ getInitials(userStore.displayName) }}</span>
          </div>
        </div>
        <div class="user-details-section">
          <!-- 昵称 -->
          <div class="user-detail-item">
            <label>昵称</label>
            <div class="user-detail-value">
              <input 
                v-if="isEditing" 
                v-model="editForm.nickname" 
                type="text" 
                class="edit-input"
                placeholder="请输入昵称"
              />
              <span v-else>{{ userStore.userInfo.nickname || '未设置' }}</span>
            </div>
          </div>
          
          <!-- 用户名（不可修改） -->
          <div class="user-detail-item">
            <label>用户名</label>
            <span class="user-detail-value">{{ userStore.userInfo.username || '未设置' }}</span>
          </div>
          
          <!-- 邮箱 -->
          <div class="user-detail-item">
            <label>邮箱</label>
            <div class="user-detail-value">
              <input 
                v-if="isEditing" 
                v-model="editForm.email" 
                type="email" 
                class="edit-input"
                placeholder="请输入邮箱"
              />
              <span v-else>{{ userStore.userInfo.email || '未设置' }}</span>
            </div>
          </div>
          
          <!-- 手机号 -->
          <div class="user-detail-item">
            <label>手机号</label>
            <div class="user-detail-value">
              <input 
                v-if="isEditing" 
                v-model="editForm.phone" 
                type="tel" 
                class="edit-input"
                placeholder="请输入手机号"
                maxlength="11"
              />
              <span v-else>{{ userStore.userInfo.phone || '未设置' }}</span>
            </div>
          </div>
          
          <!-- 仅对非管理员用户显示性别和生日 -->
          <div v-if="!isAdmin" class="user-detail-item">
            <label>性别</label>
            <div class="user-detail-value">
              <select v-if="isEditing" v-model="editForm.gender" class="edit-input">
                <option value="">请选择</option>
                <option value="male">男</option>
                <option value="female">女</option>
                <option value="other">其他</option>
              </select>
              <span v-else>{{ userStore.genderText }}</span>
            </div>
          </div>
          
          <div v-if="!isAdmin" class="user-detail-item">
            <label>出生日期</label>
            <div class="user-detail-value">
              <input 
                v-if="isEditing" 
                v-model="editForm.birthdate" 
                type="date" 
                class="edit-input"
              />
              <span v-else>{{ formatBirthdate(userStore.userInfo.birthdate) || '未设置' }}</span>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 提交按钮 -->
      <div v-if="isEditing" class="submit-section">
        <button class="submit-button" @click="submitChanges">保存修改</button>
      </div>
      
      <!-- 成功提示 -->
      <div v-if="showSuccess" class="success-message">
        <i class="success-icon">✓</i>
        <span>个人信息修改成功！</span>
      </div>
    </div>
  </Layout>
</template>
<script setup>
import { onMounted, computed, ref, watch } from 'vue'
import Layout from '../components/Layout.vue'
import { useUserStore } from '../stores/userStore'
import userService from '../api/user'

const userStore = useUserStore()

// 编辑模式状态
const isEditing = ref(false)
// 编辑表单数据
const editForm = ref({})
// 成功提示
const showSuccess = ref(false)

// 检查是否为管理员角色
const isAdmin = computed(() => {
  return userStore.userInfo && userStore.userInfo.role === 'admin'
})

// 监听用户信息变化，更新编辑表单
watch(() => userStore.userInfo, (newInfo) => {
  if (newInfo) {
    updateEditForm()
  }
}, { deep: true })

// 获取用户姓名首字母
const getInitials = (name) => {
  if (!name || name === '用户') return 'U'
  return name.charAt(0).toUpperCase()
}

// 格式化出生日期为年-月-日格式
const formatBirthdate = (birthdate) => {
  if (!birthdate) return ''
  // 假设birthdate是ISO格式的日期字符串，如"2000-01-01T00:00:00Z"
  const date = new Date(birthdate)
  if (isNaN(date.getTime())) return birthdate // 如果日期无效，返回原始值
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// 更新编辑表单
const updateEditForm = () => {
  const userInfo = userStore.userInfo
  editForm.value = {
    nickname: userInfo.nickname || '',
    email: userInfo.email || '',
    phone: userInfo.phone || '',
    gender: userInfo.gender || '',
    birthdate: userInfo.birthdate ? formatBirthdate(userInfo.birthdate) : ''
  }
}

// 切换编辑模式
const toggleEditMode = () => {
  if (isEditing.value) {
    // 取消编辑，重置表单
    updateEditForm()
  }
  isEditing.value = !isEditing.value
  showSuccess.value = false
}

// 提交修改
const submitChanges = async () => {
  try {
    // 准备提交的数据
    const submitData = {
      nickname: editForm.value.nickname,
      email: editForm.value.email,
      phone: editForm.value.phone,
      gender: editForm.value.gender === 'male' ? 1 : editForm.value.gender === 'female' ? 2 : null,
      birthdate: editForm.value.birthdate ? new Date(editForm.value.birthdate).toISOString() : null
    }
    
    // 调用API更新用户信息
    await userService.updateUserInfo(submitData)
    
    // 更新本地用户信息
    await userStore.initializeUserInfo()
    
    // 退出编辑模式
    isEditing.value = false
    
    // 显示成功提示
    showSuccess.value = true
    
    // 3秒后隐藏成功提示
    setTimeout(() => {
      showSuccess.value = false
    }, 3000)
    
  } catch (error) {
    console.error('修改个人信息失败:', error)
    alert('修改个人信息失败，请稍后重试')
  }
}

// 设置页面
onMounted(async () => {
  console.log('设置页面已加载')
  // 确保用户信息已初始化
  if (!userStore.initialized) {
    await userStore.initializeUserInfo()
  } else {
    updateEditForm()
  }
})
</script>

<style scoped>
.settings-container {
  padding: 16px;
  background-color: #f9fafc;
  min-height: calc(100vh - 64px);
  max-height: calc(100vh - 64px);
  overflow-y: auto;
}

.user-info-header {
  margin-bottom: 24px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e6e8f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 24px;
  font-weight: 600;
  color: #132144;
  margin: 0;
}

.edit-button {
  padding: 8px 16px;
  background-color: #409eff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.3s;
}

.edit-button:hover {
  background-color: #66b1ff;
}

.edit-input {
  padding: 6px 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 14px;
  width: 100%;
  max-width: 300px;
  transition: border-color 0.3s;
}

.edit-input:focus {
  outline: none;
  border-color: #409eff;
}

.submit-section {
  margin-top: 32px;
  display: flex;
  justify-content: center;
}

.submit-button {
  padding: 10px 24px;
  background-color: #67c23a;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
  transition: background-color 0.3s;
}

.submit-button:hover {
  background-color: #85ce61;
}

.success-message {
  margin-top: 24px;
  padding: 12px 24px;
  background-color: #f0f9eb;
  border: 1px solid #e1f3d8;
  border-radius: 4px;
  color: #67c23a;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: fadeIn 0.3s;
}

.success-icon {
  margin-right: 8px;
  font-weight: bold;
  font-size: 18px;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}

/* 个人信息内容样式 */
.user-info-content {
  background-color: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  padding: 20px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.user-avatar-section {
  margin-bottom: 20px;
}

.user-avatar {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  overflow: hidden;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  color: white;
  font-size: 48px;
  font-weight: 600;
}

.user-details-section {
  width: 100%;
  max-width: 100%;
}

.user-detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
  width: 100%;
}

.user-detail-item:last-child {
  border-bottom: none;
}

.user-detail-item label {
  font-size: 16px;
  color: #6b7280;
  font-weight: 500;
  min-width: 120px;
}

.user-detail-value {
  font-size: 16px;
  color: #132144;
  flex: 1;
  text-align: left;
  padding-left: 24px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}



/* 暗色主题支持 */
:global(.dark-theme) .settings-container {
  background-color: #1a1a1a;
}

:global(.dark-theme) .user-info-content {
  background-color: #2a2a2a;
  border-color: #3a3a3a;
}

:global(.dark-theme) .user-info-header {
  border-color: #3a3a3a;
}

:global(.dark-theme) .card-title {
  color: #ffffff;
}

:global(.dark-theme) .edit-button {
  background-color: #409eff;
}

:global(.dark-theme) .edit-button:hover {
  background-color: #66b1ff;
}

:global(.dark-theme) .edit-input {
  background-color: #3a3a3a;
  border-color: #4a4a4a;
  color: #ffffff;
}

:global(.dark-theme) .edit-input:focus {
  border-color: #409eff;
}

:global(.dark-theme) .submit-button {
  background-color: #67c23a;
}

:global(.dark-theme) .submit-button:hover {
  background-color: #85ce61;
}

:global(.dark-theme) .success-message {
  background-color: #1b2e13;
  border-color: #3a5a26;
  color: #67c23a;
}

:global(.dark-theme) .user-detail-item {
  border-color: #3a3a3a;
}

:global(.dark-theme) .user-detail-item label {
  color: #cccccc;
}

:global(.dark-theme) .user-detail-value {
  color: #ffffff;
}

/* 响应式设计 */
@media (max-width: 767px) {
  .settings-container {
    padding: 16px;
  }
  
  .user-info-content {
    padding: 20px;
    align-items: center;
  }
  
  .user-avatar {
    width: 100px;
    height: 100px;
  }
  
  .avatar-placeholder {
    font-size: 40px;
  }
  
  .user-detail-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .user-detail-value {
    padding-left: 0;
    width: 100%;
  }
}

/* 确保文本颜色符合要求 */
h1, h2, h3, h4, h5, h6 {
  color: #409eff;
}
</style>