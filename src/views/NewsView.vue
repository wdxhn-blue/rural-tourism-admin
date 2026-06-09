<template>
  <div class="news-page">
    <div class="container">
      <h1>旅游资讯公告</h1>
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
      <div class="news-list">
        <div v-for="news in newsList" :key="news.id" class="news-item">
          <div class="news-content">
            <h3>{{ news.title }}</h3>
            <p class="news-time">{{ news.publishTime }}</p>
            <p class="news-desc">{{ news.content }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { newsApi } from '@/api/modules'

const categories = ['全部', '旅游公告', '活动信息', '政策通知']
const selectedCategory = ref('全部')
const newsList = ref([])

const selectCategory = async (category) => {
  selectedCategory.value = category
  try {
    const res = category === '全部'
      ? await newsApi.getAll()
      : await newsApi.getByType(category)
    if (res.code === 200) {
      newsList.value = res.data || []
    }
  } catch (error) {
    console.error(error)
  }
}

onMounted(async () => {
  await selectCategory('全部')
})
</script>

<style scoped>
.news-page {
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

.category-tabs {
  display: flex;
  gap: 10px;
  margin-bottom: 30px;
}

.category-tabs button {
  padding: 8px 20px;
  border: 1px solid #2196f3;
  background: white;
  color: #2196f3;
  border-radius: 20px;
  cursor: pointer;
}

.category-tabs button.active {
  background: #2196f3;
  color: white;
}

.news-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.news-item {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.news-content h3 {
  margin-bottom: 8px;
  color: #333;
}

.news-time {
  color: #999;
  font-size: 0.85rem;
  margin-bottom: 12px;
}

.news-desc {
  color: #666;
  line-height: 1.6;
}
</style>
