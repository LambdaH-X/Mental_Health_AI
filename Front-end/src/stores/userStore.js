import { defineStore } from 'pinia'
import userService from '../api/user'

/**
 * 用户状态管理Store
 */
export const useUserStore = defineStore('user', {
  state: () => ({
    /** 用户信息对象 */
    userInfo: {
      nickname: '',
      username: localStorage.getItem('username') || '',
      role: localStorage.getItem('userRole') || 'user',
      avatar: '',
      email: '',
      phone: '',
      gender: null,
      birthdate: ''
    },
    /** 用户角色 */
    role: localStorage.getItem('userRole') || 'user',
    /** 是否正在加载 */
    loading: false,
    /** 错误信息 */
    error: null,
    /** 是否已初始化 */
    initialized: false
  }),

  getters: {
    /**
     * 获取用户显示名称（优先使用昵称）
     */
    displayName: (state) => {
      return state.userInfo.nickname || state.userInfo.username || '用户'
    },

    /**
     * 获取用户头像或占位符文本
     */
    avatarOrInitials: (state) => {
      if (state.userInfo.avatar) {
        return state.userInfo.avatar
      }
      // 返回用户名首字母作为占位符
      const name = state.displayName
      return name.charAt(0).toUpperCase()
    },
    
    /**
     * 获取性别显示文本
     */
    genderText: (state) => {
      if (state.userInfo.gender === null || state.userInfo.gender === undefined) {
        return '未设置'
      }
      return state.userInfo.gender === 1 ? '男' : '女'
    },
    
    /**
     * 检查用户是否是管理员
     */
    isAdmin: (state) => {
      return state.role === 'admin'
    }
  },

  actions: {
    /**
     * 初始化用户信息
     */
    async initializeUserInfo() {
      this.loading = true
      this.error = null
      
      try {
        // 从localStorage获取所有可能的用户信息
        const savedToken = localStorage.getItem('token')
        const storedUsername = localStorage.getItem('username')
        const storedRole = localStorage.getItem('userRole') || 'user'
        
        console.log('从localStorage获取的信息 - Token:', !!savedToken, 'Username:', storedUsername, 'Role:', storedRole)
        
        // 如果没有存储的用户名，说明用户未登录
        if (!storedUsername) {
          this.initialized = true
          this.loading = false
          return
        }
        
        // 更新基本状态
        this.role = storedRole
        this.userInfo.username = storedUsername
        this.userInfo.role = storedRole
        
        // 只有当token存在时，才尝试从API获取最新用户信息
        if (savedToken) {
          try {
            const userData = await userService.getUserInfo()
            console.log('从API获取的用户信息:', userData)
            
            // 更新用户信息
            this.userInfo = {
              ...this.userInfo,
              ...userData,
              username: userData.username || storedUsername,
              role: userData.role || storedRole
            }
            
            // 更新角色状态
            this.role = userData.role || storedRole
            localStorage.setItem('userRole', this.role)
            console.log('已更新角色信息:', this.role)
            
            // 如果API返回了用户名，更新localStorage
            if (userData.username) {
              localStorage.setItem('username', userData.username)
              console.log('已更新用户名信息:', userData.username)
            }
          } catch (apiError) {
            // API调用失败，使用localStorage中的数据
            console.error('从API获取用户信息失败:', apiError)
            console.log('API调用失败，使用本地存储的用户信息')
          }
        } else {
          console.log('没有找到token，无法从API获取用户信息')
        }
        
        this.initialized = true
      } catch (error) {
        this.error = error.message || '初始化用户信息失败'
        console.error('初始化用户信息失败:', error)
      } finally {
        this.loading = false
      }
    },

    /**
     * 更新用户信息
     * @param {Object} newUserInfo - 新的用户信息
     */
    updateUserInfo(newUserInfo) {
      // 更新用户信息
      this.userInfo = { ...this.userInfo, ...newUserInfo }
      
      // 更新角色
      if (newUserInfo.role) {
        this.role = newUserInfo.role
        localStorage.setItem('userRole', newUserInfo.role)
      }
      
      // 更新用户名
      if (newUserInfo.username) {
        localStorage.setItem('username', newUserInfo.username)
      }
    },

    /**
     * 清除用户信息（登出时使用）
     */
    clearUserInfo() {
      // 重置状态
      this.userInfo = {
        nickname: '',
        username: '',
        avatar: '',
        email: '',
        phone: '',
        gender: null,
        birthdate: ''
      }
      this.role = 'user'
      
      // 清除本地存储
      localStorage.removeItem('userRole')
      localStorage.removeItem('username')
      localStorage.removeItem('token')
      
      this.initialized = false
      this.error = null
    }
  }
})