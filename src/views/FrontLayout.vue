<template>
  <div class="front-layout">
    <header class="front-header">
      <div class="container">
        <h1 class="logo">乡村休闲旅游导览</h1>
        <nav class="front-nav">
          <router-link to="/" :class="{ active: isActive('/') }">首页</router-link>
          <router-link to="/spots" :class="{ active: isActive('/spots') }">景点导览</router-link>
          <router-link to="/foods" :class="{ active: isActive('/foods') }">特色美食</router-link>
          <router-link to="/homestays" :class="{ active: isActive('/homestays') }">民宿住宿</router-link>
          <router-link to="/routes" :class="{ active: isActive('/routes') }">游玩路线</router-link>
          <router-link to="/cultures" :class="{ active: isActive('/cultures') }">民俗文化</router-link>
          <router-link to="/news" :class="{ active: isActive('/news') }">旅游资讯</router-link>
          <router-link to="/profile" :class="{ active: isActive('/profile') }">我</router-link>
        </nav>
        <div class="header-actions">
          <template v-if="isLoggedIn">
            <span class="user-info">欢迎, {{ userInfo?.nickname || userInfo?.username }}</span>
          </template>
          <template v-else>
            <router-link to="/login" class="login-link">登录</router-link>
            <router-link to="/register" class="register-link">注册</router-link>
          </template>
        </div>
      </div>
    </header>
    <main class="front-main">
      <router-view></router-view>
    </main>
    <footer class="front-footer">
      <div class="container">
        <p>&copy; 2024 乡村休闲旅游导览应用. All rights reserved.</p>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const isLoggedIn = ref(false)
const userInfo = ref(null)

const checkLogin = () => {
  const token = localStorage.getItem('userToken')
  const adminToken = localStorage.getItem('adminToken')
  let userData = null
  let adminData = null
  
  try {
    const info = localStorage.getItem('userInfo')
    if (info) {
      userData = JSON.parse(info)
    }
  } catch (e) {
    console.warn('解析 userInfo 失败:', e)
  }
  
  try {
    const info = localStorage.getItem('adminUser')
    if (info) {
      adminData = JSON.parse(info)
    }
  } catch (e) {
    console.warn('解析 adminUser 失败:', e)
  }
  
  // 只有当用户 token 存在且用户信息也存在时，才认为已登录
  const hasUserToken = token === 'logged_in' && userData && userData.username
  // 检查管理员登录状态
  const hasAdminToken = adminToken === 'logged_in' && adminData && adminData.username
  
  isLoggedIn.value = hasUserToken || hasAdminToken
  
  // 设置用户信息
  if (hasUserToken) {
    userInfo.value = userData
  } else if (hasAdminToken) {
    userInfo.value = adminData
  } else {
    userInfo.value = null
  }
  
  // 如果未登录但有残留数据，清理掉
  if (!isLoggedIn.value) {
    if (token === 'logged_in' || adminToken === 'logged_in') {
      // token 存在但用户信息不完整，可能是数据损坏
      console.log('检测到登录状态异常，清除登录信息')
      localStorage.removeItem('userToken')
      localStorage.removeItem('userInfo')
      localStorage.removeItem('adminToken')
      localStorage.removeItem('adminUser')
    }
  }
}

const isActive = (path) => {
  if (path === '/') {
    return route.path === '/'
  }
  return route.path.startsWith(path)
}

onMounted(() => {
  checkLogin()
})
</script>

<style scoped>
.front-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.front-header {
  background: linear-gradient(135deg, #2e7d32 0%, #4caf50 100%);
  color: white;
  padding: 0;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
  position: sticky;
  top: 0;
  z-index: 100;
}

.front-header .container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 70px;
}

.logo {
  font-size: 1.5rem;
  font-weight: bold;
  margin: 0;
  white-space: nowrap;
}

.front-nav {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: center;
}

.front-nav a {
  color: white;
  text-decoration: none;
  padding: 8px 16px;
  border-radius: 4px;
  transition: all 0.3s;
  font-weight: 500;
  opacity: 0.9;
}

.front-nav a:hover {
  background: rgba(255, 255, 255, 0.2);
  opacity: 1;
}

.front-nav a.active {
  background: rgba(255, 255, 255, 0.3);
  opacity: 1;
}

.header-actions {
  display: flex;
  align-items: center;
}

.login-link {
  color: white;
  text-decoration: none;
  padding: 6px 12px;
  font-size: 0.85rem;
  transition: all 0.3s;
  opacity: 0.9;
}

.login-link:hover {
  opacity: 1;
  text-decoration: underline;
}

.register-link {
  color: white;
  text-decoration: none;
  padding: 6px 12px;
  border: 1px solid white;
  border-radius: 4px;
  font-size: 0.85rem;
  transition: all 0.3s;
  opacity: 0.9;
  margin-left: 5px;
}

.register-link:hover {
  background: white;
  color: #2e7d32;
}

.user-info {
  color: white;
  font-size: 0.85rem;
  margin-right: 10px;
}



.front-main {
  flex: 1;
  background: #f5f5f5;
}

.front-footer {
  background: #333;
  color: white;
  text-align: center;
  padding: 20px 0;
  margin-top: auto;
}

.front-footer .container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.front-footer p {
  margin: 0;
}

@media (max-width: 768px) {
  .front-header .container {
    flex-direction: column;
    height: auto;
    padding: 15px 20px;
    gap: 10px;
  }

  .front-nav {
    gap: 5px;
  }

  .front-nav a {
    padding: 6px 10px;
    font-size: 0.9rem;
  }

  .logo {
    font-size: 1.2rem;
  }
}
</style>
