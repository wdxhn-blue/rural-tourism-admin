<template>
  <div class="admin-layout">
    <aside class="admin-sidebar">
      <div class="sidebar-header">
        <h1>乡村休闲旅游导览应用 - 管理后台</h1>
      </div>
      <nav class="sidebar-nav">
        <router-link to="/admin" :class="{ active: isActive('/admin') }">
          <span class="nav-icon">🏠</span>
          <span>首页</span>
        </router-link>
        <router-link to="/admin/spots" :class="{ active: isActive('/admin/spots') }">
          <span class="nav-icon">🏞️</span>
          <span>景点管理</span>
        </router-link>
        <router-link to="/admin/foods" :class="{ active: isActive('/admin/foods') }">
          <span class="nav-icon">🍜</span>
          <span>美食管理</span>
        </router-link>
        <router-link to="/admin/homestays" :class="{ active: isActive('/admin/homestays') }">
          <span class="nav-icon">🏠</span>
          <span>民宿管理</span>
        </router-link>
        <router-link to="/admin/routes" :class="{ active: isActive('/admin/routes') }">
          <span class="nav-icon">🗺️</span>
          <span>路线管理</span>
        </router-link>
        <router-link to="/admin/cultures" :class="{ active: isActive('/admin/cultures') }">
          <span class="nav-icon">🎭</span>
          <span>文化管理</span>
        </router-link>
        <router-link to="/admin/news" :class="{ active: isActive('/admin/news') }">
          <span class="nav-icon">📰</span>
          <span>资讯管理</span>
        </router-link>
        <router-link to="/admin/users" :class="{ active: isActive('/admin/users') }">
          <span class="nav-icon">👥</span>
          <span>用户管理</span>
        </router-link>
        <router-link to="/admin/orders" :class="{ active: isActive('/admin/orders') }">
          <span class="nav-icon">📦</span>
          <span>订单管理</span>
        </router-link>
        <router-link to="/admin/profile" :class="{ active: isActive('/admin/profile') }">
          <span class="nav-icon">👤</span>
          <span>我</span>
        </router-link>
        <div class="sidebar-footer">
          <button class="btn-logout" @click="handleLogout">
            <span class="nav-icon">🚪</span>
            <span>退出登录</span>
          </button>
        </div>
      </nav>
    </aside>
    <main class="admin-main">
      <router-view></router-view>
    </main>
  </div>
</template>

<script setup>
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

const isActive = (path) => {
  return route.path === path
}

const handleLogout = () => {
  if (confirm('确定要退出登录吗？')) {
    localStorage.removeItem('adminToken')
    localStorage.removeItem('adminUser')
    router.push('/admin/login')
  }
}
</script>

<style scoped>
.admin-layout {
  display: flex;
  min-height: 100vh;
  background: #f5f5f5;
}

.admin-sidebar {
  width: 260px;
  background: linear-gradient(180deg, #2e7d32 0%, #388e3c 100%);
  color: white;
  position: fixed;
  left: 0;
  top: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.1);
  z-index: 100;
}

.sidebar-header {
  padding: 24px 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.sidebar-header h1 {
  font-size: 1.2rem;
  margin: 0;
  line-height: 1.5;
}

.sidebar-nav {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 16px 0;
  overflow-y: auto;
}

.sidebar-nav a,
.btn-logout {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 24px;
  color: white;
  text-decoration: none;
  transition: all 0.3s;
  cursor: pointer;
  font-size: 0.95rem;
  border: none;
  background: none;
  width: 100%;
  text-align: left;
}

.nav-icon {
  font-size: 1.2rem;
  width: 24px;
  text-align: center;
}

.sidebar-nav a:hover,
.btn-logout:hover {
  background: rgba(255, 255, 255, 0.15);
}

.sidebar-nav a.active {
  background: rgba(255, 255, 255, 0.25);
  font-weight: 600;
  border-left: 3px solid #fff;
}

.sidebar-footer {
  margin-top: auto;
  padding-top: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.admin-main {
  flex: 1;
  margin-left: 260px;
  padding: 30px;
  min-height: 100vh;
}

@media (max-width: 768px) {
  .admin-sidebar {
    width: 200px;
  }
  
  .sidebar-header h1 {
    font-size: 1rem;
  }
  
  .admin-main {
    margin-left: 200px;
    padding: 20px;
  }
}
</style>
