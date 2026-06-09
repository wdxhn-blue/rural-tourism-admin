<template>
  <div class="foods-page">
    <div class="container">
      <h1>特色美食</h1>
      <div class="search-bar">
        <input v-model="keyword" type="text" placeholder="搜索美食..." @keyup.enter="search" />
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
      <div v-if="foods.length > 0" class="card-grid">
        <div v-for="(food, index) in foods" :key="food.id" class="card" @click="goToDetail(food.id)">
          <div class="card-image">
            <img :src="getFoodImage(food, index)" :alt="food.name" />
            <span class="card-badge">美食</span>
            <button class="favorite-btn" :class="{ 'favorited': isFoodFavorited(food.id) }" @click.stop="toggleFoodFavorite(food)">
              {{ isFoodFavorited(food.id) ? '⭐' : '☆' }}
            </button>
          </div>
          <div class="card-content">
            <h3>{{ food.name }}</h3>
            <span class="tag" v-if="food.category">{{ food.category }}</span>
            <p class="location" v-if="food.location">{{ food.location }}</p>
            <p class="desc">{{ food.description }}</p>
            <div class="card-footer">
              <span class="price" v-if="food.price">{{ food.price }}</span>
              <span class="rating" v-if="food.rating">评分: {{ food.rating }}</span>
            </div>
          </div>
        </div>
      </div>
      <div v-else class="empty-state">
        <p>暂无美食数据，请检查后端服务是否启动</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { foodApi } from '@/api/modules'

const router = useRouter()
const categories = ['全部', '农家菜', '特色小吃', '乡土美食']
const selectedCategory = ref('全部')
const foods = ref([])
const favoriteIds = ref(new Set())
const keyword = ref('')

const foodImages = [
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&h=300&fit=crop'
]

const loadFavorites = () => {
  const storedFavorites = JSON.parse(localStorage.getItem('favoriteFoods') || '[]')
  favoriteIds.value = new Set(storedFavorites.map(f => f.id))
}

const getFoodImage = (food, index) => {
  return food.imageUrl || food.image_url || foodImages[index % foodImages.length]
}

const goToDetail = (foodId) => {
  router.push(`/foods/${foodId}`)
}

const isFoodFavorited = (foodId) => {
  return favoriteIds.value.has(foodId)
}

const toggleFoodFavorite = (food) => {
  const storedFavorites = JSON.parse(localStorage.getItem('favoriteFoods') || '[]')
  const index = storedFavorites.findIndex(f => f.id === food.id)

  if (index > -1) {
    storedFavorites.splice(index, 1)
    favoriteIds.value.delete(food.id)
  } else {
    storedFavorites.push({
      id: food.id,
      name: food.name,
      image: food.imageUrl || food.image_url,
      category: food.category,
      location: food.location,
      description: food.description
    })
    favoriteIds.value.add(food.id)
  }

  localStorage.setItem('favoriteFoods', JSON.stringify(storedFavorites))
}

const search = async () => {
  try {
    const res = keyword.value
      ? await foodApi.search(keyword.value)
      : await foodApi.getAll()
    if (res.code === 200) {
      foods.value = res.data || []
      // 保存数据到localStorage供详情页使用
      localStorage.setItem('allFoods', JSON.stringify(foods.value))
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
      ? await foodApi.getAll()
      : await foodApi.getByCategory(category)
    if (res.code === 200) {
      foods.value = res.data || []
      // 保存数据到localStorage供详情页使用
      localStorage.setItem('allFoods', JSON.stringify(foods.value))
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
.foods-page {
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
  border: 1px solid #2e7d32;
  background: white;
  color: #2e7d32;
  border-radius: 20px;
  cursor: pointer;
}

.category-tabs button.active {
  background: #2e7d32;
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
  transition: all 0.3s;
  cursor: pointer;
}

.card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 15px rgba(0,0,0,0.15);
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
  left: 10px;
  background: rgba(230, 81, 0, 0.9);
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

.tag {
  display: inline-block;
  padding: 2px 8px;
  background: #fff3e0;
  color: #e65100;
  border-radius: 4px;
  font-size: 0.8rem;
  margin-bottom: 8px;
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

.price {
  color: #e65100;
  font-weight: bold;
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
