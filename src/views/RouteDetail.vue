<template>
  <div class="route-detail">
    <main class="main">
      <div class="container">
        <div v-if="loading" class="loading-state">
          <div class="loading-spinner"></div>
          <p>加载中...</p>
        </div>

        <div v-else-if="error" class="error-state">
          <p>{{ error }}</p>
          <button class="btn btn-secondary" @click="loadRouteDetail">重新加载</button>
        </div>

        <article v-else-if="routeDetail" class="route-article">
          <div class="route-header">
            <h1 class="route-title">{{ routeDetail.name }}</h1>
            <div class="route-meta">
              <span class="route-type">{{ routeDetail.routeType }}</span>
              <span class="route-duration">{{ routeDetail.duration }}</span>
              <span class="route-rating" v-if="routeDetail.rating">评分: {{ routeDetail.rating }}</span>
            </div>
          </div>

          <div class="route-image">
            <img :src="routeDetail.imageUrl || 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800'" :alt="routeDetail.name" />
          </div>

          <div class="route-content">
            <h2>路线介绍</h2>
            <p>{{ routeDetail.description }}</p>
            
            <h2>途径景点</h2>
            <div class="spots-list" v-if="routeDetail.spots">
              <div v-for="(spot, index) in spotList" :key="index" class="spot-item">
                <span class="spot-number">{{ index + 1 }}</span>
                <div class="spot-info">
                  <h4>{{ spot.name }}</h4>
                  <p>{{ spot.description }}</p>
                </div>
              </div>
            </div>

            <h2>行程安排</h2>
            <div class="schedule-list" v-if="routeDetail.schedule">
              <div v-for="(item, index) in scheduleList" :key="index" class="schedule-item">
                <span class="schedule-time">{{ item.time }}</span>
                <div class="schedule-info">
                  <h4>{{ item.activity }}</h4>
                  <p>{{ item.description }}</p>
                </div>
              </div>
            </div>

            <h2>注意事项</h2>
            <ul class="tips-list" v-if="routeDetail.notes">
              <li v-for="(tip, index) in notesList" :key="index">{{ tip }}</li>
            </ul>
          </div>

          <div class="route-interactions">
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

          <div class="route-actions">
            <button class="btn btn-secondary" @click="goBack">返回路线列表</button>
          </div>
        </article>

        <div v-else class="empty-state">
          <p>未找到相关路线</p>
          <button class="btn btn-secondary" @click="goBack">返回路线列表</button>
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

const routeDetail = ref(null)
const loading = ref(false)
const error = ref('')
const isFavorited = ref(false)
const isLiked = ref(false)
const likeCount = ref(0)
const comments = ref([])
const newComment = ref('')

const spotList = computed(() => {
  if (!routeDetail.value?.spots) return []
  const spots = routeDetail.value.spots.split(/[,，]/).filter(s => s.trim())
  return spots.map(name => ({
    name: name.trim(),
    description: `游览${name.trim()}景点`
  }))
})

const scheduleList = computed(() => {
  if (!routeDetail.value?.schedule) return []
  try {
    return JSON.parse(routeDetail.value.schedule)
  } catch {
    return []
  }
})

const notesList = computed(() => {
  if (!routeDetail.value?.notes) return []
  return routeDetail.value.notes.split(/[。！!]/).filter(n => n.trim()).map(n => n.trim() + '。')
})

const loadRouteDetail = async () => {
  const routeId = route.params.id
  if (!routeId) {
    error.value = '无效的路线ID'
    return
  }

  loading.value = true
  error.value = ''

  try {
    const res = await api.get(`/routes/${routeId}`)
    if (res.code === 200 && res.data) {
      routeDetail.value = res.data
      addToHistory(res.data)
      loadFavorite(routeId)
      loadLikes(routeId)
      loadComments(routeId)
    } else {
      error.value = '未找到相关路线'
    }
  } catch (err) {
    error.value = '加载失败，请检查网络连接'
    console.error('Failed to load route detail:', err)
  } finally {
    loading.value = false
  }
}

const loadFavorite = (routeId) => {
  const storedFavorites = JSON.parse(localStorage.getItem('favoriteRoutes') || '[]')
  isFavorited.value = storedFavorites.some(r => r.id === routeId)
}

const toggleFavorite = () => {
  const routeId = route.params.id
  const storedFavorites = JSON.parse(localStorage.getItem('favoriteRoutes') || '[]')

  if (isFavorited.value) {
    const index = storedFavorites.findIndex(r => r.id === routeId)
    if (index > -1) storedFavorites.splice(index, 1)
  } else {
    storedFavorites.push({
      id: routeDetail.value.id,
      name: routeDetail.value.name,
      image: routeDetail.value.imageUrl,
      routeType: routeDetail.value.routeType,
      duration: routeDetail.value.duration,
      description: routeDetail.value.description
    })
  }

  isFavorited.value = !isFavorited.value
  localStorage.setItem('favoriteRoutes', JSON.stringify(storedFavorites))
}

const addToHistory = (route) => {
  const storedHistory = JSON.parse(localStorage.getItem('recentHistory') || '[]')
  const historyItem = {
    id: route.id,
    name: route.name,
    type: 'route',
    time: new Date().toLocaleDateString('zh-CN')
  }

  const existingIndex = storedHistory.findIndex(h => h.id === route.id && h.type === 'route')
  if (existingIndex > -1) {
    storedHistory.splice(existingIndex, 1)
  }

  storedHistory.unshift(historyItem)
  if (storedHistory.length > 20) {
    storedHistory.pop()
  }

  localStorage.setItem('recentHistory', JSON.stringify(storedHistory))
}

const loadLikes = (routeId) => {
  const storedLikes = JSON.parse(localStorage.getItem('routeLikes') || '{}')
  if (storedLikes[routeId]) {
    isLiked.value = storedLikes[routeId].liked
    likeCount.value = storedLikes[routeId].count || 0
  } else {
    isLiked.value = false
    likeCount.value = Math.floor(Math.random() * 50) + 10
  }
}

const toggleLike = () => {
  const routeId = route.params.id
  const storedLikes = JSON.parse(localStorage.getItem('routeLikes') || '{}')

  if (!storedLikes[routeId]) {
    storedLikes[routeId] = { liked: false, count: likeCount.value }
  }

  if (isLiked.value) {
    storedLikes[routeId].liked = false
    storedLikes[routeId].count--
    likeCount.value--
  } else {
    storedLikes[routeId].liked = true
    storedLikes[routeId].count++
    likeCount.value++
  }

  isLiked.value = !isLiked.value
  localStorage.setItem('routeLikes', JSON.stringify(storedLikes))
}

const loadComments = (routeId) => {
  const allComments = JSON.parse(localStorage.getItem('routeComments') || '{}')
  comments.value = allComments[routeId] || []
}

const submitComment = () => {
  const routeId = route.params.id
  const allComments = JSON.parse(localStorage.getItem('routeComments') || '{}')
  
  if (!allComments[routeId]) {
    allComments[routeId] = []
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

  allComments[routeId].unshift(comment)
  comments.value = allComments[routeId]
  newComment.value = ''
  localStorage.setItem('routeComments', JSON.stringify(allComments))
}

const toggleCommentLike = (comment) => {
  const routeId = route.params.id
  const allComments = JSON.parse(localStorage.getItem('routeComments') || '{}')
  
  if (allComments[routeId]) {
    const commentIndex = allComments[routeId].findIndex(c => c.id === comment.id)
    if (commentIndex > -1) {
      allComments[routeId][commentIndex].likes++
      comment.likes++
      localStorage.setItem('routeComments', JSON.stringify(allComments))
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
  router.push('/routes')
}

onMounted(() => {
  loadRouteDetail()
})
</script>

<style scoped>
.route-detail {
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
  border-top: 4px solid #7b1fa2;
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

.route-article {
  background: white;
  border-radius: 8px;
  padding: 40px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.route-header {
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid #eee;
}

.route-title {
  font-size: 2rem;
  color: #333;
  margin-bottom: 15px;
  line-height: 1.4;
}

.route-meta {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
}

.route-type {
  display: inline-block;
  padding: 5px 15px;
  background: #f3e5f5;
  color: #7b1fa2;
  border-radius: 20px;
  font-size: 0.9rem;
}

.route-duration {
  color: #7b1fa2;
  font-weight: 500;
}

.route-rating {
  color: #ff9800;
}

.route-image {
  margin: 30px 0;
  border-radius: 8px;
  overflow: hidden;
}

.route-image img {
  width: 100%;
  height: 350px;
  object-fit: cover;
}

.route-content {
  margin-bottom: 40px;
}

.route-content h2 {
  font-size: 1.4rem;
  color: #333;
  margin: 30px 0 15px;
  padding-bottom: 8px;
  border-bottom: 2px solid #7b1fa2;
}

.route-content p {
  color: #444;
  line-height: 1.8;
  font-size: 1rem;
}

.spots-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.spot-item {
  display: flex;
  gap: 15px;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 8px;
}

.spot-number {
  width: 30px;
  height: 30px;
  background: #7b1fa2;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  flex-shrink: 0;
}

.spot-info h4 {
  margin: 0 0 5px 0;
  color: #333;
}

.spot-info p {
  margin: 0;
  color: #666;
  font-size: 0.9rem;
}

.schedule-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.schedule-item {
  display: flex;
  gap: 15px;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 8px;
}

.schedule-time {
  padding: 5px 12px;
  background: #7b1fa2;
  color: white;
  border-radius: 15px;
  font-size: 0.85rem;
  flex-shrink: 0;
}

.schedule-info h4 {
  margin: 0 0 5px 0;
  color: #333;
}

.schedule-info p {
  margin: 0;
  color: #666;
  font-size: 0.9rem;
}

.tips-list {
  margin: 0;
  padding-left: 20px;
}

.tips-list li {
  color: #555;
  line-height: 1.8;
  margin-bottom: 10px;
}

.route-interactions {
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
  border-color: #7b1fa2;
  color: #7b1fa2;
}

.interaction-btn.btn-favorited {
  background: #f3e5f5;
  border-color: #7b1fa2;
  color: #7b1fa2;
}

.route-actions {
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
  background: #7b1fa2;
  color: white;
}

.btn-primary:hover {
  background: #5e1a82;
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
  border-bottom: 2px solid #7b1fa2;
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
  .route-article {
    padding: 20px;
  }

  .route-title {
    font-size: 1.5rem;
  }

  .route-image img {
    height: 200px;
  }
}
</style>