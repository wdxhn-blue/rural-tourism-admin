<template>
  <div class="homestays-page">
    <div class="container">
      <h1>民宿住宿</h1>
      <div class="search-bar">
        <input v-model="keyword" type="text" placeholder="搜索民宿..." @keyup.enter="search" />
        <button @click="search">搜索</button>
      </div>
      <div v-if="homestays.length > 0" class="card-grid">
        <div v-for="(homestay, index) in homestays" :key="homestay.id" class="card" @click="goToDetail(homestay.id)">
          <div class="card-image">
            <img :src="getHomestayImage(homestay, index)" :alt="homestay.name" />
            <span class="card-badge">民宿</span>
            <button class="favorite-btn" :class="{ 'favorited': isHomestayFavorited(homestay.id) }" @click.stop="toggleHomestayFavorite(homestay)">
              {{ isHomestayFavorited(homestay.id) ? '⭐' : '☆' }}
            </button>
          </div>
          <div class="card-content">
            <h3>{{ homestay.name }}</h3>
            <p class="address" v-if="homestay.address">{{ homestay.address }}</p>
            <p class="desc">{{ homestay.description }}</p>
            <div class="card-footer">
              <span class="price" v-if="homestay.price">{{ homestay.price }}</span>
              <span class="contact" v-if="homestay.contact">{{ homestay.contact }}</span>
            </div>
          </div>
        </div>
      </div>
      <div v-else class="empty-state">
        <p>暂无民宿数据，请检查后端服务是否启动</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { homestayApi } from '@/api/modules'

const router = useRouter()
const keyword = ref('')
const homestays = ref([])
const favoriteIds = ref(new Set())

const homestayImages = [
  'https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1587061949409-02df41d5e562?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400&h=300&fit=crop'
]

const loadFavorites = () => {
  const storedFavorites = JSON.parse(localStorage.getItem('favoriteHomestays') || '[]')
  favoriteIds.value = new Set(storedFavorites.map(h => h.id))
}

const getHomestayImage = (homestay, index) => {
  return homestay.imageUrl || homestay.image_url || homestayImages[index % homestayImages.length]
}

const goToDetail = (homestayId) => {
  router.push(`/homestays/${homestayId}`)
}

const isHomestayFavorited = (homestayId) => {
  return favoriteIds.value.has(homestayId)
}

const toggleHomestayFavorite = (homestay) => {
  const storedFavorites = JSON.parse(localStorage.getItem('favoriteHomestays') || '[]')
  const index = storedFavorites.findIndex(h => h.id === homestay.id)

  if (index > -1) {
    storedFavorites.splice(index, 1)
    favoriteIds.value.delete(homestay.id)
  } else {
    storedFavorites.push({
      id: homestay.id,
      name: homestay.name,
      image: homestay.imageUrl || homestay.image_url,
      address: homestay.address,
      description: homestay.description
    })
    favoriteIds.value.add(homestay.id)
  }

  localStorage.setItem('favoriteHomestays', JSON.stringify(storedFavorites))
}

const search = async () => {
  try {
    const res = keyword.value
      ? await homestayApi.search(keyword.value)
      : await homestayApi.getAll()
    if (res.code === 200) {
      homestays.value = res.data || []
    }
    loadFavorites()
  } catch (error) {
    console.error(error)
  }
}

onMounted(async () => {
  await search()
})
</script>

<style scoped>
.homestays-page {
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
  background: #1565c0;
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
  background: rgba(21, 101, 192, 0.9);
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
  background: #e3f2fd;
}

.card-content {
  padding: 16px;
}

.card-content h3 {
  margin-bottom: 8px;
  color: #333;
}

.address {
  color: #1565c0;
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

.price {
  color: #1565c0;
  font-weight: bold;
}

.contact {
  color: #666;
  font-size: 0.85rem;
}

.empty-state {
  text-align: center;
  padding: 40px;
  background: white;
  border-radius: 8px;
  color: #999;
}
</style>
