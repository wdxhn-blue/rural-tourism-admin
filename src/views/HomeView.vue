<template>
  <div class="home">
    <header class="header">
      <div class="container">
        <h1 class="title">乡村休闲旅游导览应用</h1>
        <p class="subtitle">发现乡村之美，体验田园风情</p>
        <div class="search-box">
          <input
            v-model="searchKeyword"
            type="text"
            placeholder="搜索景点、美食、民宿、文化..."
            @keyup.enter="handleSearch"
          />
          <button @click="handleSearch">搜索</button>
          <button v-if="isSearching" @click="resetSearch" class="reset-btn">重置</button>
        </div>
      </div>
    </header>

    <main class="main">
      <section class="section" v-if="isSearching">
        <div class="search-result-header">
          <h2>搜索结果</h2>
          <p class="search-keyword">关键词: "{{ searchKeyword }}"</p>
        </div>

        <div v-if="searchResults.spots.length > 0" class="search-result-section">
          <h3>景点</h3>
          <div class="card-grid">
            <div v-for="(spot, index) in searchResults.spots" :key="spot.id" class="card">
              <div class="card-image">
                <img :src="getSpotImage(spot, index)" :alt="spot.name" />
                <span class="card-badge">景点</span>
              </div>
              <div class="card-content">
                <h3>{{ spot.name }}</h3>
                <p class="location" v-if="spot.location">{{ spot.location }}</p>
                <p class="desc">{{ spot.description }}</p>
                <div class="card-footer">
                  <span class="rating" v-if="spot.rating">评分: {{ spot.rating }}</span>
                  <span class="views" v-if="spot.viewCount">浏览: {{ spot.viewCount }}</span>
                </div>
                <div class="card-actions">
                  <button class="btn btn-primary" @click="viewDetail('spot', spot.id)">查看详情</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-if="searchResults.foods.length > 0" class="search-result-section">
          <h3>美食</h3>
          <div class="card-grid">
            <div v-for="(food, index) in searchResults.foods" :key="food.id" class="card">
              <div class="card-image">
                <img :src="getFoodImage(food, index)" :alt="food.name" />
                <span class="card-badge">美食</span>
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
                <div class="card-actions">
                  <button class="btn btn-primary" @click="viewDetail('food', food.id)">查看详情</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-if="searchResults.homestays.length > 0" class="search-result-section">
          <h3>民宿</h3>
          <div class="card-grid">
            <div v-for="(homestay, index) in searchResults.homestays" :key="homestay.id" class="card">
              <div class="card-image">
                <img :src="getHomestayImage(homestay, index)" :alt="homestay.name" />
                <span class="card-badge">民宿</span>
              </div>
              <div class="card-content">
                <h3>{{ homestay.name }}</h3>
                <p class="location" v-if="homestay.address">{{ homestay.address }}</p>
                <p class="desc">{{ homestay.description }}</p>
                <div class="card-footer">
                  <span class="price" v-if="homestay.price">{{ homestay.price }}</span>
                  <span class="contact" v-if="homestay.contact">{{ homestay.contact }}</span>
                </div>
                <div class="card-actions">
                  <button class="btn btn-primary" @click="viewDetail('homestay', homestay.id)">查看详情</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-if="searchResults.cultures.length > 0" class="search-result-section">
          <h3>民俗文化</h3>
          <div class="card-grid">
            <div v-for="(culture, index) in searchResults.cultures" :key="culture.id" class="card">
              <div class="card-image">
                <img :src="getCultureImage(culture, index)" :alt="culture.name" />
                <span class="card-badge">文化</span>
              </div>
              <div class="card-content">
                <h3>{{ culture.name }}</h3>
                <span class="tag" v-if="culture.category">{{ culture.category }}</span>
                <p class="desc">{{ culture.description }}</p>
                <p class="history" v-if="culture.history">{{ culture.history }}</p>
                <div class="card-actions">
                  <button class="btn btn-primary" @click="viewDetail('culture', culture.id)">查看详情</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-if="searchResults.news.length > 0" class="search-result-section">
          <h3>旅游资讯</h3>
          <div class="news-list">
            <div v-for="item in searchResults.news" :key="item.id" class="news-item">
              <span class="news-type" :class="getNewsTypeClass(item.type)">{{ item.type }}</span>
              <h3>{{ item.title }}</h3>
              <p class="news-time">{{ formatDate(item.publishTime) }}</p>
              <p class="news-desc">{{ item.content }}</p>
              <div class="news-actions">
                <button class="btn btn-secondary" @click="goToNewsDetail(item.id)">查看详情</button>
              </div>
            </div>
          </div>
        </div>

        <div v-if="!hasSearchResults" class="empty-state">
          <p>未找到相关内容</p>
        </div>
      </section>

      <div v-else-if="loading" class="loading-state">
        <div class="loading-spinner"></div>
        <p>加载中...</p>
      </div>

      <div v-else-if="error" class="error-state">
        <p>{{ error }}</p>
        <button class="btn btn-primary" @click="loadData">重新加载</button>
      </div>

      <div v-else>
        <section class="section" id="spots">
          <div class="section-header">
            <h2>热门景点</h2>
            <router-link to="/spots" class="view-more">查看更多 →</router-link>
          </div>
          <div v-if="spots.length > 0" class="card-grid">
            <div v-for="(spot, index) in spots" :key="spot.id" class="card">
              <div class="card-image">
                <img :src="getSpotImage(spot, index)" :alt="spot.name" />
                <span class="card-badge">景点</span>
              </div>
              <div class="card-content">
                <h3>{{ spot.name }}</h3>
                <p class="location" v-if="spot.location">{{ spot.location }}</p>
                <p class="desc">{{ spot.description }}</p>
                <div class="card-footer">
                  <span class="rating" v-if="spot.rating">评分: {{ spot.rating }}</span>
                  <span class="views" v-if="spot.viewCount">浏览: {{ spot.viewCount }}</span>
                </div>
                <div class="card-actions">
                  <button class="btn btn-primary" @click="viewDetail('spot', spot.id)">查看详情</button>
                </div>
              </div>
            </div>
          </div>
          <div v-else class="empty-state">
            <p>暂无景点数据，请检查后端服务是否启动</p>
          </div>
        </section>

        <section class="section" id="foods">
          <div class="section-header">
            <h2>特色美食</h2>
            <router-link to="/foods" class="view-more">查看更多 →</router-link>
          </div>
          <div v-if="foods.length > 0" class="card-grid">
            <div v-for="(food, index) in foods" :key="food.id" class="card">
              <div class="card-image">
                <img :src="getFoodImage(food, index)" :alt="food.name" />
                <span class="card-badge">美食</span>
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
                <div class="card-actions">
                  <button class="btn btn-primary" @click="viewDetail('food', food.id)">查看详情</button>
                </div>
              </div>
            </div>
          </div>
          <div v-else class="empty-state">
            <p>暂无美食数据，请检查后端服务是否启动</p>
          </div>
        </section>

        <section class="section" id="homestays">
          <div class="section-header">
            <h2>民宿住宿</h2>
            <router-link to="/homestays" class="view-more">查看更多 →</router-link>
          </div>
          <div v-if="homestays.length > 0" class="card-grid">
            <div v-for="(homestay, index) in homestays" :key="homestay.id" class="card">
              <div class="card-image">
                <img :src="getHomestayImage(homestay, index)" :alt="homestay.name" />
                <span class="card-badge">民宿</span>
              </div>
              <div class="card-content">
                <h3>{{ homestay.name }}</h3>
                <p class="location" v-if="homestay.address">{{ homestay.address }}</p>
                <p class="desc">{{ homestay.description }}</p>
                <div class="card-footer">
                  <span class="price" v-if="homestay.price">{{ homestay.price }}</span>
                  <span class="contact" v-if="homestay.contact">{{ homestay.contact }}</span>
                </div>
                <div class="card-actions">
                  <button class="btn btn-primary" @click="viewDetail('homestay', homestay.id)">查看详情</button>
                </div>
              </div>
            </div>
          </div>
          <div v-else class="empty-state">
            <p>暂无民宿数据，请检查后端服务是否启动</p>
          </div>
        </section>

        <section class="section" id="cultures">
          <div class="section-header">
            <h2>民俗文化</h2>
            <router-link to="/cultures" class="view-more">查看更多 →</router-link>
          </div>
          <div v-if="cultures.length > 0" class="card-grid">
            <div v-for="(culture, index) in cultures" :key="culture.id" class="card">
              <div class="card-image">
                <img :src="getCultureImage(culture, index)" :alt="culture.name" />
                <span class="card-badge">文化</span>
              </div>
              <div class="card-content">
                <h3>{{ culture.name }}</h3>
                <span class="tag" v-if="culture.category">{{ culture.category }}</span>
                <p class="desc">{{ culture.description }}</p>
                <p class="history" v-if="culture.history">{{ culture.history }}</p>
                <div class="card-actions">
                  <button class="btn btn-primary" @click="viewDetail('culture', culture.id)">查看详情</button>
                </div>
              </div>
            </div>
          </div>
          <div v-else class="empty-state">
            <p>暂无文化数据，请检查后端服务是否启动</p>
          </div>
        </section>

        <section class="section" id="news">
          <div class="section-header">
            <h2>旅游资讯</h2>
            <router-link to="/news" class="view-more">查看更多 →</router-link>
          </div>
          <div v-if="news.length > 0" class="news-list">
            <div v-for="item in news" :key="item.id" class="news-item">
              <span class="news-type" :class="getNewsTypeClass(item.type)">{{ item.type }}</span>
              <h3>{{ item.title }}</h3>
              <p class="news-time">{{ formatDate(item.publishTime) }}</p>
              <p class="news-desc">{{ item.content }}</p>
              <div class="news-actions">
                <button class="btn btn-secondary" @click="goToNewsDetail(item.id)">查看详情</button>
              </div>
            </div>
          </div>
          <div v-else class="empty-state">
            <p>暂无资讯数据，请检查后端服务是否启动</p>
          </div>
        </section>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { spotApi, foodApi, cultureApi, newsApi, homestayApi } from '@/api/modules'

const router = useRouter()
const route = useRoute()
const searchKeyword = ref('')
const spots = ref([])
const foods = ref([])
const homestays = ref([])
const cultures = ref([])
const news = ref([])
const allSpots = ref([])
const allFoods = ref([])
const allHomestays = ref([])
const allCultures = ref([])
const allNews = ref([])
const isSearching = ref(false)
const searchResults = ref({
  spots: [],
  foods: [],
  homestays: [],
  cultures: [],
  news: []
})
const loading = ref(false)
const error = ref('')

const hasSearchResults = computed(() => {
  return searchResults.value.spots.length > 0 ||
    searchResults.value.foods.length > 0 ||
    searchResults.value.homestays.length > 0 ||
    searchResults.value.cultures.length > 0 ||
    searchResults.value.news.length > 0
})

const spotImages = [
  'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1510797215324-95aa89f43c33?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1488714370541-8822e041f119?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1507525428034-b723cf96123e?w=400&h=300&fit=crop'
]

const foodImages = [
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1516684660071-82338985a539?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1563245372-f38714f8ae85?w=400&h=300&fit=crop'
]

const homestayImages = [
  'https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1587061949409-02df41d5e562?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=400&h=300&fit=crop'
]

const cultureImages = [
  'https://images.unsplash.com/photo-1513077202514-c511b41bd4c7?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1461360370896-922624d12a74?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1533148873852-2c98b4b2c0e2?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1504196606672-aef5c9cefc92?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1513077202514-c511b41bd4c7?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1461360370896-922624d12a74?w=400&h=300&fit=crop'
]

const getSpotImage = (spot, index) => {
  return spot.imageUrl || spot.image_url || spotImages[index % spotImages.length]
}

const getFoodImage = (food, index) => {
  return food.imageUrl || food.image_url || foodImages[index % foodImages.length]
}

const getHomestayImage = (homestay, index) => {
  return homestay.imageUrl || homestay.image_url || homestayImages[index % homestayImages.length]
}

const getCultureImage = (culture, index) => {
  return culture.imageUrl || culture.image_url || cultureImages[index % cultureImages.length]
}

const viewDetail = (type, id) => {
  console.log(`查看${type}详情，ID: ${id}`)
  if (type === 'spot') {
    router.push(`/spots/${id}`)
  } else if (type === 'food') {
    router.push(`/foods/${id}`)
  } else if (type === 'homestay') {
    router.push(`/homestays/${id}`)
  } else if (type === 'culture') {
    router.push(`/cultures/${id}`)
  }
}

const goToNewsDetail = (id) => {
  router.push(`/news/${id}`)
}

const formatDate = (date) => {
  if (!date) return ''
  const d = new Date(date)
  return d.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })
}

const getNewsTypeClass = (type) => {
  const typeMap = {
    '旅游公告': 'type-notice',
    '活动信息': 'type-activity',
    '政策通知': 'type-policy'
  }
  return typeMap[type] || 'type-default'
}

const handleSearch = () => {
  if (!searchKeyword.value.trim()) {
    resetSearch()
    return
  }

  isSearching.value = true
  const keyword = searchKeyword.value.toLowerCase().trim()

  searchResults.value.spots = allSpots.value.filter(spot => {
    const name = (spot.name || '').toLowerCase()
    const description = (spot.description || '').toLowerCase()
    const category = (spot.category || '').toLowerCase()
    return name.includes(keyword) || description.includes(keyword) || category.includes(keyword)
  })

  searchResults.value.foods = allFoods.value.filter(food => {
    const name = (food.name || '').toLowerCase()
    const description = (food.description || '').toLowerCase()
    const category = (food.category || '').toLowerCase()
    return name.includes(keyword) || description.includes(keyword) || category.includes(keyword)
  })

  searchResults.value.homestays = allHomestays.value.filter(homestay => {
    const name = (homestay.name || '').toLowerCase()
    const description = (homestay.description || '').toLowerCase()
    return name.includes(keyword) || description.includes(keyword)
  })

  searchResults.value.cultures = allCultures.value.filter(culture => {
    const name = (culture.name || '').toLowerCase()
    const description = (culture.description || '').toLowerCase()
    const category = (culture.category || '').toLowerCase()
    return name.includes(keyword) || description.includes(keyword) || category.includes(keyword)
  })

  searchResults.value.news = allNews.value.filter(news => {
    const title = (news.title || '').toLowerCase()
    const content = (news.content || '').toLowerCase()
    return title.includes(keyword) || content.includes(keyword)
  })
}

watch(() => route.query.scrollTo, (newValue) => {
  if (newValue) {
    setTimeout(() => {
      const element = document.getElementById(newValue)
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' })
      }
    }, 100)
  }
}, { immediate: true })

const resetSearch = () => {
  isSearching.value = false
  searchKeyword.value = ''
  searchResults.value = {
    spots: [],
    foods: [],
    homestays: [],
    cultures: [],
    news: []
  }
}

const loadData = async () => {
  loading.value = true
  error.value = ''

  try {
    const [spotRes, foodRes, homestayRes, cultureRes, newsRes] = await Promise.all([
      spotApi.getAll(),
      foodApi.getAll(),
      homestayApi.getAll(),
      cultureApi.getAll(),
      newsApi.getAll()
    ])

    if (spotRes.code === 200) {
      allSpots.value = spotRes.data || []
      spots.value = spotRes.data || []
    }
    if (foodRes.code === 200) {
      allFoods.value = foodRes.data || []
      foods.value = foodRes.data || []
    }
    if (homestayRes.code === 200) {
      allHomestays.value = homestayRes.data || []
      homestays.value = homestayRes.data || []
    }
    if (cultureRes.code === 200) {
      allCultures.value = cultureRes.data || []
      cultures.value = cultureRes.data || []
    }
    if (newsRes.code === 200) {
      allNews.value = newsRes.data || []
      news.value = (newsRes.data || []).slice(0, 3)
    }
  } catch (err) {
    error.value = '加载数据失败，请检查网络连接或后端服务'
    console.error('Failed to load data:', err)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.home {
  min-height: 100vh;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.header {
  background: linear-gradient(135deg, #2e7d32 0%, #4caf50 100%);
  color: white;
  padding: 60px 0;
  text-align: center;
}

.title {
  font-size: 2.5rem;
  margin-bottom: 10px;
}

.subtitle {
  font-size: 1.2rem;
  margin-bottom: 30px;
  opacity: 0.9;
}

.search-box {
  display: flex;
  justify-content: center;
  gap: 10px;
  max-width: 600px;
  margin: 0 auto;
  flex-wrap: wrap;
}

.search-box input {
  flex: 1;
  padding: 12px 20px;
  border: none;
  border-radius: 25px;
  font-size: 1rem;
  min-width: 200px;
}

.search-box button {
  padding: 12px 30px;
  background: white;
  color: #2e7d32;
  border: none;
  border-radius: 25px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: bold;
}

.search-box .reset-btn {
  background: #f5f5f5;
  color: #666;
}

.main {
  max-width: 1200px;
  margin: 40px auto;
  padding: 0 20px;
}

.section {
  margin-bottom: 50px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h2 {
  font-size: 1.8rem;
  color: #2e7d32;
  padding-bottom: 10px;
  border-bottom: 2px solid #e8f5e9;
  flex: 1;
}

.view-more {
  color: #4caf50;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.3s;
}

.view-more:hover {
  color: #2e7d32;
  text-decoration: underline;
}

.search-result-header {
  margin-bottom: 30px;
}

.search-result-header h2 {
  margin-bottom: 10px;
  color: #2e7d32;
  font-size: 1.8rem;
  padding-bottom: 10px;
  border-bottom: 2px solid #e8f5e9;
}

.search-keyword {
  color: #666;
  font-size: 1rem;
  margin-bottom: 20px;
}

.search-result-section {
  margin-bottom: 40px;
}

.search-result-section h3 {
  color: #333;
  margin-bottom: 15px;
  font-size: 1.4rem;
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
  transition: transform 0.3s, box-shadow 0.3s;
  display: flex;
  flex-direction: column;
}

.card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 16px rgba(0,0,0,0.15);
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
  transition: transform 0.3s;
}

.card:hover .card-image img {
  transform: scale(1.05);
}

.card-badge {
  position: absolute;
  top: 10px;
  right: 10px;
  background: rgba(46, 125, 50, 0.9);
  color: white;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 500;
}

.card-content {
  padding: 16px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.card-content h3 {
  font-size: 1.1rem;
  margin-bottom: 8px;
  color: #333;
  flex-shrink: 0;
}

.location {
  color: #4caf50;
  font-size: 0.85rem;
  margin-bottom: 8px;
  flex-shrink: 0;
}

.desc {
  color: #666;
  font-size: 0.9rem;
  line-height: 1.5;
  margin-bottom: 12px;
  flex: 1;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  padding-top: 12px;
  border-top: 1px solid #eee;
  font-size: 0.85rem;
  margin-bottom: 12px;
  flex-shrink: 0;
}

.rating {
  color: #ff9800;
}

.price {
  color: #e65100;
  font-weight: bold;
}

.views {
  color: #999;
}

.contact {
  color: #1976d2;
  font-size: 0.8rem;
}

.tag {
  display: inline-block;
  padding: 2px 8px;
  background: #fff8e1;
  color: #ff8f00;
  border-radius: 4px;
  font-size: 0.75rem;
  margin-bottom: 8px;
  flex-shrink: 0;
}

.history {
  color: #8d6e63;
  font-size: 0.85rem;
  font-style: italic;
  margin-top: 8px;
  flex-shrink: 0;
}

.card-actions {
  margin-top: auto;
  padding-top: 12px;
  border-top: 1px solid #eee;
}

.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.3s;
  width: 100%;
}

.btn-primary {
  background: #2e7d32;
  color: white;
}

.btn-primary:hover {
  background: #1b5e20;
}

.btn-secondary {
  background: #f5f5f5;
  color: #333;
  border: 1px solid #ddd;
}

.btn-secondary:hover {
  background: #e0e0e0;
}

.news-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.news-item {
  background: white;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  transition: transform 0.3s, box-shadow 0.3s;
}

.news-item:hover {
  transform: translateY(-3px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.news-type {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 0.75rem;
  margin-bottom: 8px;
}

.type-notice {
  background: #e3f2fd;
  color: #1976d2;
}

.type-activity {
  background: #fff3e0;
  color: #e65100;
}

.type-policy {
  background: #e8f5e9;
  color: #2e7d32;
}

.type-default {
  background: #f5f5f5;
  color: #666;
}

.news-item h3 {
  font-size: 1.1rem;
  margin-bottom: 6px;
  color: #333;
}

.news-time {
  color: #999;
  font-size: 0.85rem;
  margin-bottom: 8px;
}

.news-desc {
  color: #666;
  font-size: 0.9rem;
  line-height: 1.5;
  margin-bottom: 12px;
}

.news-actions {
  text-align: right;
}

.empty-state {
  text-align: center;
  padding: 40px;
  background: white;
  border-radius: 8px;
  color: #999;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.loading-state {
  text-align: center;
  padding: 60px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  margin: 40px 0;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #2e7d32;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 20px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.error-state {
  text-align: center;
  padding: 40px;
  background: white;
  border-radius: 8px;
  color: #d32f2f;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  margin: 40px 0;
}

.error-state button {
  margin-top: 20px;
}

@media (max-width: 768px) {
  .search-box {
    flex-direction: column;
    align-items: center;
  }

  .search-box input {
    width: 100%;
  }

  .search-box button {
    width: 100%;
  }

  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .card-grid {
    grid-template-columns: 1fr;
  }

  .card-image {
    height: 160px;
  }
}

@media (min-width: 769px) and (max-width: 1024px) {
  .card-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1025px) and (max-width: 1199px) {
  .card-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (min-width: 1200px) {
  .card-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}
</style>
