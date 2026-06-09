<template>
  <div class="cultures-page">
    <div class="container">
      <h1>民俗文化</h1>
      <div class="search-bar">
        <input v-model="keyword" type="text" placeholder="搜索文化..." @keyup.enter="search" />
        <button @click="search">搜索</button>
      </div>
      <div class="category-tabs">
        <button
          v-for="cat in categories"
          :key="cat"
          :class="{ active: selectedCategory === cat }"
          @click="selectCategory(cat)"
        >
          {{ cat }}
        </button>
      </div>
      <div v-if="cultures.length > 0" class="card-grid">
        <router-link v-for="(culture, index) in cultures" :key="culture.id" :to="`/cultures/${culture.id}`" class="card-link">
          <div class="card">
            <div class="card-image">
              <img :src="getCultureImage(culture, index)" :alt="culture.name" />
              <span class="card-badge">文化</span>
              <button class="favorite-btn" :class="{ favorited: isCultureFavorited(culture.id) }" @click.stop="toggleCultureFavorite(culture)">
                {{ isCultureFavorited(culture.id) ? '⭐' : '☆' }}
              </button>
            </div>
            <div class="card-content">
              <h3>{{ culture.name }}</h3>
              <span class="tag" v-if="culture.category">{{ culture.category }}</span>
              <p class="desc">{{ culture.description }}</p>
              <p class="history" v-if="culture.history">历史: {{ culture.history }}</p>
            </div>
          </div>
        </router-link>
      </div>
      <div v-else class="empty-state">
        <p>暂无文化数据，请检查后端服务是否启动</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { cultureApi } from '@/api/modules'

const categories = ['全部', '传统节日', '民俗技艺', '民间艺术']
const selectedCategory = ref('全部')
const cultures = ref([])
const favoriteIds = ref(new Set())
const keyword = ref('')

const cultureImages = [
  'https://images.unsplash.com/photo-1513077202514-c511b41bd4c7?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1461360370896-922624d12a74?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1533148873852-2c98b4b2c0e2?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1504196606672-aef5c9cefc92?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&h=300&fit=crop'
]

const getCultureImage = (culture, index) => {
  return culture.imageUrl || culture.image_url || cultureImages[index % cultureImages.length]
}

const loadFavorites = () => {
  const storedFavorites = JSON.parse(localStorage.getItem('favoriteCultures') || '[]')
  favoriteIds.value = new Set(storedFavorites.map(c => c.id))
}

const isCultureFavorited = (cultureId) => {
  return favoriteIds.value.has(cultureId)
}

const toggleCultureFavorite = (culture) => {
  const storedFavorites = JSON.parse(localStorage.getItem('favoriteCultures') || '[]')
  const index = storedFavorites.findIndex(c => c.id === culture.id)

  if (index > -1) {
    storedFavorites.splice(index, 1)
    favoriteIds.value.delete(culture.id)
  } else {
    storedFavorites.push({
      id: culture.id,
      name: culture.name,
      image: culture.imageUrl || culture.image_url,
      category: culture.category,
      description: culture.description
    })
    favoriteIds.value.add(culture.id)
  }

  localStorage.setItem('favoriteCultures', JSON.stringify(storedFavorites))
}

const search = async () => {
  try {
    const res = keyword.value
      ? await cultureApi.search(keyword.value)
      : await cultureApi.getAll()
    if (res.code === 200) {
      cultures.value = res.data || []
    }
    loadFavorites()
  } catch (error) {
    console.error(error)
  }
}

const selectCategory = async (category) => {
  selectedCategory.value = category
  try {
    const res = category === '全部'
      ? await cultureApi.getAll()
      : await cultureApi.getByCategory(category)
    if (res.code === 200) {
      cultures.value = res.data || []
    }
    loadFavorites()
  } catch (error) {
    console.error(error)
  }
}

onMounted(async () => {
  await selectCategory('全部')
})
</script>

<style scoped>
.cultures-page {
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

.category-tabs {
  display: flex;
  gap: 10px;
  margin-bottom: 30px;
}

.category-tabs button {
  padding: 8px 20px;
  border: 1px solid #ff8f00;
  background: white;
  color: #ff8f00;
  border-radius: 20px;
  cursor: pointer;
}

.category-tabs button.active {
  background: #ff8f00;
  color: white;
}

.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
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
  background: rgba(255, 143, 0, 0.9);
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

.tag {
  display: inline-block;
  padding: 2px 8px;
  background: #fff8e1;
  color: #ff8f00;
  border-radius: 4px;
  font-size: 0.8rem;
  margin-bottom: 8px;
}

.desc {
  color: #666;
  font-size: 0.9rem;
  line-height: 1.5;
  margin-bottom: 8px;
}

.history {
  color: #8d6e63;
  font-size: 0.85rem;
  font-style: italic;
  padding-top: 8px;
  border-top: 1px solid #eee;
}

.empty-state {
  text-align: center;
  padding: 40px;
  background: white;
  border-radius: 8px;
  color: #999;
}
</style>
