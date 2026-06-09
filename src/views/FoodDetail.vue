<template>
  <div class="food-detail">
    <main class="main">
      <div class="container">
        <div v-if="loading" class="loading-state">
          <div class="loading-spinner"></div>
          <p>加载中...</p>
        </div>

        <div v-else-if="error" class="error-state">
          <p>{{ error }}</p>
          <button class="btn btn-primary" @click="loadFoodDetail">重新加载</button>
        </div>

        <article v-else-if="foodDetail" class="food-article">
          <div class="food-header">
            <h1 class="food-title">{{ foodDetail.name }}</h1>
            <span class="food-category" v-if="foodDetail.category">{{ foodDetail.category }}</span>
            <div class="food-meta">
              <span class="food-price">{{ foodDetail.price }}</span>
              <span class="food-rating" v-if="foodDetail.rating">评分: {{ foodDetail.rating }}</span>
            </div>
          </div>

          <div class="food-image">
            <img :src="foodDetail.imageUrl || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800'" :alt="foodDetail.name" />
          </div>

          <div class="food-content">
            <h2>美食介绍</h2>
            <p>{{ foodDetail.description }}</p>
            
            <h2 v-if="foodDetail.ingredients">主要原料</h2>
            <p v-if="foodDetail.ingredients">{{ foodDetail.ingredients }}</p>
            
            <h2 v-if="foodDetail.taste">口味特点</h2>
            <p v-if="foodDetail.taste">{{ foodDetail.taste }}</p>
            
            <h2 v-if="foodDetail.location">推荐店铺</h2>
            <p v-if="foodDetail.location">{{ foodDetail.location }}</p>
            
            <h2 v-if="foodDetail.suggestion">食用建议</h2>
            <p v-if="foodDetail.suggestion">{{ foodDetail.suggestion }}</p>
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

          <div class="buy-section">
            <div class="buy-header">
              <h3>购买</h3>
              <div class="price-info">
                <span class="original-price" v-if="parseFloat(foodDetail.price) > 0">¥{{ parseFloat(foodDetail.price) * buyQuantity }}</span>
              </div>
            </div>
            <div class="buy-content">
              <div class="quantity-selector">
                <span class="quantity-label">数量</span>
                <div class="quantity-control">
                  <button class="qty-btn" @click="decreaseQuantity" :disabled="buyQuantity <= 1">-</button>
                  <span class="qty-value">{{ buyQuantity }}</span>
                  <button class="qty-btn" @click="increaseQuantity" :disabled="buyQuantity >= 99">+</button>
                </div>
              </div>
              <div class="buy-buttons">
                <button class="btn btn-cart" @click="addToCart">
                  <span>🛒</span>
                  <span>加入购物车</span>
                </button>
                <button class="btn btn-buy" @click="buyNow">
                  <span>💰</span>
                  <span>立即购买</span>
                </button>
              </div>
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
                placeholder="分享你的美食体验..." 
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
                <div class="empty-icon">🍜</div>
                <p>暂无评论，快来发表第一条评论吧！</p>
              </div>
            </div>
          </div>

          <div class="food-actions">
            <button class="btn btn-secondary" @click="goBack">返回列表</button>
          </div>
        </article>

        <div v-else class="empty-state">
          <p>未找到相关美食</p>
          <button class="btn btn-primary" @click="goBack">返回列表</button>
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

const foodDetail = ref(null)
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

const buyQuantity = ref(1)

const sortedComments = computed(() => {
  const list = [...comments.value]
  if (sortType.value === 'hottest') {
    return list.sort((a, b) => (b.likeCount || 0) - (a.likeCount || 0))
  }
  return list.sort((a, b) => new Date(b.time) - new Date(a.time))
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

const loadFoodDetail = async () => {
  const foodId = route.params.id
  if (!foodId) {
    error.value = '无效的美食ID'
    return
  }

  loading.value = true
  error.value = ''

  try {
    const res = await api.get(`/foods/${foodId}`)
    if (res.code === 200 && res.data) {
      foodDetail.value = res.data
      likeCount.value = res.data.likeCount || Math.floor(Math.random() * 100) + 10
      addToHistory(res.data)
      loadLocalData(foodId)
      
      // 确保详情页图片与列表页一致
      const allFoods = JSON.parse(localStorage.getItem('allFoods') || '[]')
      const foodFromList = allFoods.find(f => f.id === foodId)
      if (foodFromList && foodFromList.imageUrl) {
        foodDetail.value.imageUrl = foodFromList.imageUrl
      }
    } else {
      error.value = '未找到相关美食'
    }
  } catch (err) {
    error.value = '加载失败，请检查网络连接'
    console.error('Failed to load food detail:', err)
  } finally {
    loading.value = false
  }
}

const loadLocalData = (foodId) => {
  const likedFoods = JSON.parse(localStorage.getItem('likedFoods') || '[]')
  isLiked.value = likedFoods.includes(foodId)

  const storedFavorites = JSON.parse(localStorage.getItem('favoriteFoods') || '[]')
  isFavorited.value = storedFavorites.some(f => f.id === foodId)

  const storedComments = JSON.parse(localStorage.getItem(`foodComments_${foodId}`) || '[]')
  comments.value = storedComments

  if (comments.value.length === 0) {
    comments.value = [
      { 
        id: 1,
        user: '吃货小张', 
        text: '味道很棒，推荐大家尝尝！', 
        rating: 5,
        time: '2024-05-15',
        likeCount: 15,
        liked: false,
        replies: []
      },
      { 
        id: 2,
        user: '美食达人', 
        text: '特色鲜明，很有当地风味。', 
        rating: 4,
        time: '2024-05-10',
        likeCount: 8,
        liked: false,
        replies: []
      }
    ]
  }
}

const toggleLike = () => {
  const foodId = route.params.id
  const likedFoods = JSON.parse(localStorage.getItem('likedFoods') || '[]')

  if (isLiked.value) {
    const index = likedFoods.indexOf(foodId)
    if (index > -1) likedFoods.splice(index, 1)
    likeCount.value--
  } else {
    likedFoods.push(foodId)
    likeCount.value++
  }

  isLiked.value = !isLiked.value
  localStorage.setItem('likedFoods', JSON.stringify(likedFoods))
}

const toggleFavorite = () => {
  const foodId = route.params.id
  const storedFavorites = JSON.parse(localStorage.getItem('favoriteFoods') || '[]')

  if (isFavorited.value) {
    const index = storedFavorites.findIndex(f => f.id === foodId)
    if (index > -1) storedFavorites.splice(index, 1)
  } else {
    storedFavorites.push({
      id: foodId,
      name: foodDetail.value.name,
      image: foodDetail.value.imageUrl,
      category: foodDetail.value.category,
      location: foodDetail.value.location,
      description: foodDetail.value.description
    })
  }

  isFavorited.value = !isFavorited.value
  localStorage.setItem('favoriteFoods', JSON.stringify(storedFavorites))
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
  localStorage.setItem(`foodComments_${route.params.id}`, JSON.stringify(comments.value))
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
  localStorage.setItem(`foodComments_${route.params.id}`, JSON.stringify(comments.value))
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
  
  localStorage.setItem(`foodComments_${route.params.id}`, JSON.stringify(comments.value))
  cancelReply()
}

const addToHistory = (food) => {
  const storedHistory = JSON.parse(localStorage.getItem('recentHistory') || '[]')
  const historyItem = {
    id: food.id,
    name: food.name,
    type: 'food',
    time: new Date().toLocaleDateString('zh-CN')
  }

  const existingIndex = storedHistory.findIndex(h => h.id === food.id && h.type === 'food')
  if (existingIndex > -1) {
    storedHistory.splice(existingIndex, 1)
  }

  storedHistory.unshift(historyItem)
  if (storedHistory.length > 20) {
    storedHistory.pop()
  }

  localStorage.setItem('recentHistory', JSON.stringify(storedHistory))
}

const increaseQuantity = () => {
  if (buyQuantity.value < 99) {
    buyQuantity.value++
  }
}

const decreaseQuantity = () => {
  if (buyQuantity.value > 1) {
    buyQuantity.value--
  }
}

const addToCart = () => {
  const cart = JSON.parse(localStorage.getItem('cart') || '[]')
  const existingItem = cart.find(item => item.id === foodDetail.value.id)
  
  if (existingItem) {
    existingItem.quantity += buyQuantity.value
  } else {
    cart.push({
      id: foodDetail.value.id,
      name: foodDetail.value.name,
      price: parseFloat(foodDetail.value.price),
      image: foodDetail.value.imageUrl,
      quantity: buyQuantity.value,
      type: 'food'
    })
  }
  
  localStorage.setItem('cart', JSON.stringify(cart))
  if (confirm(`已成功加入购物车！共 ${buyQuantity.value} 份 \n\n是否前往购物车查看？`)) {
    router.push('/profile')
    setTimeout(() => {
      const section = document.getElementById('cart-section')
      if (section) {
        section.scrollIntoView({ behavior: 'smooth' })
      }
    }, 100)
  }
  buyQuantity.value = 1
}

const buyNow = () => {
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
  
  const order = {
    id: Date.now(),
    orderNo: 'DD' + Date.now(),
    items: [{
      id: foodDetail.value.id,
      name: foodDetail.value.name,
      price: parseFloat(foodDetail.value.price),
      image: foodDetail.value.imageUrl,
      quantity: buyQuantity.value,
      type: 'food'
    }],
    totalPrice: parseFloat(foodDetail.value.price) * buyQuantity.value,
    status: '待支付',
    createTime: new Date().toLocaleString('zh-CN'),
    type: 'food',
    userName: userName,
    userPhone: userPhone,
    userEmail: userEmail,
    remark: ''
  }
  
  const orders = JSON.parse(localStorage.getItem('orders') || '[]')
  orders.unshift(order)
  localStorage.setItem('orders', JSON.stringify(orders))
  
  if (confirm(`订单已创建！订单金额：¥${order.totalPrice} \n\n是否前往订单列表查看？`)) {
    router.push('/profile')
    setTimeout(() => {
      const section = document.getElementById('orders-section')
      if (section) {
        section.scrollIntoView({ behavior: 'smooth' })
      }
    }, 100)
  }
  buyQuantity.value = 1
}

const goBack = () => {
  router.push('/foods')
}

onMounted(() => {
  loadFoodDetail()
})
</script>

<style scoped>
.food-detail {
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
  border-top: 4px solid #e65100;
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

.food-article {
  background: white;
  border-radius: 8px;
  padding: 40px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.food-header {
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid #eee;
}

.food-title {
  font-size: 2rem;
  color: #333;
  margin-bottom: 10px;
  line-height: 1.4;
}

.food-category {
  display: inline-block;
  padding: 4px 12px;
  background: #fff8e1;
  color: #ff8f00;
  border-radius: 4px;
  font-size: 0.85rem;
  margin-bottom: 15px;
}

.food-meta {
  display: flex;
  gap: 20px;
  color: #666;
  font-size: 0.9rem;
  flex-wrap: wrap;
}

.food-price {
  color: #e65100;
  font-weight: bold;
  font-size: 1.1rem;
}

.food-rating {
  color: #ff9800;
}

.food-image {
  margin: 30px 0;
  border-radius: 8px;
  overflow: hidden;
}

.food-image img {
  width: 100%;
  height: 300px;
  object-fit: cover;
}

.food-content {
  margin-bottom: 40px;
}

.food-content h2 {
  font-size: 1.4rem;
  color: #333;
  margin: 30px 0 15px;
  padding-bottom: 8px;
  border-bottom: 1px solid #eee;
}

.food-content p {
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

.buy-section {
  background: linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%);
  border-radius: 12px;
  padding: 25px;
  margin-bottom: 30px;
  border: 1px solid #ffcc80;
}

.buy-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px dashed #ffb74d;
}

.buy-header h3 {
  margin: 0;
  color: #e65100;
  font-size: 1.2rem;
}

.price-info {
  font-size: 1.5rem;
  font-weight: bold;
  color: #e65100;
}

.buy-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px;
}

.quantity-selector {
  display: flex;
  align-items: center;
  gap: 15px;
}

.quantity-label {
  color: #666;
  font-size: 0.95rem;
}

.quantity-control {
  display: flex;
  align-items: center;
  background: white;
  border-radius: 20px;
  padding: 5px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.qty-btn {
  width: 35px;
  height: 35px;
  border: none;
  background: #fff;
  color: #e65100;
  font-size: 1.3rem;
  cursor: pointer;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.qty-btn:hover:not(:disabled) {
  background: #e65100;
  color: white;
}

.qty-btn:disabled {
  color: #ccc;
  cursor: not-allowed;
}

.qty-value {
  min-width: 40px;
  text-align: center;
  font-weight: bold;
  color: #333;
  font-size: 1.1rem;
}

.buy-buttons {
  display: flex;
  gap: 15px;
}

.btn-cart {
  background: #5d4037;
  color: white;
  padding: 12px 25px;
  border-radius: 25px;
  font-size: 0.95rem;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s;
}

.btn-cart:hover {
  background: #4e342e;
  transform: translateY(-2px);
}

.btn-buy {
  background: #e65100;
  color: white;
  padding: 12px 25px;
  border-radius: 25px;
  font-size: 0.95rem;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s;
}

.btn-buy:hover {
  background: #bf360c;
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
  border-color: #e65100;
  color: #e65100;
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
  border-bottom: 2px solid #e65100;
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
  background: #e65100;
  color: white;
  border-color: #e65100;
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
  border-color: #e65100;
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
  background: #e65100;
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
  background: #fff3e0;
  color: #e65100;
}

.replies-section {
  margin-top: 15px;
  padding-left: 15px;
  border-left: 3px solid #ffcc80;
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
  color: #e65100;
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
  border-color: #e65100;
}

.btn-sm {
  padding: 6px 15px;
  font-size: 0.85rem;
  border: none;
  border-radius: 15px;
  cursor: pointer;
  background: #e65100;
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

.food-actions {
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
  background: #e65100;
  color: white;
}

.btn-primary:hover {
  background: #bf360c;
}

.btn-secondary {
  background: #f5f5f5;
  color: #333;
  border: 1px solid #ddd;
}

.btn-secondary:hover {
  background: #e0e0e0;
}

@media (max-width: 768px) {
  .food-article {
    padding: 20px;
  }

  .food-title {
    font-size: 1.5rem;
  }

  .food-image img {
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
