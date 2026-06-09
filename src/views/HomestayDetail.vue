<template>
  <div class="homestay-detail">
    <main class="main">
      <div class="container">
        <div v-if="loading" class="loading-state">
          <div class="loading-spinner"></div>
          <p>加载中...</p>
        </div>

        <div v-else-if="error" class="error-state">
          <p>{{ error }}</p>
          <button class="btn btn-primary" @click="loadHomestayDetail">重新加载</button>
        </div>

        <article v-else-if="homestayDetail" class="homestay-article">
          <div class="homestay-header">
            <h1 class="homestay-title">{{ homestayDetail.name }}</h1>
            <div class="homestay-meta">
              <span class="homestay-price">{{ homestayDetail.price }}</span>
              <span class="homestay-contact" v-if="homestayDetail.contact">{{ homestayDetail.contact }}</span>
            </div>
          </div>

          <div class="homestay-image">
            <img :src="homestayDetail.imageUrl || 'https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?w=800'" :alt="homestayDetail.name" />
          </div>

          <div class="homestay-content">
            <h2>民宿介绍</h2>
            <p>{{ homestayDetail.description }}</p>
            
            <h2 v-if="homestayDetail.address">详细地址</h2>
            <p v-if="homestayDetail.address">{{ homestayDetail.address }}</p>
            
            <h2 v-if="homestayDetail.facilities">设施服务</h2>
            <p v-if="homestayDetail.facilities">{{ homestayDetail.facilities }}</p>
            
            <h2 v-if="homestayDetail.environment">周边环境</h2>
            <p v-if="homestayDetail.environment">{{ homestayDetail.environment }}</p>
            
            <h2 v-if="homestayDetail.suggestion">入住建议</h2>
            <p v-if="homestayDetail.suggestion">{{ homestayDetail.suggestion }}</p>
          </div>

          <div class="spot-interactions">
            <div class="interaction-buttons">
              <button class="btn interaction-btn" :class="{ 'btn-liked': isLiked }" @click="toggleLike">
                <span class="icon">❤️</span>
                <span>{{ likeCount }}</span>
              </button>
              <button class="btn interaction-btn" :class="{ 'btn-favorited': isFavorited }" @click="toggleFavorite">
                <span class="icon">{{ isFavorited ? '⭐' : '☆' }}</span>
                <span>{{ isFavorited ? '已收藏' : '收藏' }}</span>
              </button>
            </div>
          </div>

          <div class="booking-section">
            <div class="booking-header">
              <h3>预订</h3>
              <div class="price-info">
                <span class="original-price" v-if="parseFloat(homestayDetail.price) > 0">¥{{ parseFloat(homestayDetail.price) * nights }}</span>
                <span class="per-night" v-if="parseFloat(homestayDetail.price) > 0">/ {{ nights }}晚</span>
              </div>
            </div>
            <div class="booking-content">
              <div class="booking-form">
                <div class="form-row">
                  <div class="form-group">
                    <label>入住日期</label>
                    <input type="date" v-model="checkInDate" @change="updateCheckOutDate" :min="minCheckInDate" />
                  </div>
                  <div class="form-group">
                    <label>离店日期</label>
                    <input type="date" v-model="checkOutDate" :min="minCheckOutDate" />
                  </div>
                </div>
                <div class="form-row">
                  <div class="form-group">
                    <label>入住人数</label>
                    <div class="guest-control">
                      <button class="guest-btn" @click="decreaseGuests" :disabled="guests <= 1">-</button>
                      <span class="guest-value">{{ guests }} 人</span>
                      <button class="guest-btn" @click="increaseGuests" :disabled="guests >= 10">+</button>
                    </div>
                  </div>
                  <div class="form-group">
                    <label>入住时长</label>
                    <span class="nights-info">{{ nights }} 晚</span>
                  </div>
                </div>
              </div>
              <button class="btn btn-book" @click="bookNow">
                <span>🏨</span>
                <span>立即预订</span>
              </button>
            </div>
          </div>

          <div class="comments-section">
            <div class="comments-header">
              <h3>用户评论 ({{ comments.length }})</h3>
              <div class="sort-tabs">
                <button :class="{ active: sortType === 'latest' }" @click="sortType = 'latest'">最新</button>
                <button :class="{ active: sortType === 'hottest' }" @click="sortType = 'hottest'">最热</button>
              </div>
            </div>
            
            <div class="comment-form">
              <div class="comment-form-header">
                <span class="rating-label">评分：</span>
                <div class="star-rating">
                  <span 
                    v-for="star in 5" 
                    :key="star"
                    :class="{ active: star <= newRating }"
                    @click="newRating = star"
                  >★</span>
                </div>
              </div>
              <textarea 
                v-model="newComment" 
                placeholder="分享你的住宿体验..." 
                rows="4"
                maxlength="500"
              ></textarea>
              <div class="comment-form-footer">
                <span class="char-count">{{ newComment.length }}/500</span>
                <button class="btn btn-primary" @click="submitComment" :disabled="!newComment.trim()">发表评论</button>
              </div>
            </div>

            <div class="comments-list">
              <div v-for="(comment, index) in sortedComments" :key="index" class="comment-item">
                <div class="comment-avatar" :style="{ background: getAvatarColor(comment.user) }">
                  <span>{{ comment.user.charAt(0).toUpperCase() }}</span>
                </div>
                <div class="comment-content">
                  <div class="comment-header">
                    <div class="comment-meta">
                      <span class="comment-user">{{ comment.user }}</span>
                      <div class="comment-rating">
                        <span v-for="star in 5" :key="star" :class="{ active: star <= comment.rating }">★</span>
                      </div>
                    </div>
                    <span class="comment-time">{{ comment.time }}</span>
                  </div>
                  <p class="comment-text">{{ comment.text }}</p>
                  <div class="comment-actions">
                    <button class="action-btn" @click="toggleCommentLike(index)">
                      <span>{{ comment.liked ? '❤️' : '🤍' }}</span>
                      <span>{{ comment.likeCount || 0 }}</span>
                    </button>
                    <button class="action-btn" @click="showReplyForm = comment.id; replyTo = comment">
                      <span>💬</span>
                      <span>回复</span>
                    </button>
                  </div>
                  
                  <div v-if="comment.replies && comment.replies.length > 0" class="replies-section">
                    <div v-for="(reply, rIndex) in comment.replies" :key="rIndex" class="reply-item">
                      <div class="reply-avatar" :style="{ background: getAvatarColor(reply.user) }">
                        <span>{{ reply.user.charAt(0).toUpperCase() }}</span>
                      </div>
                      <div class="reply-content">
                        <div class="reply-header">
                          <span class="reply-user">{{ reply.user }}</span>
                          <span class="reply-to" v-if="reply.replyTo">@{{ reply.replyTo }}</span>
                          <span class="reply-time">{{ reply.time }}</span>
                        </div>
                        <p class="reply-text">{{ reply.text }}</p>
                      </div>
                    </div>
                  </div>

                  <div v-if="showReplyForm === comment.id" class="reply-form">
                    <input 
                      v-model="replyText" 
                      :placeholder="`回复 @${comment.user}...`"
                      @keyup.enter="submitReply(comment)"
                    />
                    <button class="btn btn-sm" @click="submitReply(comment)">发送</button>
                    <button class="btn btn-sm btn-cancel" @click="cancelReply">取消</button>
                  </div>
                </div>
              </div>
              <div v-if="comments.length === 0" class="empty-comments">
                <div class="empty-icon">🏠</div>
                <p>暂无评论，快来发表第一条评论吧！</p>
              </div>
            </div>
          </div>

          <div class="homestay-actions">
            <button class="btn btn-secondary" @click="goBack">返回列表</button>
          </div>
        </article>

        <div v-else class="empty-state">
          <p>未找到相关民宿</p>
          <button class="btn btn-primary" @click="goBack">返回列表</button>
        </div>
      </div>
    </main>

    <div v-if="showPaymentModal" class="modal-overlay" @click.self="showPaymentModal = false">
      <div class="payment-modal">
        <div class="modal-header">
          <h3>确认订单</h3>
          <button class="modal-close" @click="showPaymentModal = false">×</button>
        </div>
        <div class="modal-body">
          <div class="booking-summary">
            <div class="summary-item">
              <span class="label">民宿名称</span>
              <span class="value">{{ currentBooking?.homestayName }}</span>
            </div>
            <div class="summary-item">
              <span class="label">入住日期</span>
              <span class="value">{{ currentBooking?.checkInDate }}</span>
            </div>
            <div class="summary-item">
              <span class="label">离店日期</span>
              <span class="value">{{ currentBooking?.checkOutDate }}</span>
            </div>
            <div class="summary-item">
              <span class="label">入住人数</span>
              <span class="value">{{ currentBooking?.guests }} 人</span>
            </div>
            <div class="summary-item">
              <span class="label">入住时长</span>
              <span class="value">{{ currentBooking?.nights }} 晚</span>
            </div>
            <div class="summary-total">
              <span class="label">订单总额</span>
              <span class="value">¥{{ currentBooking?.price }}</span>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="laterPayment">稍后支付</button>
          <button class="btn btn-primary" @click="goToPayment">立即支付</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '@/api/index'

const route = useRoute()
const router = useRouter()

const homestayDetail = ref(null)
const loading = ref(false)
const error = ref('')

const isLiked = ref(false)
const likeCount = ref(0)
const isFavorited = ref(false)
const newComment = ref('')
const newRating = ref(5)
const comments = ref([])
const sortType = ref('latest')
const showReplyForm = ref(null)
const replyText = ref('')
const replyTo = ref(null)

const checkInDate = ref('')
const checkOutDate = ref('')
const guests = ref(2)

const sortedComments = computed(() => {
  const list = [...comments.value]
  if (sortType.value === 'hottest') {
    return list.sort((a, b) => (b.likeCount || 0) - (a.likeCount || 0))
  }
  return list.sort((a, b) => new Date(b.time) - new Date(a.time))
})

const minCheckInDate = computed(() => {
  const today = new Date()
  return today.toISOString().split('T')[0]
})

const minCheckOutDate = computed(() => {
  if (!checkInDate.value) {
    return minCheckInDate.value
  }
  const nextDay = new Date(checkInDate.value)
  nextDay.setDate(nextDay.getDate() + 1)
  return nextDay.toISOString().split('T')[0]
})

const nights = computed(() => {
  if (!checkInDate.value || !checkOutDate.value) {
    return 1
  }
  const start = new Date(checkInDate.value)
  const end = new Date(checkOutDate.value)
  const diffTime = end.getTime() - start.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return Math.max(1, diffDays)
})

const getAvatarColor = (name) => {
  const colors = [
    'linear-gradient(135deg, #2e7d32, #4caf50)',
    'linear-gradient(135deg, #e65100, #ff9800)',
    'linear-gradient(135deg, #1565c0, #42a5f5)',
    'linear-gradient(135deg, #7b1fa2, #ba68c8)',
    'linear-gradient(135deg, #c62828, #ef5350)',
    'linear-gradient(135deg, #00838f, #4dd0e1)'
  ]
  const index = name.charCodeAt(0) % colors.length
  return colors[index]
}

const loadHomestayDetail = async () => {
  const homestayId = route.params.id
  if (!homestayId) {
    error.value = '无效的民宿ID'
    return
  }

  loading.value = true
  error.value = ''

  try {
    const res = await api.get(`/homestays/${homestayId}`)
    if (res.code === 200 && res.data) {
      homestayDetail.value = res.data
      likeCount.value = res.data.likeCount || Math.floor(Math.random() * 100) + 10
      addToHistory(res.data)
      loadLocalData(homestayId)
    } else {
      error.value = '未找到相关民宿'
    }
  } catch (err) {
    error.value = '加载失败，请检查网络连接'
    console.error('Failed to load homestay detail:', err)
  } finally {
    loading.value = false
  }
}

const loadLocalData = (homestayId) => {
  const likedHomestays = JSON.parse(localStorage.getItem('likedHomestays') || '[]')
  isLiked.value = likedHomestays.includes(homestayId)

  const storedFavorites = JSON.parse(localStorage.getItem('favoriteHomestays') || '[]')
  isFavorited.value = storedFavorites.some(h => h.id === homestayId)

  const storedComments = JSON.parse(localStorage.getItem(`homestayComments_${homestayId}`) || '[]')
  comments.value = storedComments

  if (comments.value.length === 0) {
    comments.value = [
      { 
        id: 1,
        user: '旅行家小李', 
        text: '环境很棒，住得很舒服！', 
        rating: 5,
        time: '2024-05-15',
        likeCount: 20,
        liked: false,
        replies: []
      },
      { 
        id: 2,
        user: '周末游客', 
        text: '适合家庭出游，推荐！', 
        rating: 4,
        time: '2024-05-10',
        likeCount: 10,
        liked: false,
        replies: []
      }
    ]
  }
}

const toggleLike = () => {
  const homestayId = route.params.id
  const likedHomestays = JSON.parse(localStorage.getItem('likedHomestays') || '[]')

  if (isLiked.value) {
    const index = likedHomestays.indexOf(homestayId)
    if (index > -1) likedHomestays.splice(index, 1)
    likeCount.value--
  } else {
    likedHomestays.push(homestayId)
    likeCount.value++
  }

  isLiked.value = !isLiked.value
  localStorage.setItem('likedHomestays', JSON.stringify(likedHomestays))
}

const toggleFavorite = () => {
  const homestayId = route.params.id
  const storedFavorites = JSON.parse(localStorage.getItem('favoriteHomestays') || '[]')

  if (isFavorited.value) {
    const index = storedFavorites.findIndex(h => h.id === homestayId)
    if (index > -1) storedFavorites.splice(index, 1)
  } else {
    storedFavorites.push({
      id: homestayId,
      name: homestayDetail.value.name,
      image: homestayDetail.value.imageUrl,
      address: homestayDetail.value.address,
      description: homestayDetail.value.description
    })
  }

  isFavorited.value = !isFavorited.value
  localStorage.setItem('favoriteHomestays', JSON.stringify(storedFavorites))
}

const submitComment = () => {
  if (!newComment.value.trim()) {
    alert('请输入评论内容')
    return
  }

  let userName = '游客'
  try {
    const userInfo = JSON.parse(localStorage.getItem('userInfo'))
    if (userInfo) {
      userName = userInfo.nickname || userInfo.username
    } else {
      const adminUser = JSON.parse(localStorage.getItem('adminUser'))
      if (adminUser) {
        userName = adminUser.username
      }
    }
  } catch {
    userName = '游客'
  }

  const comment = {
    id: Date.now(),
    user: userName,
    text: newComment.value,
    rating: newRating.value,
    time: new Date().toLocaleDateString('zh-CN'),
    likeCount: 0,
    liked: false,
    replies: []
  }

  comments.value.unshift(comment)
  localStorage.setItem(`homestayComments_${route.params.id}`, JSON.stringify(comments.value))
  newComment.value = ''
  newRating.value = 5
}

const toggleCommentLike = (index) => {
  if (!comments.value[index].liked) {
    comments.value[index].likeCount = (comments.value[index].likeCount || 0) + 1
    comments.value[index].liked = true
  } else {
    comments.value[index].likeCount--
    comments.value[index].liked = false
  }
  localStorage.setItem(`homestayComments_${route.params.id}`, JSON.stringify(comments.value))
}

const cancelReply = () => {
  showReplyForm.value = null
  replyText.value = ''
  replyTo.value = null
}

const submitReply = (comment) => {
  if (!replyText.value.trim()) return

  let userName = '游客'
  try {
    const userInfo = JSON.parse(localStorage.getItem('userInfo'))
    if (userInfo) {
      userName = userInfo.nickname || userInfo.username
    } else {
      const adminUser = JSON.parse(localStorage.getItem('adminUser'))
      if (adminUser) {
        userName = adminUser.username
      }
    }
  } catch {
    userName = '游客'
  }

  const reply = {
    user: userName,
    text: replyText.value,
    time: new Date().toLocaleDateString('zh-CN'),
    replyTo: comment.user
  }

  if (!comment.replies) {
    comment.replies = []
  }
  comment.replies.push(reply)
  
  localStorage.setItem(`homestayComments_${route.params.id}`, JSON.stringify(comments.value))
  cancelReply()
}

const addToHistory = (homestay) => {
  const storedHistory = JSON.parse(localStorage.getItem('recentHistory') || '[]')
  const historyItem = {
    id: homestay.id,
    name: homestay.name,
    type: 'homestay',
    time: new Date().toLocaleDateString('zh-CN')
  }

  const existingIndex = storedHistory.findIndex(h => h.id === homestay.id && h.type === 'homestay')
  if (existingIndex > -1) {
    storedHistory.splice(existingIndex, 1)
  }

  storedHistory.unshift(historyItem)
  if (storedHistory.length > 20) {
    storedHistory.pop()
  }

  localStorage.setItem('recentHistory', JSON.stringify(storedHistory))
}

const updateCheckOutDate = () => {
  if (checkInDate.value) {
    const nextDay = new Date(checkInDate.value)
    nextDay.setDate(nextDay.getDate() + 1)
    if (!checkOutDate.value || new Date(checkOutDate.value) <= nextDay) {
      checkOutDate.value = nextDay.toISOString().split('T')[0]
    }
  }
}

const increaseGuests = () => {
  if (guests.value < 10) {
    guests.value++
  }
}

const decreaseGuests = () => {
  if (guests.value > 1) {
    guests.value--
  }
}

const showPaymentModal = ref(false)
const currentBooking = ref(null)

const bookNow = () => {
  if (!checkInDate.value || !checkOutDate.value) {
    alert('请选择入住和离店日期')
    return
  }

  // 获取当前用户信息
  let userName = '游客'
  let userPhone = ''
  let userEmail = ''
  
  try {
    const userInfo = JSON.parse(localStorage.getItem('userInfo'))
    if (userInfo) {
      userName = userInfo.nickname || userInfo.username || '游客'
      userPhone = userInfo.phone || ''
      userEmail = userInfo.email || ''
    }
  } catch {
    // 保持默认值
  }

  currentBooking.value = {
    id: Date.now(),
    orderNo: 'BD' + Date.now(),
    homestayId: homestayDetail.value.id,
    homestayName: homestayDetail.value.name,
    homestayImage: homestayDetail.value.imageUrl,
    checkInDate: checkInDate.value,
    checkOutDate: checkOutDate.value,
    guests: guests.value,
    nights: nights.value,
    price: parseFloat(homestayDetail.value.price) * nights.value,
    status: '待支付',
    createTime: new Date().toLocaleString('zh-CN'),
    userName: userName,
    userPhone: userPhone,
    userEmail: userEmail,
    remark: ''
  }

  showPaymentModal.value = true
}

const goToPayment = () => {
  if (!currentBooking.value) return

  const bookings = JSON.parse(localStorage.getItem('bookings') || '[]')
  bookings.push(currentBooking.value)
  localStorage.setItem('bookings', JSON.stringify(bookings))

  showPaymentModal.value = false
  router.push({ name: 'Payment', params: { booking: currentBooking.value } })
  
  resetBookingForm()
}

const laterPayment = () => {
  if (!currentBooking.value) return

  const bookings = JSON.parse(localStorage.getItem('bookings') || '[]')
  bookings.push(currentBooking.value)
  localStorage.setItem('bookings', JSON.stringify(bookings))

  showPaymentModal.value = false
  alert('订单已保存，您可以稍后在个人中心进行支付')
  
  resetBookingForm()
}

const resetBookingForm = () => {
  checkInDate.value = ''
  checkOutDate.value = ''
  guests.value = 2
  currentBooking.value = null
}

const goBack = () => {
  router.push('/homestays')
}

onMounted(() => {
  loadHomestayDetail()
})
</script>

<style scoped>
.homestay-detail {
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
  border-top: 4px solid #1565c0;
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

.homestay-article {
  background: white;
  border-radius: 8px;
  padding: 40px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.homestay-header {
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid #eee;
}

.homestay-title {
  font-size: 2rem;
  color: #333;
  margin-bottom: 15px;
  line-height: 1.4;
}

.homestay-meta {
  display: flex;
  gap: 20px;
  color: #666;
  font-size: 0.9rem;
  flex-wrap: wrap;
}

.homestay-price {
  color: #1976d2;
  font-weight: bold;
  font-size: 1.1rem;
}

.homestay-contact {
  color: #666;
  word-break: break-all;
}

.homestay-image {
  margin: 30px 0;
  border-radius: 8px;
  overflow: hidden;
}

.homestay-image img {
  width: 100%;
  height: 300px;
  object-fit: cover;
}

.homestay-content {
  margin-bottom: 40px;
}

.homestay-content h2 {
  font-size: 1.4rem;
  color: #333;
  margin: 30px 0 15px;
  padding-bottom: 8px;
  border-bottom: 1px solid #eee;
}

.homestay-content p {
  color: #444;
  line-height: 1.8;
  font-size: 1rem;
  margin-bottom: 20px;
}

.spot-interactions {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
}

.booking-section {
  background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
  border-radius: 12px;
  padding: 25px;
  margin-bottom: 30px;
  border: 1px solid #90caf9;
}

.booking-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px dashed #64b5f6;
}

.booking-header h3 {
  margin: 0;
  color: #1565c0;
  font-size: 1.2rem;
}

.price-info {
  font-size: 1.5rem;
  font-weight: bold;
  color: #1565c0;
}

.per-night {
  font-size: 1rem;
  color: #666;
  font-weight: normal;
  margin-left: 5px;
}

.booking-content {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 20px;
}

.booking-form {
  flex: 1;
  min-width: 300px;
}

.form-row {
  display: flex;
  gap: 20px;
  margin-bottom: 15px;
  flex-wrap: wrap;
}

.form-group {
  flex: 1;
  min-width: 140px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  color: #555;
  font-size: 0.9rem;
}

.form-group input[type="date"] {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 0.95rem;
  background: white;
  cursor: pointer;
}

.form-group input[type="date"]:focus {
  outline: none;
  border-color: #1565c0;
}

.guest-control {
  display: flex;
  align-items: center;
  background: white;
  border-radius: 20px;
  padding: 5px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  width: fit-content;
}

.guest-btn {
  width: 35px;
  height: 35px;
  border: none;
  background: #fff;
  color: #1565c0;
  font-size: 1.3rem;
  cursor: pointer;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.guest-btn:hover:not(:disabled) {
  background: #1565c0;
  color: white;
}

.guest-btn:disabled {
  color: #ccc;
  cursor: not-allowed;
}

.guest-value {
  min-width: 60px;
  text-align: center;
  font-weight: bold;
  color: #333;
  font-size: 1rem;
}

.nights-info {
  display: inline-block;
  padding: 10px 15px;
  background: white;
  border-radius: 8px;
  color: #1565c0;
  font-weight: bold;
  font-size: 0.95rem;
}

.btn-book {
  background: #1565c0;
  color: white;
  padding: 15px 35px;
  border-radius: 25px;
  font-size: 1rem;
  display: flex;
  align-items: center;
  gap: 10px;
  transition: all 0.3s;
  white-space: nowrap;
}

.btn-book:hover {
  background: #0d47a1;
  transform: translateY(-2px);
}

.interaction-buttons {
  display: flex;
  gap: 15px;
  justify-content: center;
}

.interaction-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 25px;
  background: white;
  border: 2px solid #ddd;
  border-radius: 25px;
  cursor: pointer;
  transition: all 0.3s;
  font-size: 1rem;
}

.interaction-btn:hover {
  border-color: #1565c0;
  color: #1565c0;
}

.interaction-btn.btn-liked {
  background: #ffebee;
  border-color: #e53935;
  color: #e53935;
}

.interaction-btn.btn-favorited {
  background: #fff8e1;
  border-color: #ff9800;
  color: #ff9800;
}

.comments-section {
  margin-bottom: 30px;
}

.comments-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.comments-section h3 {
  color: #333;
  font-size: 1.3rem;
  margin: 0;
  padding-bottom: 10px;
  border-bottom: 2px solid #1565c0;
}

.sort-tabs {
  display: flex;
  gap: 10px;
}

.sort-tabs button {
  padding: 6px 16px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.3s;
  font-size: 0.85rem;
}

.sort-tabs button.active {
  background: #1565c0;
  color: white;
  border-color: #1565c0;
}

.comment-form {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 12px;
  margin-bottom: 30px;
}

.comment-form-header {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
}

.rating-label {
  color: #666;
  font-size: 0.9rem;
  margin-right: 10px;
}

.star-rating {
  display: flex;
  gap: 5px;
}

.star-rating span {
  font-size: 1.5rem;
  color: #ddd;
  cursor: pointer;
  transition: color 0.2s;
}

.star-rating span.active,
.star-rating span:hover {
  color: #ff9800;
}

.comment-form textarea {
  width: 100%;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  resize: vertical;
  margin-bottom: 10px;
  font-size: 1rem;
  box-sizing: border-box;
  font-family: inherit;
}

.comment-form textarea:focus {
  outline: none;
  border-color: #1565c0;
}

.comment-form-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.char-count {
  color: #999;
  font-size: 0.85rem;
}

.comment-form .btn-primary {
  background: #1565c0;
  color: white;
  padding: 10px 25px;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  font-size: 0.95rem;
}

.comment-form .btn-primary:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.comments-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.comment-item {
  display: flex;
  gap: 15px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 12px;
}

.comment-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  font-size: 1.3rem;
  flex-shrink: 0;
}

.comment-content {
  flex: 1;
}

.comment-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 10px;
}

.comment-meta {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.comment-user {
  font-weight: bold;
  color: #333;
}

.comment-rating {
  display: flex;
  gap: 2px;
}

.comment-rating span {
  font-size: 0.85rem;
  color: #ddd;
}

.comment-rating span.active {
  color: #ff9800;
}

.comment-time {
  color: #999;
  font-size: 0.85rem;
}

.comment-text {
  color: #555;
  line-height: 1.6;
  margin: 0 0 12px 0;
}

.comment-actions {
  display: flex;
  gap: 15px;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 5px;
  background: none;
  border: none;
  cursor: pointer;
  color: #666;
  font-size: 0.85rem;
  padding: 5px 10px;
  border-radius: 15px;
  transition: all 0.2s;
}

.action-btn:hover {
  background: #e3f2fd;
  color: #1565c0;
}

.replies-section {
  margin-top: 15px;
  padding-left: 15px;
  border-left: 3px solid #90caf9;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.reply-item {
  display: flex;
  gap: 10px;
}

.reply-avatar {
  width: 35px;
  height: 35px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  font-size: 0.9rem;
  flex-shrink: 0;
}

.reply-content {
  flex: 1;
}

.reply-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 5px;
  flex-wrap: wrap;
}

.reply-user {
  font-weight: bold;
  color: #333;
  font-size: 0.9rem;
}

.reply-to {
  color: #1565c0;
  font-size: 0.85rem;
}

.reply-time {
  color: #999;
  font-size: 0.8rem;
}

.reply-text {
  color: #555;
  line-height: 1.5;
  margin: 0;
  font-size: 0.9rem;
}

.reply-form {
  margin-top: 12px;
  display: flex;
  gap: 10px;
  align-items: center;
}

.reply-form input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 20px;
  font-size: 0.9rem;
}

.reply-form input:focus {
  outline: none;
  border-color: #1565c0;
}

.btn-sm {
  padding: 6px 15px;
  font-size: 0.85rem;
  border: none;
  border-radius: 15px;
  cursor: pointer;
  background: #1565c0;
  color: white;
}

.btn-cancel {
  background: #999;
}

.empty-comments {
  text-align: center;
  padding: 50px;
  color: #999;
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: 15px;
}

.homestay-actions {
  margin-top: 30px;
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
  background: #1565c0;
  color: white;
}

.btn-primary:hover {
  background: #0d47a1;
}

.btn-secondary {
  background: #f5f5f5;
  color: #333;
  border: 1px solid #ddd;
}

.btn-secondary:hover {
  background: #e0e0e0;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.2s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.payment-modal {
  background: white;
  border-radius: 12px;
  width: 90%;
  max-width: 450px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 25px;
  border-bottom: 1px solid #eee;
}

.modal-header h3 {
  margin: 0;
  color: #333;
  font-size: 1.2rem;
}

.modal-close {
  width: 30px;
  height: 30px;
  border: none;
  background: #f5f5f5;
  border-radius: 50%;
  font-size: 1.5rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #666;
  transition: all 0.2s;
}

.modal-close:hover {
  background: #e0e0e0;
  color: #333;
}

.modal-body {
  padding: 25px;
}

.booking-summary {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #f0f0f0;
}

.summary-item:last-of-type {
  border-bottom: none;
}

.summary-item .label {
  color: #666;
  font-size: 0.95rem;
}

.summary-item .value {
  color: #333;
  font-weight: 500;
  font-size: 0.95rem;
}

.summary-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 0;
  margin-top: 10px;
  background: #f8f9fa;
  border-radius: 8px;
  padding: 15px 20px;
}

.summary-total .label {
  color: #333;
  font-weight: bold;
  font-size: 1rem;
}

.summary-total .value {
  color: #1565c0;
  font-weight: bold;
  font-size: 1.4rem;
}

.modal-footer {
  display: flex;
  gap: 15px;
  padding: 20px 25px;
  border-top: 1px solid #eee;
  background: #fafafa;
  border-radius: 0 0 12px 12px;
}

.modal-footer .btn {
  flex: 1;
  padding: 12px 20px;
  border-radius: 8px;
  font-size: 1rem;
}

@media (max-width: 768px) {
  .homestay-article {
    padding: 20px;
  }

  .homestay-title {
    font-size: 1.5rem;
  }

  .homestay-image img {
    height: 200px;
  }

  .interaction-buttons {
    flex-direction: column;
  }

  .interaction-btn {
    justify-content: center;
  }

  .comments-header {
    flex-direction: column;
    gap: 10px;
    align-items: flex-start;
  }

  .comment-form-footer {
    flex-direction: column;
    gap: 10px;
    align-items: flex-end;
  }
}
</style>
