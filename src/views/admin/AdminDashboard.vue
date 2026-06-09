<template>
  <div class="dashboard-content">
    <div class="container">
      <div class="welcome-section">
        <div class="welcome-content">
          <div class="admin-avatar">
            <img v-if="avatarUrl" :src="avatarUrl" :alt="adminUser" />
            <span v-else>{{ adminUser.charAt(0).toUpperCase() }}</span>
          </div>
          <div class="welcome-text">
            <h2>欢迎回来，{{ adminUser }}</h2>
            <p>这是您的后台管理主页</p>
          </div>
        </div>
      </div>

      <div class="stats-grid">
        <div class="stat-card stat-spots">
          <div class="stat-icon">🏞️</div>
          <div class="stat-info">
            <h3>{{ stats.spots }}</h3>
            <p>景点总数</p>
          </div>
        </div>

        <div class="stat-card stat-foods">
          <div class="stat-icon">🍜</div>
          <div class="stat-info">
            <h3>{{ stats.foods }}</h3>
            <p>美食总数</p>
          </div>
        </div>

        <div class="stat-card stat-homestays">
          <div class="stat-icon">🏠</div>
          <div class="stat-info">
            <h3>{{ stats.homestays }}</h3>
            <p>民宿总数</p>
          </div>
        </div>

        <div class="stat-card stat-cultures">
          <div class="stat-icon">🎭</div>
          <div class="stat-info">
            <h3>{{ stats.cultures }}</h3>
            <p>文化总数</p>
          </div>
        </div>

        <div class="stat-card stat-news">
          <div class="stat-icon">📰</div>
          <div class="stat-info">
            <h3>{{ stats.news }}</h3>
            <p>资讯总数</p>
          </div>
        </div>

        <div class="stat-card stat-routes">
          <div class="stat-icon">🗺️</div>
          <div class="stat-info">
            <h3>{{ stats.routes }}</h3>
            <p>路线总数</p>
          </div>
        </div>
      </div>

      <div class="quick-actions">
        <h3>快捷操作</h3>
        <div class="actions-grid">
          <router-link to="/admin/spots?mode=add" class="action-card">
            <div class="action-icon">➕</div>
            <span>新增景点</span>
          </router-link>
          <router-link to="/admin/foods?mode=add" class="action-card">
            <div class="action-icon">➕</div>
            <span>新增美食</span>
          </router-link>
          <router-link to="/admin/homestays?mode=add" class="action-card">
            <div class="action-icon">➕</div>
            <span>新增民宿</span>
          </router-link>
          <router-link to="/admin/news?mode=add" class="action-card">
            <div class="action-icon">➕</div>
            <span>发布资讯</span>
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { spotApi } from '../../api/spot'
import { foodApi } from '../../api/food'
import { homestayApi } from '../../api/homestay'
import { cultureApi } from '../../api/culture'
import { newsApi } from '../../api/news'

const adminUser = ref('')
const avatarUrl = ref('')

const stats = ref({
  spots: 0,
  foods: 0,
  homestays: 0,
  cultures: 0,
  news: 0,
  routes: 0
})

const loading = ref(true)

// 获取统计数据
const loadStats = async () => {
  try {
    const [spotsRes, foodsRes, homestaysRes, culturesRes, newsRes] = await Promise.all([
      spotApi.getAllSpots(),
      foodApi.getAllFoods(),
      homestayApi.getAllHomestays(),
      cultureApi.getAllCultures(),
      newsApi.getAllNews()
    ])
    
    // 根据后端返回的数据结构更新统计
    stats.value = {
      spots: Array.isArray(spotsRes.data) ? spotsRes.data.length : 0,
      foods: Array.isArray(foodsRes.data) ? foodsRes.data.length : 0,
      homestays: Array.isArray(homestaysRes.data) ? homestaysRes.data.length : 0,
      cultures: Array.isArray(culturesRes.data) ? culturesRes.data.length : 0,
      news: Array.isArray(newsRes.data) ? newsRes.data.length : 0,
      routes: 4 // 路线数据暂用默认值
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  adminUser.value = localStorage.getItem('adminUser') || '管理员'
  // 加载头像
  const savedAvatar = localStorage.getItem('adminAvatar')
  if (savedAvatar) {
    avatarUrl.value = savedAvatar
  }
  loadStats()
})
</script>

<style scoped>
.dashboard-content {
  padding: 30px 0;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.welcome-section {
  background: white;
  padding: 30px;
  border-radius: 12px;
  margin-bottom: 30px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.welcome-content {
  display: flex;
  align-items: center;
  gap: 20px;
}

.admin-avatar {
  width: 70px;
  height: 70px;
  border-radius: 50%;
  background: linear-gradient(135deg, #2e7d32 0%, #4caf50 100%);
  color: white;
  font-size: 1.8rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex-shrink: 0;
}

.admin-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.welcome-text h2 {
  font-size: 1.8rem;
  color: #333;
  margin-bottom: 8px;
}

.welcome-text p {
  color: #666;
  font-size: 1rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: all 0.3s;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}

.stat-icon {
  font-size: 3rem;
  width: 70px;
  height: 70px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f5f5;
  border-radius: 12px;
}

.stat-info h3 {
  font-size: 2.2rem;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}

.stat-info p {
  color: #666;
  font-size: 0.95rem;
}

.stat-spots .stat-icon {
  background: #e8f5e9;
}

.stat-foods .stat-icon {
  background: #fff3e0;
}

.stat-homestays .stat-icon {
  background: #e3f2fd;
}

.stat-cultures .stat-icon {
  background: #fce4ec;
}

.stat-news .stat-icon {
  background: #f3e5f5;
}

.stat-routes .stat-icon {
  background: #e0f7fa;
}

.quick-actions {
  background: white;
  padding: 30px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.quick-actions h3 {
  font-size: 1.3rem;
  color: #333;
  margin-bottom: 20px;
}

.actions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 15px;
}

.action-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24px 20px;
  background: #f8f9fa;
  border-radius: 8px;
  text-decoration: none;
  color: #333;
  transition: all 0.3s;
}

.action-card:hover {
  background: #2e7d32;
  color: white;
  transform: translateY(-2px);
}

.action-icon {
  font-size: 2rem;
  margin-bottom: 10px;
}

.action-card span {
  font-size: 0.95rem;
  font-weight: 500;
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  }

  .welcome-section h2 {
    font-size: 1.5rem;
  }
}
</style>
