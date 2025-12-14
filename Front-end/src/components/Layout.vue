<template>
  <div class="app-layout">
    <!-- 侧边栏 -->
    <aside class="app-sidebar" :class="{ 'collapsed': isSidebarCollapsed }">
      <slot name="sidebar">
        <Sidebar 
          :menuItems="menuItems" 
          :collapsed="isSidebarCollapsed"
          :title="'AI心理医生'"
          :logo="'💗'"
          @toggle="toggleSidebar"
        />
      </slot>
    </aside>
    
    <!-- 主内容区 -->
    <main class="app-main" :class="{ 'sidebar-collapsed': isSidebarCollapsed }">
      <!-- 顶部导航 -->
      <header v-if="hasHeader" class="app-header">
        <slot name="header">
          <!-- 默认的头部组件 -->
          <AppHeader 
            :userInfo="currentUserInfo"
            @toggle-sidebar="toggleSidebar"
            @logout="handleLogout"
          />
        </slot>
      </header>
      
      <!-- 页面内容 -->
      <div class="app-content">
        <slot></slot>
      </div>
      
      <!-- 页脚 -->
      <footer v-if="hasFooter" class="app-footer">
        <slot name="footer"></slot>
      </footer>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import Sidebar from './Sidebar.vue'
import AppHeader from './AppHeader.vue'
import { useUserStore } from '../stores/userStore'
// Element Plus icons are globally registered in main.js

// 用户状态管理
const userStore = useUserStore()
const router = useRouter()

// 组件属性
const props = defineProps({
  // 是否显示头部
  hasHeader: {
    type: Boolean,
    default: true
  },
  // 是否显示底部
  hasFooter: {
    type: Boolean,
    default: false
  },
  // 初始折叠状态
  collapsed: {
    type: Boolean,
    default: false
  },
  // 侧边栏宽度（展开状态）
  sidebarWidth: {
    type: String,
    default: '250px'
  },
  // 侧边栏宽度（折叠状态）
  sidebarCollapsedWidth: {
    type: String,
    default: '64px'
  },
  // 用户信息（优先级高于store中的信息）
  userInfo: {
    type: Object,
    default: null
  }
})

// 侧边栏折叠状态
const isSidebarCollapsed = ref(props.collapsed)

// 计算当前用户信息
const currentUserInfo = computed(() => {
  // 如果传入了userInfo属性，确保它有正确的name字段
  if (props.userInfo) {
    return {
      ...props.userInfo,
      name: props.userInfo.nickname || props.userInfo.username || userStore.displayName
    }
  }
  // 否则使用store中的displayName
  return {
    name: userStore.displayName,
    role: userStore.role,
    avatar: userStore.userInfo.avatar || ''
  }
})

// 基础菜单数据
const baseMenuItems = [
  {
    label: '首页',
    icon: 'House',
    path: '/home'
  },
  {
    label: '心理咨询',
    icon: 'ChatDotRound',
    path: '/chat'
  },
  { 
    label: '用户资料', 
    icon: 'Tools', 
    path: '/settings' 
  }
]

// 管理员菜单数据
const adminMenuItems = [
  {
    label: '用户管理',
    icon: 'User',
    path: '/admin',
    requiresAdmin: true
  }
]

// 动态计算导航菜单 - 基于用户权限
const menuItems = computed(() => {
  // 先添加基础菜单项
  const items = [...baseMenuItems]
  
  // 检查用户是否为管理员，如果是则添加管理员菜单项
  // 同时直接检查localStorage中的角色，确保即使store未完全更新也能正确显示
  const isAdmin = userStore.isAdmin || localStorage.getItem('userRole') === 'admin';
  if (isAdmin) {
    items.push(...adminMenuItems)
  }
  
  return items
})

// 监听用户角色变化，确保侧边栏菜单能正确更新
watch(() => [userStore.role, localStorage.getItem('userRole')], () => {
  // 强制重新计算菜单，确保角色变化时立即更新
  // 由于使用了computed，Vue会自动处理依赖更新，这里添加日志以确认
  console.log('用户角色可能已变更，菜单将自动更新:', userStore.role);
})

// 事件
const emit = defineEmits(['toggle-sidebar', 'update:collapsed', 'logout'])

// 切换侧边栏状态
const toggleSidebar = () => {
  isSidebarCollapsed.value = !isSidebarCollapsed.value
  emit('toggle-sidebar', isSidebarCollapsed.value)
  emit('update:collapsed', isSidebarCollapsed.value)
}

// 处理退出登录
const handleLogout = async () => {
  try {
    // 清除用户信息和状态
    userStore.clearUserInfo()
    
    // 彻底清除localStorage中的所有认证和用户相关信息
    localStorage.removeItem('token')
    localStorage.removeItem('userRole')
    localStorage.removeItem('userInfo')
    localStorage.removeItem('username')
    
    // 清除可能存在的其他用户相关信息
    Object.keys(localStorage).forEach(key => {
      if (key.toLowerCase().includes('user') || key.toLowerCase().includes('auth') || key.toLowerCase().includes('token')) {
        localStorage.removeItem(key)
      }
    })
    
    // 显示成功消息
    ElMessage.success('退出登录成功')
    
    // 确保重定向到登录页而不是首页
    router.push('/')
    
    // 发出退出登录事件，让父组件知道
    emit('logout')
  } catch (error) {
    console.error('退出登录失败:', error)
    ElMessage.error('退出登录失败，请重试')
  }
}



// 暴露方法给父组件
const expose = {
  toggleSidebar,
  isSidebarCollapsed
}

defineExpose(expose)
</script>

<style scoped>
.app-layout {
  display: flex;
  height: 100vh;
  width: 100vw;
  background-color: #f9fafc;
  overflow: hidden;
}

/* 侧边栏 - 固定宽度 */
.app-sidebar {
  background-color: #ffffff;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.1);
  transition: width 0.3s ease, transform 0.3s ease;
  position: relative;
  height: 100vh;
  width: 250px;
  flex-shrink: 0; /* 防止被压缩 */
  z-index: 100;
}

.app-sidebar.collapsed {
  width: 64px;
}

/* 主内容区 - 占据剩余宽度 */
.app-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background-color: #f9fafc;
  height: 100vh;
  position: relative;
}

.app-main.sidebar-collapsed {
  margin-left: 0;
}

/* 侧边栏折叠时调整头部边距 */
.app-main.sidebar-collapsed .app-header {
  padding-left: var(--sidebar-collapsed-width, 0px);
}

/* 顶部导航 - 固定高度 */
.app-header {
  background-color: #ffffff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  position: relative;
  height: 64px; /* 固定高度 */
  z-index: 10;
  margin: 0;
  padding: 0;
  width: 100%;
  flex-shrink: 0; /* 防止header被压缩 */
}

/* 页面内容 - 自适应填满剩余空间 */
.app-content {
  flex: 1;
  overflow: hidden;
  position: relative;
  height: calc(100vh - 64px); /* 减去header高度 */
}

/* 页脚 */
.app-footer {
  padding: 20px;
  text-align: center;
  font-size: 14px;
  color: #8a8c93;
  background-color: #ffffff;
  border-top: 1px solid #e6e8f0;
}

/* 响应式设计 */
@media (max-width: 1024px) {

  .app-content {
    padding: 16px;
  }

  .app-footer {
    padding: 16px;
  }
}


@media (max-width: 768px) {
  .app-sidebar {
    transform: translateX(-100%);
    box-shadow: 2px 0 8px rgba(13, 26, 75, 0.12);
    position: fixed;
    left: 0;
    top: 0;
    z-index: 1000; /* 确保在移动端覆盖其他内容 */
  }
  
  .app-sidebar.collapsed {
    transform: translateX(0);
  }
  
  /* 关键修复：侧边栏隐藏时，主内容区应该占满全屏 */
  .app-main {
    margin-left: 0 !important; /* 移除所有左边距 */
    width: 100%;
  }
  
  /* 顶部导航在移动端也应该占满宽度 */
  .app-header {
    width: 100%;
    left: 0 !important; /* 确保没有左边距 */
    right: 0;
  }
  
  .app-content {
    padding-top: 80px;
  }
}

/* 确保暗色主题下也正确 */
@media (max-width: 768px) {
  :global(.dark-theme) .app-main {
    margin-left: 0 !important;
  }
}
</style>