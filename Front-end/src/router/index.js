import { createRouter, createWebHistory } from 'vue-router'

// 导入视图组件
const LoginView = () => import('../views/LoginView.vue')
const HomeView = () => import('../views/HomeView.vue')
const ForbiddenView = () => import('../views/ForbiddenView.vue')
const UserManagementView = () => import('../views/UserManagementView.vue')
const NotFoundView = () => import('../views/NotFoundView.vue')

// 路由配置
const routes = [
  {
    path: '/',
    name: 'login',
    component: LoginView,
    meta: {
      title: '登录 - AI心理医生',
      requiresAuth: false
    }
  },
  {
    path: '/home',
    name: 'home',
    component: HomeView,
    meta: {
      title: '首页 - AI心理医生',
      requiresAuth: true
    }
  },
  // 可以添加更多路由
  {
    path: '/chat',
    name: 'chat',
    component: () => import('../views/ChatView.vue'),
    meta: {
      title: '心理咨询 - AI心理医生',
      requiresAuth: true
    }
  },
  {
    path: '/settings',
    name: 'settings',
    component: () => import('../views/SettingsView.vue'),
    meta: {
      title: '个人设置 - AI心理医生',
      requiresAuth: true
    }
  },
  {
    path: '/admin',
    name: 'user-management',
    component: () => import('../views/UserManagementView.vue'),
    meta: {
      title: '用户管理 - AI心理医生',
      requiresAuth: true,
      requiresAdmin: true // 标记需要管理员权限
    }
  },
  {
    path: '/403',
    name: 'forbidden',
    component: ForbiddenView,
    meta: {
      title: '权限不足 - AI心理医生',
      requiresAuth: false
    }
  },
  // 404页面
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('../views/NotFoundView.vue'),
    meta: {
      title: '页面未找到 - AI心理医生',
      requiresAuth: false
    }
  }
]

// 创建路由实例
const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    // 保持滚动位置或回到顶部
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0 }
    }
  }
})

// 路由守卫 - 处理页面标题和权限验证
router.beforeEach((to, from, next) => {
  // 设置页面标题
  document.title = to.meta.title || '心理咨询'
  
  // 从localStorage获取token和用户信息
  const token = localStorage.getItem('token')
  const username = localStorage.getItem('username')
  
  // 如果是需要认证的页面
  if (to.meta.requiresAuth) {
    // 检查token和username是否都存在
    if (!token || !username) {
      next({ name: 'login' })
    } else {
      // 对于管理员页面，进一步检查角色权限
      if (to.meta.requiresAdmin) {
        const userRole = localStorage.getItem('userRole') || 'user'; // 默认普通用户
        
        // 如果需要管理员权限但用户不是管理员，重定向到403页面
        if (userRole !== 'admin') {
          next({ name: 'forbidden' })
        } else {
          // 管理员用户可以访问
          next()
        }
      } else {
        // 普通需要认证的页面，允许访问
        next()
      }
    }
  } else {
    // 不需要认证的页面
    // 如果已登录，不允许直接访问登录页，重定向到首页
    if (to.name === 'login' && token && username) {
      next({ name: 'home' })
    } else {
      // 其他不需要认证的页面直接访问
      next()
    }
  }
})

export default router