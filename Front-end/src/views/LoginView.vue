<template>
  <div class="login-container">
    <div class="login-background">
      <div class="login-shape login-shape-1"></div>
      <div class="login-shape login-shape-2"></div>
      <div class="login-shape login-shape-3"></div>
    </div>
    <div class="login-content">
      <el-card class="login-card" shadow="hover">
        <template #header>
          <div class="login-header">
            <div class="logo-container">
              <div class="logo-icon">🧠</div>
            </div>
            <h2>AI心理医生</h2>
            <div class="login-tabs">
              <el-tabs v-model="activeTab" type="border-card" @tab-change="handleTabChange">
                <el-tab-pane label="登录" name="login">
                  <p>登录您的账户</p>
                </el-tab-pane>
                <el-tab-pane label="注册" name="register">
                  <p>创建新账户</p>
                </el-tab-pane>
              </el-tabs>
            </div>
          </div>
        </template>
        
        <!-- 登录表单 -->
        <el-form
          v-if="activeTab === 'login'"
          ref="loginFormRef"
          :model="loginForm"
          :rules="loginRules"
          label-width="80px"
          class="login-form"
        >
          <el-form-item label="用户名" prop="username">
            <el-input
              v-model="loginForm.username"
              placeholder="请输入用户名"
              prefix-icon="User"
              autocomplete="off"
              class="custom-input"
            ></el-input>
          </el-form-item>
          <el-form-item label="密码" prop="password">
            <el-input
              v-model="loginForm.password"
              type="password"
              placeholder="请输入密码"
              prefix-icon="Lock"
              show-password
              autocomplete="off"
              class="custom-input"
            ></el-input>
          </el-form-item>
          <el-form-item>
            <el-button
              type="primary"
              @click="handleLogin"
              :loading="loading"
              class="login-btn"
            >
              登录
            </el-button>
          </el-form-item>
        </el-form>
        
        <!-- 注册表单 -->
        <el-form
          v-if="activeTab === 'register'"
          ref="registerFormRef"
          :model="registerForm"
          :rules="registerRules"
          label-width="80px"
          class="login-form"
        >
          <el-form-item label="用户名" prop="username">
            <el-input
              v-model="registerForm.username"
              placeholder="请输入用户名"
              prefix-icon="User"
              autocomplete="off"
              class="custom-input"
            ></el-input>
          </el-form-item>
          <el-form-item label="密码" prop="password">
            <el-input
              v-model="registerForm.password"
              type="password"
              placeholder="请输入密码"
              prefix-icon="Lock"
              show-password
              autocomplete="off"
              class="custom-input"
            ></el-input>
          </el-form-item>
          <el-form-item label="确认密码" prop="confirmPassword">
            <el-input
              v-model="registerForm.confirmPassword"
              type="password"
              placeholder="请再次输入密码"
              prefix-icon="Lock"
              show-password
              autocomplete="off"
              class="custom-input"
            ></el-input>
          </el-form-item>
          <el-form-item>
            <el-button
              type="primary"
              @click="handleRegister"
              :loading="registerLoading"
              class="login-btn"
            >
              注册
            </el-button>
          </el-form-item>
        </el-form>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/userStore'
import userService from '../api/user'
import axios from 'axios'

const router = useRouter()
const userStore = useUserStore()

// 选项卡状态
const activeTab = ref('login')

// 登录表单
const loginFormRef = ref(null)
const loading = ref(false)
const loginForm = reactive({
  username: 'user',
  password: '123'
})

const loginRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 3, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' }
  ]
}

// 注册表单
const registerFormRef = ref(null)
const registerLoading = ref(false)
const registerForm = reactive({
  username: '',
  password: '',
  confirmPassword: ''
})

// 自定义验证规则：确认密码是否一致
const validateConfirmPassword = (rule, value, callback) => {
  if (value !== registerForm.password) {
    callback(new Error('两次输入密码不一致'))
  } else {
    callback()
  }
}

const registerRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 3, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
}

// 选项卡切换处理
const handleTabChange = () => {
  // 切换选项卡时重置表单
  if (activeTab.value === 'login') {
    registerFormRef.value?.resetFields()
  } else {
    loginFormRef.value?.resetFields()
  }
}

// 登录处理
const handleLogin = async () => {
  if (!loginFormRef.value) return
  
  try {
    await loginFormRef.value.validate()
    loading.value = true
    
    // 调用登录接口
    console.log('发送的登录数据:', { username: loginForm.username, password: loginForm.password })
    console.log('实际请求URL:', axios.defaults.baseURL + '/user/login')
    
    const response = await userService.login({
      username: loginForm.username,
      password: loginForm.password
    })
    console.log('登录请求响应:', response)
    console.log('响应状态码:', response.status)
    console.log('响应数据:', response.data)
    
    const result = response.data
    
    // 处理登录成功响应
    if (result.code === 200) {
      console.log('登录成功，结果数据:', result)
      
      // 提取用户信息
      const userData = result.data
      console.log('登录返回数据:', userData)
      
      // 确保token存在
      if (userData && userData.token) {
        // 保存token到localStorage
        localStorage.setItem('token', userData.token)
        console.log('Token已保存到localStorage:', userData.token)
        
        // 保存用户名到localStorage
        if (userData.username) {
          localStorage.setItem('username', userData.username)
          console.log('用户名已保存到localStorage:', userData.username)
        }
        
        // 保存角色到localStorage
        if (userData.role) {
          localStorage.setItem('userRole', userData.role)
          console.log('角色已保存到localStorage:', userData.role)
        }
        
        // 将用户信息存储到userStore中
        userStore.updateUserInfo(userData)
        console.log('用户信息已更新到store:', userStore.userInfo)
        
        ElMessage.success(result.message || '登录成功！')
        
        // 等待一小段时间确保所有数据都已保存，然后强制刷新到首页
        setTimeout(() => {
          console.log('准备跳转到首页')
          window.location.href = '/home'
        }, 500)
      } else {
        console.error('登录返回数据缺少token:', userData)
        ElMessage.error('登录失败：返回数据不完整')
      }
    } else {
      // 登录失败时清除可能存在的旧token
      localStorage.removeItem('token')
      localStorage.removeItem('username')
      localStorage.removeItem('userRole')
      userStore.clearUserInfo()
      ElMessage.error(result.message || '登录失败，请检查用户名和密码')
    }
  } catch (error) {
    // 登录失败时清除可能存在的旧token
    localStorage.removeItem('token')
    localStorage.removeItem('username')
    localStorage.removeItem('userRole')
    userStore.clearUserInfo()
    
    if (error.response) {
      // 服务器返回了错误响应
      const status = error.response.status
      const errorMsg = error.response.data?.message || error.response.data?.error || '登录失败'
      const responseData = JSON.stringify(error.response.data)
      
      if (status === 500) {
        ElMessage.error(`服务器内部错误: ${errorMsg}`)
      } else if (status === 401 || status === 403) {
        ElMessage.error(`认证失败: ${errorMsg}`)
      } else {
        ElMessage.error(`登录失败: ${errorMsg}`)
      }
      // 控制台打印详细错误信息，方便调试
      console.error('登录请求错误详情:', error.response)
    } else if (error.request) {
      // 请求已发送但未收到响应
      ElMessage.error('网络错误，请检查连接')
      console.error('登录请求未收到响应:', error.request)
    } else if (error.name === 'Error') {
      // 表单验证错误
      return
    } else {
      // 请求配置出错
      ElMessage.error(`请求错误: ${error.message || '请稍后重试'}`)
      console.error('登录请求配置错误:', error)
    }
  } finally {
    loading.value = false
  }
}

// 注册处理
const handleRegister = async () => {
  if (!registerFormRef.value) return
  
  try {
    await registerFormRef.value.validate()
    registerLoading.value = true
    
    // 调用注册接口
    const response = await userService.register({
      username: registerForm.username,
      password: registerForm.password
    })
    
    const result = response.data
    
    if (result.code === 200) {
      ElMessage.success(result.message || '注册成功！')
      
      // 注册成功后切换到登录表单并填充用户名
      activeTab.value = 'login'
      loginForm.username = registerForm.username
      
      // 清空注册表单
      registerForm.username = ''
      registerForm.password = ''
      registerForm.confirmPassword = ''
      registerFormRef.value?.resetFields()
    } else {
      ElMessage.error(result.message || '注册失败')
    }
  } catch (error) {
    if (error.response) {
      // 服务器返回了错误响应
      const status = error.response.status
      const errorMsg = error.response.data?.message || error.response.data?.error || '注册失败'
      
      if (status === 500) {
        ElMessage.error(`服务器内部错误: ${errorMsg}`)
      } else if (status === 400) {
        ElMessage.error(`注册失败: ${errorMsg}`)
      } else {
        ElMessage.error(`请求失败，状态码: ${status}，消息: ${errorMsg}`)
      }
      // 控制台打印详细错误信息，方便调试
      console.error('注册请求错误详情:', error.response)
    } else if (error.request) {
      // 请求已发送但未收到响应
      ElMessage.error('网络错误，请检查连接')
      console.error('注册请求未收到响应:', error.request)
    } else if (error.name === 'Error') {
      // 表单验证错误
      return
    } else {
      // 请求配置出错
      ElMessage.error(`请求错误: ${error.message || '请稍后重试'}`)
      console.error('注册请求配置错误:', error)
    }
  } finally {
    registerLoading.value = false
  }
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  position: relative;
  overflow: hidden;
}

.login-background {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
}

.login-shape {
  position: absolute;
  border-radius: 50%;
  opacity: 0.6;
}

.login-shape-1 {
  width: 300px;
  height: 300px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  top: -100px;
  right: -100px;
}

.login-shape-2 {
  width: 200px;
  height: 200px;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  bottom: -50px;
  left: -50px;
}

.login-shape-3 {
  width: 150px;
  height: 150px;
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  top: 50%;
  left: 10%;
  transform: translateY(-50%);
}

.login-content {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 400px;
}

.login-card {
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #e6e8f0;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.login-header {
  text-align: center;
  padding: 20px 0;
}

.login-tabs {
  margin-top: 10px;
}

.login-tabs .el-tabs__item {
  font-size: 16px;
}

.logo-container {
  display: flex;
  justify-content: center;
  margin-bottom: 16px;
}

.logo-icon {
  font-size: 48px;
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
  margin: 0 auto;
}

.login-header h2 {
  margin: 8px 0;
  color: #132144;
  font-size: 24px;
}

.login-header p {
  color: #6b7280;
  font-size: 14px;
}

.login-form {
  padding: 0 24px 24px;
}

.custom-input {
  width: 100%;
}

.login-btn {
  width: 100%;
  height: 40px;
  font-size: 16px;
  margin-top: 16px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .login-content {
    max-width: 90%;
    margin: 0 20px;
  }
  
  .login-shape {
    transform: scale(0.7);
  }
}
</style>