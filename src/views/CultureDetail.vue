<template>
  <div class="culture-detail">
    <main class="main">
      <div class="container">
        <div v-if="loading" class="loading-state">
          <div class="loading-spinner"></div>
          <p>加载中...</p>
        </div>

        <div v-else-if="error" class="error-state">
          <p>{{ error }}</p>
          <button class="btn btn-secondary" @click="loadCultureDetail">重新加载</button>
        </div>

        <article v-else-if="cultureDetail" class="culture-article">
          <div class="culture-header">
            <h1 class="culture-title">{{ cultureDetail.name }}</h1>
            <div class="culture-meta">
              <span class="culture-category">{{ cultureDetail.category }}</span>
              <span class="culture-history" v-if="cultureDetail.history">{{ cultureDetail.history }}</span>
            </div>
          </div>

          <div class="culture-image">
            <img :src="cultureDetail.imageUrl || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800'" :alt="cultureDetail.name" />
          </div>

          <div class="culture-content">
            <h2>文化介绍</h2>
            <p>{{ cultureDetail.description }}</p>
            
            <h2>文化特色</h2>
            <div class="features-list" v-if="cultureDetail.features">
              <div v-for="(feature, index) in featuresList" :key="index" class="feature-item">
                <span class="feature-icon">✦</span>
                <span>{{ feature }}</span>
              </div>
            </div>

            <h2>历史渊源</h2>
            <p v-if="cultureDetail.history">{{ cultureDetail.history }}</p>
            <p v-else>暂无详细历史信息</p>

            <h2>相关活动</h2>
            <div class="events-list" v-if="cultureDetail.events">
              <div v-for="(event, index) in eventsList" :key="index" class="event-item">
                <h4>{{ event.name }}</h4>
                <p>{{ event.description }}</p>
              </div>
            </div>
            <div v-else>
              <p>暂无相关活动信息</p>
            </div>
          </div>

          <div class="culture-interactions">
            <button class="btn interaction-btn" :class="{ 'btn-liked': isLiked }" @click="toggleLike">
              <span class="icon">❤️</span>
              <span>{{ isLiked ? '已点赞' : '点赞' }}</span>
              <span class="count">{{ likeCount }}</span>
            </button>
            <button class="btn interaction-btn" :class="{ 'btn-favorited': isFavorited }" @click="toggleFavorite">
              <span class="icon">{{ isFavorited ? '⭐' : '☆' }}</span>
              <span>{{ isFavorited ? '已收藏' : '收藏' }}</span>
            </button>
          </div>

          <div class="comments-section">
            <h2>用户评论 ({{ comments.length }})</h2>
            <div class="comment-input">
              <textarea v-model="newComment" placeholder="写下你的评论..." maxlength="500"></textarea>
              <div class="comment-actions">
                <span class="char-count">{{ newComment.length }}/500</span>
                <button class="btn btn-primary" :disabled="!newComment.trim()" @click="submitComment">发表评论</button>
              </div>
            </div>
            <div class="comments-list" v-if="comments.length > 0">
              <div v-for="comment in comments" :key="comment.id" class="comment-item">
                <div class="comment-header">
                  <div class="comment-avatar" :style="{ background: getAvatarColor(comment.username) }">
                    {{ comment.username.charAt(0) }}
                  </div>
                  <div class="comment-info">
                    <span class="comment-author">{{ comment.username }}</span>
                    <span class="comment-time">{{ comment.time }}</span>
                  </div>
                </div>
                <p class="comment-content">{{ comment.content }}</p>
                <div class="comment-footer">
                  <button class="comment-like" @click="toggleCommentLike(comment)">
                    <span>❤️</span>
                    <span>{{ comment.likes }}</span>
                  </button>
                </div>
              </div>
            </div>
            <div class="empty-comments" v-else>
              <p>暂无评论，快来发表第一条评论吧！</p>
            </div>
          </div>

          <div class="culture-actions">
            <button class="btn btn-secondary" @click="goBack">返回文化列表</button>
          </div>
        </article>

        <div v-else class="empty-state">
          <p>未找到相关文化信息</p>
          <button class="btn btn-secondary" @click="goBack">返回文化列表</button>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '@/api/index'

const route = useRoute()
const router = useRouter()

const cultureDetail = ref(null)
const loading = ref(false)
const error = ref('')
const isFavorited = ref(false)
const isLiked = ref(false)
const likeCount = ref(0)
const comments = ref([])
const newComment = ref('')

const featuresList = computed(() => {
  if (!cultureDetail.value?.features) return []
  return cultureDetail.value.features.split(/[,，]/).filter(f => f.trim()).map(f => f.trim())
})

const eventsList = computed(() => {
  if (!cultureDetail.value?.events) return []
  try {
    return JSON.parse(cultureDetail.value.events)
  } catch {
    return []
  }
})

const loadCultureDetail = async () => {
  const cultureId = route.params.id
  if (!cultureId) {
    error.value = '无效的文化ID'
    return
  }

  loading.value = true
  error.value = ''

  try {
    const res = await api.get(`/cultures/${cultureId}`)
    if (res.code === 200 && res.data) {
      cultureDetail.value = res.data
      addToHistory(res.data)
      loadFavorite(cultureId)
      loadLikes(cultureId)
      loadComments(cultureId)
    } else {
      error.value = '未找到相关文化信息'
    }
  } catch (err) {
    error.value = '加载失败，请检查网络连接'
    console.error('Failed to load culture detail:', err)
  } finally {
    loading.value = false
  }
}

const loadFavorite = (cultureId) => {
  const storedFavorites = JSON.parse(localStorage.getItem('favoriteCultures') || '[]')
  isFavorited.value = storedFavorites.some(c => c.id === cultureId)
}

const toggleFavorite = () => {
  const cultureId = route.params.id
  const storedFavorites = JSON.parse(localStorage.getItem('favoriteCultures') || '[]')

  if (isFavorited.value) {
    const index = storedFavorites.findIndex(c => c.id === cultureId)
    if (index > -1) storedFavorites.splice(index, 1)
  } else {
    storedFavorites.push({
      id: cultureDetail.value.id,
      name: cultureDetail.value.name,
      image: cultureDetail.value.imageUrl,
      category: cultureDetail.value.category,
      description: cultureDetail.value.description
    })
  }

  isFavorited.value = !isFavorited.value
  localStorage.setItem('favoriteCultures', JSON.stringify(storedFavorites))
}

const addToHistory = (culture) => {
  const storedHistory = JSON.parse(localStorage.getItem('recentHistory') || '[]')
  const historyItem = {
    id: culture.id,
    name: culture.name,
    type: 'culture',
    time: new Date().toLocaleDateString('zh-CN')
  }

  const existingIndex = storedHistory.findIndex(h => h.id === culture.id && h.type === 'culture')
  if (existingIndex > -1) {
    storedHistory.splice(existingIndex, 1)
  }

  storedHistory.unshift(historyItem)
  if (storedHistory.length > 20) {
    storedHistory.pop()
  }

  localStorage.setItem('recentHistory', JSON.stringify(storedHistory))
}

const loadLikes = (cultureId) => {
  const storedLikes = JSON.parse(localStorage.getItem('cultureLikes') || '{}')
  if (storedLikes[cultureId]) {
    isLiked.value = storedLikes[cultureId].liked
    likeCount.value = storedLikes[cultureId].count || 0
  } else {
    isLiked.value = false
    likeCount.value = Math.floor(Math.random() * 50) + 10
  }
}

const toggleLike = () => {
  const cultureId = route.params.id
  const storedLikes = JSON.parse(localStorage.getItem('cultureLikes') || '{}')

  if (!storedLikes[cultureId]) {
    storedLikes[cultureId] = { liked: false, count: likeCount.value }
  }

  if (isLiked.value) {
    storedLikes[cultureId].liked = false
    storedLikes[cultureId].count--
    likeCount.value--
  } else {
    storedLikes[cultureId].liked = true
    storedLikes[cultureId].count++
    likeCount.value++
  }

  isLiked.value = !isLiked.value
  localStorage.setItem('cultureLikes', JSON.stringify(storedLikes))
}

const loadComments = (cultureId) => {
  const allComments = JSON.parse(localStorage.getItem('cultureComments') || '{}')
  comments.value = allComments[cultureId] || []
}

const submitComment = () => {
  const cultureId = route.params.id
  const allComments = JSON.parse(localStorage.getItem('cultureComments') || '{}')
  
  if (!allComments[cultureId]) {
    allComments[cultureId] = []
  }

  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
  const username = userInfo.username || '游客'

  const comment = {
    id: Date.now(),
    username,
    content: newComment.value.trim(),
    time: new Date().toLocaleString('zh-CN'),
    likes: 0
  }

  allComments[cultureId].unshift(comment)
  comments.value = allComments[cultureId]
  newComment.value = ''
  localStorage.setItem('cultureComments', JSON.stringify(allComments))
}

const toggleCommentLike = (comment) => {
  const cultureId = route.params.id
  const allComments = JSON.parse(localStorage.getItem('cultureComments') || '{}')
  
  if (allComments[cultureId]) {
    const commentIndex = allComments[cultureId].findIndex(c => c.id === comment.id)
    if (commentIndex > -1) {
      allComments[cultureId][commentIndex].likes++
      comment.likes++
      localStorage.setItem('cultureComments', JSON.stringify(allComments))
    }
  }
}

const getAvatarColor = (username) => {
  const colors = [
    'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    'linear-gradient(135deg, #fa709a 0%, #fee140 100%)'
  ]
  let hash = 0
  for (let i = 0; i < username.length; i++) {
    hash = username.charCodeAt(i) + ((hash << 5) - hash)
  }
  return colors[Math.abs(hash) % colors.length]
}

const goBack = () => {
  router.push('/cultures')
}

onMounted(() => {
  loadCultureDetail()
})
</script>

<style scoped>
.culture-detail {
  min-height: 100vh;
  background: #f5f5f5;
}

.container {
  max-width: 900px;
  margin: 0 auto;
  padding: 40px 20px;
}

.main {
  padding: 0;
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
  border-top: 4px solid #ff9800;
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

.culture-article {
  background: white;
  border-radius: 8px;
  padding: 40px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.culture-header {
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid #eee;
}

.culture-title {
  font-size: 2rem;
  color: #333;
  margin-bottom: 15px;
  line-height: 1.4;
}

.culture-meta {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
}

.culture-category {
  display: inline-block;
  padding: 5px 15px;
  background: #fff3e0;
  color: #e65100;
  border-radius: 20px;
  font-size: 0.9rem;
}

.culture-history {
  color: #e65100;
  font-weight: 500;
}

.culture-image {
  margin: 30px 0;
  border-radius: 8px;
  overflow: hidden;
}

.culture-image img {
  width: 100%;
  height: 350px;
  object-fit: cover;
}

.culture-content {
  margin-bottom: 40px;
}

.culture-content h2 {
  font-size: 1.4rem;
  color: #333;
  margin: 30px 0 15px;
  padding-bottom: 8px;
  border-bottom: 2px solid #ff9800;
}

.culture-content p {
  color: #444;
  line-height: 1.8;
  font-size: 1rem;
}

.features-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 15px;
  background: #fff8e1;
  border-radius: 20px;
  font-size: 0.9rem;
  color: #e65100;
}

.feature-icon {
  font-size: 0.8rem;
}

.events-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.event-item {
  padding: 15px;
  background: #fff8e1;
  border-radius: 8px;
}

.event-item h4 {
  margin: 0 0 8px 0;
  color: #e65100;
}

.event-item p {
  margin: 0;
  color: #555;
  font-size: 0.9rem;
}

.culture-interactions {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 30px;
  text-align: center;
}

.interaction-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 30px;
  background: white;
  border: 2px solid #ddd;
  border-radius: 25px;
  cursor: pointer;
  transition: all 0.3s;
  font-size: 1rem;
}

.interaction-btn:hover {
  border-color: #ff9800;
  color: #ff9800;
}

.interaction-btn.btn-favorited {
  background: #fff8e1;
  border-color: #ff9800;
  color: #ff9800;
}

.culture-actions {
  text-align: center;
  padding-top: 20px;
  border-top: 1px solid #eee;
}

.btn {
  padding: 12px 30px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
  transition: all 0.3s;
}

.btn-secondary {
  background: #f5f5f5;
  color: #333;
  border: 1px solid #ddd;
}

.btn-secondary:hover {
  background: #e0e0e0;
}

.btn-primary {
  background: #ff9800;
  color: white;
}

.btn-primary:hover {
  background: #f57c00;
}

.btn-primary:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.interaction-btn .count {
  margin-left: 5px;
  font-weight: bold;
}

.btn-liked {
  background: #fce4ec;
  border-color: #ec407a;
  color: #ec407a;
}

.comments-section {
  margin-top: 40px;
  padding-top: 30px;
  border-top: 1px solid #eee;
}

.comments-section h2 {
  font-size: 1.4rem;
  color: #333;
  margin-bottom: 20px;
  padding-bottom: 8px;
  border-bottom: 2px solid #ff9800;
}

.comment-input textarea {
  width: 100%;
  min-height: 100px;
  padding: 15px;
  border: 1px solid #ddd;
  border-radius: 8px;
  resize: vertical;
  font-size: 1rem;
  box-sizing: border-box;
}

.comment-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 10px;
}

.char-count {
  color: #999;
  font-size: 0.85rem;
}

.comments-list {
  margin-top: 20px;
}

.comment-item {
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
  margin-bottom: 15px;
}

.comment-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.comment-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  font-size: 0.9rem;
}

.comment-author {
  font-weight: 600;
  color: #333;
}

.comment-time {
  color: #999;
  font-size: 0.85rem;
  margin-left: 10px;
}

.comment-content {
  color: #444;
  line-height: 1.6;
  margin: 0;
}

.comment-footer {
  margin-top: 15px;
  padding-top: 10px;
  border-top: 1px solid #eee;
}

.comment-like {
  display: flex;
  align-items: center;
  gap: 5px;
  background: none;
  border: none;
  color: #999;
  cursor: pointer;
  font-size: 0.9rem;
}

.comment-like:hover {
  color: #ec407a;
}

.empty-comments {
  text-align: center;
  padding: 40px;
  color: #999;
}

@media (max-width: 768px) {
  .culture-article {
    padding: 20px;
  }

  .culture-title {
    font-size: 1.5rem;
  }

  .culture-image img {
    height: 200px;
  }
}
</style>