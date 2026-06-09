<template>
  <div class="spots-page">
    <div class="container">
      <h1>景点导览</h1>
      <div class="search-bar">
        <input v-model="keyword" type="text" placeholder="搜索景点..." @keyup.enter="search" />
        <button @click="search">搜索</button>
      </div>
      <div v-if="spots.length > 0" class="card-grid">
        <div v-for="(spot, index) in spots" :key="spot.id" class="card" @click="goToDetail(spot.id)">
          <div class="card-image">
            <img :src="getSpotImage(spot, index)" :alt="spot.name" />
            <span class="card-badge">景点</span>
            <button class="favorite-btn" :class="{ 'favorited': isSpotFavorited(spot.id) }" @click.stop="toggleSpotFavorite(spot)">
              {{ isSpotFavorited(spot.id) ? '⭐' : '☆' }}
            </button>
          </div>
          <div class="card-content">
            <h3>{{ spot.name }}</h3>
            <p class="location" v-if="spot.location">{{ spot.location }}</p>
            <p class="desc">{{ spot.description }}</p>
            <div class="card-footer">
              <span class="rating" v-if="spot.rating">评分: {{ spot.rating }}</span>
              <span class="views" v-if="spot.viewCount">浏览: {{ spot.viewCount }}</span>
            </div>
          </div>
        </div>
      </div>
      <div v-else class="empty-state">
        <p>暂无景点数据，请检查后端服务是否启动</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { spotApi } from '@/api/modules'

const router = useRouter()
const keyword = ref('')
const spots = ref([])
const favoriteIds = ref(new Set())

const spotImages = [
  'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1510797215324-95aa89f43c33?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=400&h=300&fit=crop'
]

const getSpotImage = (spot, index) => {
  return spot.imageUrl || spot.image_url || spotImages[index % spotImages.length]
}

const loadFavorites = () => {
  const storedFavorites = JSON.parse(localStorage.getItem('favoriteSpots') || '[]')
  favoriteIds.value = new Set(storedFavorites.map(s => s.id))
}

const search = async () => {
  try {
    const res = keyword.value
      ? await spotApi.search(keyword.value)
      : await spotApi.getAll()
    if (res.code === 200) {
      spots.value = res.data || []
      // 保存数据到localStorage供详情页使用
      localStorage.setItem('allSpots', JSON.stringify(spots.value))
    }
    loadFavorites()
  } catch (error) {
    console.error(error)
  }
}

const goToDetail = (spotId) => {
  router.push(`/spots/${spotId}`)
}

const isSpotFavorited = (spotId) => {
  return favoriteIds.value.has(spotId)
}

const toggleSpotFavorite = (spot) => {
  const storedFavorites = JSON.parse(localStorage.getItem('favoriteSpots') || '[]')
  const index = storedFavorites.findIndex(s => s.id === spot.id)

  if (index > -1) {
    storedFavorites.splice(index, 1)
    favoriteIds.value.delete(spot.id)
  } else {
    storedFavorites.push({
      id: spot.id,
      name: spot.name,
      image: spot.imageUrl || spot.image_url,
      location: spot.location,
      description: spot.description
    })
    favoriteIds.value.add(spot.id)
  }

  localStorage.setItem('favoriteSpots', JSON.stringify(storedFavorites))
}

onMounted(async () => {
  await search()
})
</script>

<style scoped>
.spots-page {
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
  transition: all 0.3s;
  cursor: pointer;
}

.card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 15px rgba(0,0,0,0.15);
}

.card-image {
  height: 180px;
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
  left: 10px;
  background: rgba(46, 125, 50, 0.9);
  color: white;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 0.75rem;
}

.favorite-btn {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 36px;
  height: 36px;
  background: white;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  font-size: 1.3rem;
  box-shadow: 0 2px 4px rgba(0,0,0,0.2);
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.favorite-btn:hover {
  transform: scale(1.1);
}

.favorite-btn.favorited {
  background: #fff8e1;
}

.card-content {
  padding: 16px;
}

.card-content h3 {
  margin-bottom: 8px;
  color: #333;
}

.location {
  color: #4caf50;
  font-size: 0.85rem;
  margin-bottom: 8px;
}

.desc {
  color: #666;
  font-size: 0.9rem;
  line-height: 1.5;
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

.views {
  color: #999;
}

.empty-state {
  text-align: center;
  padding: 40px;
  background: white;
  border-radius: 8px;
  color: #999;
}
</style>
