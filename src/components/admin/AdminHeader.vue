<template>
  <header class="admin-header">
    <div class="container">
      <h1>乡村休闲旅游导览应用 - {{ title }}</h1>
      <div class="admin-nav">
        <router-link to="/admin/dashboard">首页</router-link>
        <router-link to="/admin/spots">景点管理</router-link>
        <router-link to="/admin/foods">美食管理</router-link>
        <router-link to="/admin/homestays">民宿管理</router-link>
        <router-link to="/admin/cultures">文化管理</router-link>
        <router-link to="/admin/news">资讯管理</router-link>
        <router-link to="/admin/profile" :class="{ active: isProfileActive }">我</router-link>
        <button class="btn-logout" @click="handleLogout">退出登录</button>
      </div>
    </div>
  </header>
</template>

<script setup>
import { useRouter, useRoute } from 'vue-router'

defineProps({
  title: {
    type: String,
    default: '管理后台'
  }
})

const router = useRouter()
const route = useRoute()

const isProfileActive = route.path === '/admin/profile'

const handleLogout = () => {
  if (confirm('确定要退出登录吗？')) {
    localStorage.removeItem('adminToken')
    localStorage.removeItem('adminUser')
    router.push('/admin/login')
  }
}
</script>

<style scoped>
.admin-header {
  background: linear-gradient(135deg, #2e7d32 0%, #4caf50 100%);
  color: white;
  padding: 20px 0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.admin-header h1 {
  font-size: 1.5rem;
  margin-bottom: 15px;
}

.admin-nav {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
  align-items: center;
}

.admin-nav a,
.btn-logout {
  color: white;
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 4px;
  transition: all 0.3s;
  text-decoration: none;
  border: none;
  cursor: pointer;
  font-size: 0.9rem;
}

.admin-nav a:hover,
.btn-logout:hover {
  background: rgba(255, 255, 255, 0.3);
}

.admin-nav a.active {
  background: rgba(255, 255, 255, 0.4);
  font-weight: bold;
}

@media (max-width: 768px) {
  .admin-nav {
    gap: 10px;
  }

  .admin-nav a,
  .btn-logout {
    padding: 6px 12px;
    font-size: 0.85rem;
  }
}
</style>
