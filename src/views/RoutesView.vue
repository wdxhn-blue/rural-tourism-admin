<template>
  <div class="routes-page">
    <div class="container">
      <h1>游玩路线</h1>
      <div class="search-bar">
        <input v-model="keyword" type="text" placeholder="搜索路线..." @keyup.enter="search" />
        <button @click="search">搜索</button>
      </div>
      <div class="type-tabs">
        <button
          v-for="type in routeTypes"
          :key="type"
          :class="{ active: selectedType === type }"
          @click="selectType(type)"
        >
          {{ type }}
        </button>
      </div>
      <div v-if="routes.length > 0" class="card-grid">
        <router-link v-for="(route, index) in routes" :key="route.id" :to="`/routes/${route.id}`" class="card-link">
          <div class="card">
            <div class="card-image">
              <img :src="getRouteImage(route, index)" :alt="route.name" />
              <span class="card-badge">{{ route.routeType }}</span>
              <button class="favorite-btn" :class="{ favorited: isRouteFavorited(route.id) }" @click.stop="toggleRouteFavorite(route)">
                {{ isRouteFavorited(route.id) ? '⭐' : '☆' }}
              </button>
            </div>
            <div class="card-content">
              <h3>{{ route.name }}</h3>
              <p class="duration" v-if="route.duration">{{ route.duration }}</p>
              <p class="desc">{{ route.description }}</p>
              <p class="spots" v-if="route.spots">途径景点: {{ route.spots }}</p>
              <div class="card-footer">
                <span class="rating" v-if="route.rating">评分: {{ route.rating }}</span>
              </div>
            </div>
          </div>
        </router-link>
      </div>
      <div v-else class="empty-state">
        <p>暂无路线数据，请检查后端服务是否启动</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { routeApi } from '@/api/modules'

const routeTypes = ['全部', '一日游', '半日游', '两日游']
const selectedType = ref('全部')
const routes = ref([])
const favoriteIds = ref(new Set())
const keyword = ref('')

const routeImages = [
  'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1486870591958-9b9d0d1dda99?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1464278533981-50106e6176b1?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1505142468610-359e7d316be0?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400&h=300&fit=crop'
]

const getRouteImage = (route, index) => {
  return route.imageUrl || route.image_url || routeImages[index % routeImages.length]
}

const loadFavorites = () => {
  const storedFavorites = JSON.parse(localStorage.getItem('favoriteRoutes') || '[]')
  favoriteIds.value = new Set(storedFavorites.map(r => r.id))
}

const isRouteFavorited = (routeId) => {
  return favoriteIds.value.has(routeId)
}

const toggleRouteFavorite = (route) => {
  const storedFavorites = JSON.parse(localStorage.getItem('favoriteRoutes') || '[]')
  const index = storedFavorites.findIndex(r => r.id === route.id)

  if (index > -1) {
    storedFavorites.splice(index, 1)
    favoriteIds.value.delete(route.id)
  } else {
    storedFavorites.push({
      id: route.id,
      name: route.name,
      image: route.imageUrl || route.image_url,
      routeType: route.routeType,
      duration: route.duration,
      description: route.description
    })
    favoriteIds.value.add(route.id)
  }

  localStorage.setItem('favoriteRoutes', JSON.stringify(storedFavorites))
}

const search = async () => {
  try {
    const res = keyword.value
      ? await routeApi.search(keyword.value)
      : await routeApi.getAll()
    if (res.code === 200) {
      routes.value = res.data || []
    }
    loadFavorites()
  } catch (error) {
    console.error(error)
  }
}

const selectType = async (type) => {
  selectedType.value = type
  try {
    const res = type === '全部'
      ? await routeApi.getAll()
      : await routeApi.getByType(type)
    if (res.code === 200) {
      routes.value = res.data || []
    }
    loadFavorites()
  } catch (error) {
    console.error(error)
  }
}

onMounted(async () => {
  await selectType('全部')
})
</script>

<style scoped>
.routes-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 40px 0;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

h1 {
  color: #2e7d32;
  margin-bottom: 30px;
}

.search-bar {
  display: flex;
  gap: 10px;
  margin-bottom: 30px;
}

.search-bar input {
  flex: 1;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.search-bar button {
  padding: 12px 30px;
  background: #2e7d32;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.type-tabs {
  display: flex;
  gap: 10px;
  margin-bottom: 30px;
}

.type-tabs button {
  padding: 8px 20px;
  border: 1px solid #7b1fa2;
  background: white;
  color: #7b1fa2;
  border-radius: 20px;
  cursor: pointer;
}

.type-tabs button.active {
  background: #7b1fa2;
  color: white;
}

.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.card {
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  transition: transform 0.3s;
}

.card:hover {
  transform: translateY(-5px);
}

.card-image {
  height: 160px;
  position: relative;
  overflow: hidden;
}

.card-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.card-badge {
  position: absolute;
  top: 10px;
  right: 10px;
  background: rgba(123, 31, 162, 0.9);
  color: white;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 0.75rem;
}

.favorite-btn {
  position: absolute;
  top: 10px;
  left: 10px;
  width: 36px;
  height: 36px;
  background: rgba(0, 0, 0, 0.5);
  color: white;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  font-size: 1.2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: all 0.3s;
}

.card:hover .favorite-btn {
  opacity: 1;
}

.favorite-btn:hover {
  background: rgba(255, 152, 0, 0.8);
}

.favorite-btn.favorited {
  background: rgba(255, 152, 0, 0.8);
  opacity: 1;
}

.card-content {
  padding: 16px;
}

.card-content h3 {
  margin-bottom: 8px;
  color: #333;
}

.duration {
  color: #7b1fa2;
  font-size: 0.85rem;
  margin-bottom: 8px;
}

.desc {
  color: #666;
  font-size: 0.9rem;
  line-height: 1.5;
  margin-bottom: 8px;
}

.spots {
  color: #4caf50;
  font-size: 0.85rem;
  margin-bottom: 8px;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  padding-top: 8px;
  border-top: 1px solid #eee;
  font-size: 0.85rem;
}

.rating {
  color: #ff9800;
}

.empty-state {
  text-align: center;
  padding: 40px;
  background: white;
  border-radius: 8px;
  color: #999;
}
</style>
