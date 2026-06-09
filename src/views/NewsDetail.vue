<template>
  <div class="news-detail">
    <header class="header">
      <div class="container">
        <h1 class="title">乡村休闲旅游导览应用</h1>
        <p class="subtitle">发现乡村之美，体验田园风情</p>
      </div>
    </header>

    <nav class="nav">
      <div class="container">
        <router-link to="/">首页</router-link>
        <router-link to="/spots">景点导览</router-link>
        <router-link to="/foods">特色美食</router-link>
        <router-link to="/homestays">民宿住宿</router-link>
        <router-link to="/routes">游玩路线</router-link>
        <router-link to="/cultures">民俗文化</router-link>
        <router-link to="/news">旅游资讯</router-link>
      </div>
    </nav>

    <main class="main">
      <div class="container">
        <div v-if="loading" class="loading-state">
          <div class="loading-spinner"></div>
          <p>加载中...</p>
        </div>

        <div v-else-if="error" class="error-state">
          <p>{{ error }}</p>
          <button class="btn btn-primary" @click="loadNewsDetail">重新加载</button>
        </div>

        <article v-else-if="newsDetail" class="news-article">
          <div class="news-header">
            <span class="news-type" :class="getNewsTypeClass(newsDetail.type)">{{ newsDetail.type }}</span>
            <h1 class="news-title">{{ newsDetail.title }}</h1>
            <p class="news-meta">
              <span class="news-date">{{ formatDate(newsDetail.publishTime || newsDetail.date) }}</span>
              <span class="news-views" v-if="newsDetail.viewCount">浏览: {{ newsDetail.viewCount }}</span>
            </p>
          </div>

          <div class="news-summary" v-if="newsDetail.summary">
            <p>{{ newsDetail.summary }}</p>
          </div>

          <div class="news-content" v-if="newsDetail.content">
            <p v-for="(paragraph, index) in formatContent(newsDetail.content)" :key="index">{{ paragraph }}</p>
          </div>

          <div v-if="newsDetail.images && newsDetail.images.length > 0" class="news-images">
            <h2>相关图片</h2>
            <div class="image-grid">
              <div
                v-for="(image, index) in newsDetail.images"
                :key="index"
                class="image-item"
                @click="previewImage(index)"
              >
                <img :src="image" :alt="`图片${index + 1}`" />
              </div>
            </div>
          </div>
          <div v-else class="news-images">
            <h2>相关图片</h2>
            <div class="image-grid">
              <div class="image-item">
                <img src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800" alt="默认图片" />
              </div>
            </div>
          </div>

          <div class="news-actions">
            <button class="btn btn-secondary" @click="goBack">返回列表</button>
          </div>
        </article>

        <div v-else class="empty-state">
          <p>未找到相关资讯</p>
          <button class="btn btn-primary" @click="goBack">返回列表</button>
        </div>
      </div>
    </main>

    <footer class="footer">
      <p>&copy; 2024 乡村休闲旅游导览应用. All rights reserved.</p>
    </footer>

    <div v-if="previewVisible" class="image-preview" @click="closePreview">
      <button class="preview-close" @click="closePreview">×</button>
      <button class="preview-prev" @click.stop="prevImage">❮</button>
      <img :src="previewImages[previewIndex]" alt="预览图片" />
      <button class="preview-next" @click.stop="nextImage">❯</button>
      <div class="preview-indicator">
        {{ previewIndex + 1 }} / {{ previewImages.length }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '@/api/index'

const route = useRoute()
const router = useRouter()

const newsDetail = ref(null)
const loading = ref(false)
const error = ref('')
const previewVisible = ref(false)
const previewImages = ref([])
const previewIndex = ref(0)

const getNewsTypeClass = (type) => {
  const typeMap = {
    '旅游公告': 'type-notice',
    '活动信息': 'type-activity',
    '政策通知': 'type-policy'
  }
  return typeMap[type] || 'type-default'
}

const formatDate = (date) => {
  if (!date) return ''
  const d = new Date(date)
  return d.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })
}

const formatContent = (content) => {
  if (!content) return []
  return content.split('\n').filter(p => p.trim())
}

const loadNewsDetail = async () => {
  const newsId = route.params.id
  if (!newsId) {
    error.value = '无效的资讯ID'
    return
  }

  loading.value = true
  error.value = ''

  try {
    const res = await api.get(`/news/${newsId}`)
    if (res.code === 200 && res.data) {
      newsDetail.value = res.data
      if (newsDetail.value.images && newsDetail.value.images.length > 0) {
        previewImages.value = newsDetail.value.images
      } else {
        previewImages.value = getDefaultImages()
      }
    } else {
      error.value = '未找到相关资讯'
    }
  } catch (err) {
    error.value = '加载失败，请检查网络连接'
    console.error('Failed to load news detail:', err)
  } finally {
    loading.value = false
  }
}

const getDefaultImages = () => {
  return [
    'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800',
    'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800',
    'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800'
  ]
}

const goBack = () => {
  router.push({
    path: '/',
    query: { scrollTo: 'news' }
  })
}

const previewImage = (index) => {
  previewIndex.value = index
  previewVisible.value = true
}

const closePreview = () => {
  previewVisible.value = false
}

const prevImage = () => {
  previewIndex.value = (previewIndex.value - 1 + previewImages.value.length) % previewImages.value.length
}

const nextImage = () => {
  previewIndex.value = (previewIndex.value + 1) % previewImages.value.length
}

onMounted(() => {
  loadNewsDetail()
})
</script>

<style scoped>
.news-detail {
  min-height: 100vh;
  background: #f5f5f5;
}

.container {
  max-width: 900px;
  margin: 0 auto;
  padding: 0 20px;
}

.header {
  background: linear-gradient(135deg, #2e7d32 0%, #4caf50 100%);
  color: white;
  padding: 40px 0;
  text-align: center;
}

.title {
  font-size: 2rem;
  margin-bottom: 10px;
}

.subtitle {
  font-size: 1rem;
  opacity: 0.9;
}

.nav {
  background: white;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  padding: 15px 0;
}

.nav .container {
  display: flex;
  justify-content: center;
  gap: 30px;
  flex-wrap: wrap;
  max-width: 1200px;
}

.nav a {
  color: #333;
  font-weight: 500;
  padding: 8px 16px;
  border-radius: 4px;
  transition: all 0.3s;
}

.nav a:hover {
  background: #e8f5e9;
  color: #2e7d32;
}

.main {
  padding: 40px 0;
}

.loading-state {
  text-align: center;
  padding: 60px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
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

.error-state,
.empty-state {
  text-align: center;
  padding: 40px;
  background: white;
  border-radius: 8px;
  color: #d32f2f;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.empty-state {
  color: #999;
}

.news-article {
  background: white;
  border-radius: 8px;
  padding: 40px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.news-header {
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid #eee;
}

.news-type {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 0.85rem;
  margin-bottom: 15px;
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

.news-title {
  font-size: 2rem;
  color: #333;
  margin-bottom: 15px;
  line-height: 1.4;
}

.news-meta {
  display: flex;
  gap: 20px;
  color: #999;
  font-size: 0.9rem;
}

.news-summary {
  background: #f9f9f9;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 30px;
  border-left: 4px solid #2e7d32;
}

.news-summary p {
  color: #666;
  line-height: 1.8;
  margin: 0;
}

.news-content {
  margin-bottom: 30px;
}

.news-content p {
  color: #444;
  line-height: 2;
  font-size: 1rem;
  margin-bottom: 20px;
  text-indent: 2em;
}

.news-images {
  margin-top: 40px;
  padding-top: 30px;
  border-top: 1px solid #eee;
}

.news-images h2 {
  font-size: 1.4rem;
  color: #333;
  margin-bottom: 20px;
}

.image-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 15px;
}

.image-item {
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.3s, box-shadow 0.3s;
}

.image-item:hover {
  transform: scale(1.02);
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

.image-item img {
  width: 100%;
  height: 200px;
  object-fit: cover;
}

.news-actions {
  margin-top: 40px;
  padding-top: 20px;
  border-top: 1px solid #eee;
  text-align: center;
}

.btn {
  padding: 12px 30px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
  transition: all 0.3s;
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

.image-preview {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.9);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.image-preview img {
  max-width: 90%;
  max-height: 80vh;
  object-fit: contain;
}

.preview-close,
.preview-prev,
.preview-next {
  position: absolute;
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: none;
  padding: 15px 20px;
  cursor: pointer;
  font-size: 1.5rem;
  transition: background 0.3s;
}

.preview-close:hover,
.preview-prev:hover,
.preview-next:hover {
  background: rgba(255, 255, 255, 0.3);
}

.preview-close {
  top: 20px;
  right: 20px;
  font-size: 2rem;
  padding: 10px 15px;
}

.preview-prev {
  left: 20px;
  top: 50%;
  transform: translateY(-50%);
}

.preview-next {
  right: 20px;
  top: 50%;
  transform: translateY(-50%);
}

.preview-indicator {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  color: white;
  font-size: 1rem;
  background: rgba(0, 0, 0, 0.5);
  padding: 8px 16px;
  border-radius: 20px;
}

.footer {
  background: #333;
  color: white;
  text-align: center;
  padding: 20px 0;
  margin-top: 40px;
}

@media (max-width: 768px) {
  .news-article {
    padding: 20px;
  }

  .news-title {
    font-size: 1.5rem;
  }

  .image-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .image-item img {
    height: 150px;
  }

  .nav .container {
    gap: 15px;
  }

  .nav a {
    font-size: 0.9rem;
    padding: 6px 12px;
  }
}
</style>
