<template>
  <div class="profile-page">
    <div class="container">
      <div class="profile-header-card">
        <div class="user-info">
          <div class="avatar-wrapper" @click="triggerAvatarUpload">
            <div class="avatar">
              <img v-if="userAvatar" :src="userAvatar" alt="头像" />
              <span v-else>{{ userInitials }}</span>
            </div>
            <div class="avatar-overlay">
              <span class="camera-icon">📷</span>
              <span class="avatar-tip">{{ isUploading ? '上传中...' : '修改头像' }}</span>
            </div>
            <input ref="avatarInput" type="file" accept="image/*" @change="handleAvatarChange" style="display:none" :disabled="isUploading" />
          </div>
          <div class="user-details">
            <h2>{{ username }}</h2>
            <p class="user-role">{{ isLoggedIn ? '用户' : '游客' }}</p>
            <p class="user-id" v-if="isLoggedIn">ID: {{ userId }}</p>
            <button v-if="isLoggedIn" class="btn-edit-profile" @click="openEditModal">编辑资料</button>
          </div>
        </div>
        <div class="user-actions" v-if="isLoggedIn">
          <div class="action-item" @click="scrollToFavorites('spots')">
            <div class="action-icon">📍</div>
            <span>收藏景点</span>
          </div>
          <div class="action-item" @click="scrollToFavorites('foods')">
            <div class="action-icon">🍜</div>
            <span>收藏美食</span>
          </div>
          <div class="action-item" @click="scrollToFavorites('homestays')">
            <div class="action-icon">🏠</div>
            <span>收藏民宿</span>
          </div>
          <div class="action-item" @click="scrollToOrders">
            <div class="action-icon">📦</div>
            <span>我的订单</span>
          </div>
          <div class="action-item" @click="scrollToBookings">
            <div class="action-icon">🛎️</div>
            <span>民宿预订</span>
          </div>
          <div class="action-item" @click="scrollToCart">
            <div class="action-icon">🛒</div>
            <span>购物车</span>
          </div>
          <div class="action-item" @click="goToHistory">
            <div class="action-icon">📜</div>
            <span>浏览历史</span>
          </div>
        </div>
      </div>



      <div class="content-section" v-if="isLoggedIn" id="favorites-section">
        <div class="section-header">
          <h3>我的收藏</h3>
          <span class="order-count">{{ stats.spots + stats.foods + stats.homestays }} 个收藏</span>
        </div>

        <div v-if="favoriteSpots.length > 0" class="favorites-category" id="favorites-spots">
          <h4>📍 景点 ({{ stats.spots }})</h4>
          <div class="card-grid">
            <div v-for="spot in favoriteSpots" :key="spot.id" class="card">
              <div class="card-image">
                <img :src="spot.image || defaultSpotImage" :alt="spot.name" />
                <span class="card-badge">景点</span>
                <button class="remove-btn" @click="removeFavorite('spots', spot.id)">×</button>
              </div>
              <div class="card-content">
                <h4>{{ spot.name }}</h4>
                <p class="location" v-if="spot.location">{{ spot.location }}</p>
                <p class="desc">{{ spot.description }}</p>
              </div>
            </div>
          </div>
        </div>

        <div v-if="favoriteFoods.length > 0" class="favorites-category" id="favorites-foods">
          <h4>🍜 美食 ({{ stats.foods }})</h4>
          <div class="card-grid">
            <div v-for="food in favoriteFoods" :key="food.id" class="card">
              <div class="card-image">
                <img :src="food.image || defaultFoodImage" :alt="food.name" />
                <span class="card-badge food">美食</span>
                <button class="remove-btn" @click="removeFavorite('foods', food.id)">×</button>
              </div>
              <div class="card-content">
                <h4>{{ food.name }}</h4>
                <span class="tag" v-if="food.category">{{ food.category }}</span>
                <p class="location" v-if="food.location">{{ food.location }}</p>
                <p class="desc">{{ food.description }}</p>
              </div>
            </div>
          </div>
        </div>

        <div v-if="favoriteHomestays.length > 0" class="favorites-category" id="favorites-homestays">
          <h4>🏠 民宿 ({{ stats.homestays }})</h4>
          <div class="card-grid">
            <div v-for="homestay in favoriteHomestays" :key="homestay.id" class="card">
              <div class="card-image">
                <img :src="homestay.image || defaultHomestayImage" :alt="homestay.name" />
                <span class="card-badge homestay">民宿</span>
                <button class="remove-btn" @click="removeFavorite('homestays', homestay.id)">×</button>
              </div>
              <div class="card-content">
                <h4>{{ homestay.name }}</h4>
                <p class="location" v-if="homestay.address">{{ homestay.address }}</p>
                <p class="desc">{{ homestay.description }}</p>
              </div>
            </div>
          </div>
        </div>

        <div class="empty-tip" v-if="stats.spots === 0 && stats.foods === 0 && stats.homestays === 0">
          <p>暂无收藏内容</p>
          <router-link to="/spots" class="btn-link">去收藏 →</router-link>
        </div>
      </div>

      <div class="content-section" v-if="isLoggedIn" id="orders-section">
        <div class="section-header">
          <h3>我的订单 (美食)</h3>
          <span class="order-count">{{ orders.length }} 笔订单</span>
        </div>
        <div class="order-list" v-if="orders.length > 0">
          <div v-for="order in orders" :key="order.id" class="order-item">
            <div class="order-header">
              <span class="order-id">订单号: {{ order.id }}</span>
              <span class="order-status" :class="order.status">{{ order.status }}</span>
            </div>
            <div class="order-content">
              <div v-for="item in order.items" :key="item.id" class="order-product">
                <img :src="item.image || defaultFoodImage" :alt="item.name" class="order-img" />
                <div class="order-info">
                  <span class="order-name">{{ item.name }}</span>
                  <span class="order-qty">x{{ item.quantity }}</span>
                </div>
                <span class="order-price">¥{{ (item.price * item.quantity).toFixed(2) }}</span>
              </div>
            </div>
            <div class="order-footer">
              <span class="order-time">{{ order.createTime }}</span>
              <div class="order-actions">
                <span class="order-total">合计: ¥{{ order.totalPrice.toFixed(2) }}</span>
                <button v-if="order.status === '待支付'" class="btn btn-sm btn-cancel" @click="cancelOrder(order.id)">取消订单</button>
                <button v-if="order.status === '待支付'" class="btn btn-sm btn-pay">去支付</button>
                <button v-if="order.status === '待确认'" class="btn btn-sm btn-confirm" @click="confirmOrder(order.id)">确认收货</button>
                <button v-if="order.status === '已完成' || order.status === '已取消'" class="btn btn-sm btn-delete" @click="deleteOrder(order.id)">删除订单</button>
              </div>
            </div>
          </div>
        </div>
        <div class="empty-tip" v-else>
          <p>暂无订单记录</p>
          <router-link to="/foods" class="btn-link">去购买美食 →</router-link>
        </div>
      </div>

      <div class="content-section" v-if="isLoggedIn" id="bookings-section">
        <div class="section-header">
          <h3>民宿预订</h3>
          <span class="order-count">{{ bookings.length }} 笔预订</span>
        </div>
        <div class="order-list" v-if="bookings.length > 0">
          <div v-for="booking in bookings" :key="booking.id" class="order-item booking">
            <div class="order-header">
              <span class="order-id">预订号: {{ booking.id }}</span>
              <span class="order-status" :class="booking.status">{{ booking.status }}</span>
            </div>
            <div class="booking-content">
              <img :src="booking.homestayImage || defaultHomestayImage" :alt="booking.homestayName" class="booking-img" />
              <div class="booking-info">
                <h4>{{ booking.homestayName }}</h4>
                <p>入住: {{ booking.checkInDate }}</p>
                <p>离店: {{ booking.checkOutDate }} ({{ booking.nights }}晚)</p>
                <p>人数: {{ booking.guests }} 人</p>
              </div>
            </div>
            <div class="order-footer">
              <span class="order-time">{{ booking.createTime }}</span>
              <div class="order-actions">
                <span class="order-total">总价: ¥{{ booking.price.toFixed(2) }}</span>
                <button v-if="booking.status === '待支付'" class="btn btn-sm btn-cancel" @click="cancelBooking(booking.id)">取消预订</button>
                <button v-if="booking.status === '待支付'" class="btn btn-sm btn-pay" @click="payBooking(booking.id)">去支付</button>
                <button v-if="booking.status === '已完成' || booking.status === '已取消'" class="btn btn-sm btn-delete" @click="deleteBooking(booking.id)">删除预订</button>
              </div>
            </div>
          </div>
        </div>
        <div class="empty-tip" v-else>
          <p>暂无民宿预订记录</p>
          <router-link to="/homestays" class="btn-link">去预订民宿 →</router-link>
        </div>
      </div>

      <div class="content-section" v-if="isLoggedIn" id="cart-section">
        <div class="section-header">
          <h3>购物车</h3>
          <div class="cart-actions-header">
            <label class="select-all">
              <input type="checkbox" v-model="selectAll" @change="toggleSelectAll" />
              全选
            </label>
            <span class="order-count">{{ cartItems.length }} 件商品</span>
          </div>
        </div>
        <div class="order-list" v-if="cartItems.length > 0">
          <div v-for="item in cartItems" :key="item.id" class="order-item cart-item">
            <div class="order-content">
              <input type="checkbox" class="item-checkbox" v-model="selectedItems" :value="item.id" />
              <img :src="item.image || defaultFoodImage" :alt="item.name" class="order-img" />
              <div class="order-info">
                <span class="order-name">{{ item.name }}</span>
                <div class="qty-control">
                  <button class="qty-btn" @click="updateQuantity(item.id, item.quantity - 1)" :disabled="item.quantity <= 1">-</button>
                  <span class="qty-value">{{ item.quantity }}</span>
                  <button class="qty-btn" @click="updateQuantity(item.id, item.quantity + 1)" :disabled="item.quantity >= 99">+</button>
                </div>
              </div>
              <span class="order-price">¥{{ (item.price * item.quantity).toFixed(2) }}</span>
              <button class="remove-btn" @click="removeFromCart(item.id)">×</button>
            </div>
          </div>
        </div>
        <div class="cart-footer" v-if="cartItems.length > 0">
          <div class="total-info">
            <span>合计: </span>
            <span class="total-price">¥{{ totalPrice.toFixed(2) }}</span>
            <span class="selected-count">(已选 {{ selectedCount }} 件)</span>
          </div>
          <button class="btn btn-primary" @click="checkout" :disabled="selectedCount === 0">
            结算 ({{ selectedCount }})
          </button>
        </div>
        <div class="empty-tip" v-else>
          <p>购物车是空的</p>
          <router-link to="/foods" class="btn-link">去购买美食 →</router-link>
        </div>
      </div>

      <div class="content-section" v-if="isLoggedIn">
        <div class="section-header">
          <h3>最近浏览</h3>
          <button class="clear-btn" @click="clearHistory">清空历史</button>
        </div>
        <div class="history-list" v-if="recentHistory.length > 0">
          <div v-for="(item, index) in recentHistory" :key="index" class="history-item">
            <span class="history-type" :class="item.type">{{ getTypeName(item.type) }}</span>
            <span class="history-name">{{ item.name }}</span>
            <span class="history-time">{{ item.time }}</span>
          </div>
        </div>
        <div class="empty-tip" v-else>
          <p>暂无浏览记录</p>
        </div>
      </div>

      <div class="profile-actions" v-if="isLoggedIn">
        <button class="btn btn-secondary" @click="handleLogout">退出登录</button>
      </div>

      <div class="login-prompt" v-if="!isLoggedIn">
        <div class="prompt-icon">👤</div>
        <h3>登录后体验更多功能</h3>
        <p>登录后可收藏景点、美食、民宿，记录您的乡村之旅</p>
        <router-link to="/login" class="btn btn-primary">立即登录</router-link>
      </div>
    </div>

    <!-- 编辑资料弹窗 -->
    <div v-if="showEditModal" class="modal-overlay" @click.self="showEditModal = false">
      <div class="modal-content">
        <div class="modal-header">
          <h3>编辑个人资料</h3>
          <button class="close-btn" @click="showEditModal = false">×</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>用户名</label>
            <input v-model="editForm.username" type="text" placeholder="请输入用户名" maxlength="20" />
            <small class="form-hint">用户名是登录账号，修改后请使用新用户名登录</small>
          </div>
          <div class="form-group">
            <label>昵称</label>
            <input v-model="editForm.nickname" type="text" placeholder="请输入昵称" maxlength="20" />
          </div>
          <div class="form-group">
            <label>手机号</label>
            <input v-model="editForm.phone" type="tel" placeholder="请输入手机号" maxlength="11" />
          </div>
          <div class="form-group">
            <label>邮箱</label>
            <input v-model="editForm.email" type="email" placeholder="请输入邮箱" />
          </div>
          <div class="form-group">
            <label>个人简介</label>
            <textarea v-model="editForm.bio" placeholder="介绍一下自己吧..." maxlength="200" rows="3"></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-cancel" @click="showEditModal = false">取消</button>
          <button class="btn btn-primary" @click="saveProfile" :disabled="isSaving">{{ isSaving ? '保存中...' : '保存' }}</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const defaultSpotImage = 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=400&h=300&fit=crop'
const defaultFoodImage = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop'
const defaultHomestayImage = 'https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?w=400&h=300&fit=crop'

const isLoggedIn = computed(() => {
  try {
    return localStorage.getItem('userToken') === 'logged_in' || localStorage.getItem('adminToken') === 'logged_in'
  } catch (e) {
    return false
  }
})

const isAdmin = computed(() => {
  try {
    return localStorage.getItem('adminToken') === 'logged_in'
  } catch (e) {
    return false
  }
})

const username = computed(() => {
  try {
    const userInfo = localStorage.getItem('userInfo')
    if (userInfo) {
      const parsed = JSON.parse(userInfo)
      return parsed.nickname || parsed.username || '游客'
    }
    const adminUser = localStorage.getItem('adminUser')
    if (adminUser) {
      const parsed = JSON.parse(adminUser)
      return parsed.username || '管理员'
    }
    return '游客'
  } catch (e) {
    return '游客'
  }
})

const userId = computed(() => {
  try {
    const userInfo = localStorage.getItem('userInfo')
    if (userInfo) {
      const parsed = JSON.parse(userInfo)
      if (parsed.id) {
        return parsed.id
      }
      const username = parsed.username || parsed.nickname || 'user'
      let hash = 0
      for (let i = 0; i < username.length; i++) {
        hash = username.charCodeAt(i) + ((hash << 5) - hash)
      }
      return 'U' + Math.abs(hash).toString(36).toUpperCase().padStart(8, '0')
    }
    const adminUser = localStorage.getItem('adminUser')
    if (adminUser) {
      const parsed = JSON.parse(adminUser)
      return parsed.id || 'A001'
    }
    return '-'
  } catch (e) {
    return '-'
  }
})

const userInitials = computed(() => {
  const name = username.value
  return name ? name.charAt(0).toUpperCase() : '?'
})

const totalPrice = computed(() => {
  return cartItems.value
    .filter(item => selectedItems.value.includes(item.id))
    .reduce((sum, item) => sum + item.price * item.quantity, 0)
})

const selectedCount = computed(() => {
  return selectedItems.value.length
})

const stats = ref({
  spots: 0,
  foods: 0,
  homestays: 0
})

const favoriteSpots = ref([])
const favoriteFoods = ref([])
const favoriteHomestays = ref([])
const recentHistory = ref([])
const orders = ref([])
const bookings = ref([])
const cartItems = ref([])
const selectedItems = ref([])
const selectAll = ref(false)

// 头像上传相关
const avatarInput = ref(null)
const isUploading = ref(false)

// 将相对路径转换为完整 URL
const getFullAvatarUrl = (avatarPath) => {
  if (!avatarPath) return ''
  
  // 如果已经是完整 URL（http/https 开头），直接返回
  if (avatarPath.startsWith('http://') || avatarPath.startsWith('https://')) {
    return avatarPath
  }
  
  // 如果是 base64 数据 URL，直接返回
  if (avatarPath.startsWith('data:image/')) {
    return avatarPath
  }
  
  // 如果是相对路径，拼接后端地址
  return 'http://localhost:8080' + avatarPath
}

const userAvatar = computed(() => {
  try {
    // 先尝试从 userInfo 获取
    const info = localStorage.getItem('userInfo')
    if (info) {
      const parsed = JSON.parse(info)
      if (parsed.avatar) {
        return getFullAvatarUrl(parsed.avatar)
      }
    }
    
    // 如果是管理员，尝试从 adminUser 获取
    if (isAdmin.value) {
      const adminInfo = localStorage.getItem('adminUser')
      if (adminInfo) {
        try {
          const parsed = JSON.parse(adminInfo)
          if (parsed.avatar) {
            return getFullAvatarUrl(parsed.avatar)
          }
        } catch (e) {
          // adminUser 不是 JSON 格式
        }
      }
    }
  } catch (e) {
    console.error('读取头像失败:', e)
  }
  return ''
})

// 编辑资料相关
const showEditModal = ref(false)
const isSaving = ref(false)
const editForm = ref({
  username: '',
  nickname: '',
  phone: '',
  email: '',
  bio: ''
})

const safeParse = (value) => {
  if (!value) return null
  try {
    return JSON.parse(value)
  } catch (e) {
    return null
  }
}

const loadUserData = () => {
  try {
    if (isLoggedIn.value) {
      const storedSpots = safeParse(localStorage.getItem('favoriteSpots'))
      const storedFoods = safeParse(localStorage.getItem('favoriteFoods'))
      const storedHomestays = safeParse(localStorage.getItem('favoriteHomestays'))
      const storedHistory = safeParse(localStorage.getItem('recentHistory'))
      const storedOrders = safeParse(localStorage.getItem('orders'))
      const storedBookings = safeParse(localStorage.getItem('bookings'))
      const storedCart = safeParse(localStorage.getItem('cart'))

      if (storedSpots) {
        favoriteSpots.value = storedSpots
        stats.value.spots = storedSpots.length
      }
      if (storedFoods) {
        favoriteFoods.value = storedFoods
        stats.value.foods = storedFoods.length
      }
      if (storedHomestays) {
        favoriteHomestays.value = storedHomestays
        stats.value.homestays = storedHomestays.length
      }
      if (storedHistory) {
        recentHistory.value = storedHistory
      }
      if (storedOrders) {
        orders.value = storedOrders
      }
      if (storedBookings) {
        bookings.value = storedBookings
      }
      if (storedCart) {
        cartItems.value = storedCart
        selectedItems.value = storedCart.map(item => item.id)
        selectAll.value = storedCart.length > 0
      }
    }
  } catch (e) {
    console.error('加载用户数据失败', e)
  }
}

const removeFromCart = (id) => {
  cartItems.value = cartItems.value.filter(item => item.id !== id)
  selectedItems.value = selectedItems.value.filter(itemId => itemId !== id)
  if (selectedItems.value.length === 0) {
    selectAll.value = false
  }
  localStorage.setItem('cart', JSON.stringify(cartItems.value))
}

const updateQuantity = (id, newQty) => {
  if (newQty < 1 || newQty > 99) return
  const item = cartItems.value.find(item => item.id === id)
  if (item) {
    item.quantity = newQty
    localStorage.setItem('cart', JSON.stringify(cartItems.value))
  }
}

const toggleSelectAll = () => {
  if (selectAll.value) {
    selectedItems.value = cartItems.value.map(item => item.id)
  } else {
    selectedItems.value = []
  }
}

const checkout = () => {
  if (selectedItems.value.length === 0) return

  const selectedProducts = cartItems.value.filter(item =>
    selectedItems.value.includes(item.id)
  )

  if (confirm(`确定结算这 ${selectedItems.value.length} 件商品吗？总价：¥${totalPrice.value.toFixed(2)}`)) {
    const order = {
      id: Date.now(),
      items: selectedProducts,
      totalPrice: totalPrice.value,
      status: '待支付',
      createTime: new Date().toLocaleString('zh-CN'),
      type: 'food'
    }

    orders.value.unshift(order)
    localStorage.setItem('orders', JSON.stringify(orders.value))

    cartItems.value = cartItems.value.filter(item =>
      !selectedItems.value.includes(item.id)
    )
    selectedItems.value = []
    selectAll.value = cartItems.value.length > 0 && selectedItems.value.length === cartItems.value.length
    localStorage.setItem('cart', JSON.stringify(cartItems.value))

    alert('订单创建成功！')
    scrollToOrders()
  }
}

const cancelOrder = (id) => {
  if (confirm('确定要取消这个订单吗？')) {
    const order = orders.value.find(o => o.id === id)
    if (order) {
      order.status = '已取消'
      localStorage.setItem('orders', JSON.stringify(orders.value))
      alert('订单已取消')
    }
  }
}

const confirmOrder = (id) => {
  if (confirm('确定已收到商品？')) {
    const order = orders.value.find(o => o.id === id)
    if (order) {
      order.status = '已完成'
      localStorage.setItem('orders', JSON.stringify(orders.value))
      alert('订单已完成')
    }
  }
}

const deleteOrder = (id) => {
  if (confirm('确定要删除这个订单吗？')) {
    orders.value = orders.value.filter(o => o.id !== id)
    localStorage.setItem('orders', JSON.stringify(orders.value))
    alert('订单已删除')
  }
}

const cancelBooking = (id) => {
  if (confirm('确定要取消这个预订吗？')) {
    const booking = bookings.value.find(b => b.id === id)
    if (booking) {
      booking.status = '已取消'
      localStorage.setItem('bookings', JSON.stringify(bookings.value))
      alert('预订已取消')
    }
  }
}

const payBooking = (id) => {
  const booking = bookings.value.find(b => b.id === id)
  if (booking) {
    // 模拟支付流程
    alert(`正在支付 ¥${booking.price.toFixed(2)}...`)
    
    // 更新订单状态为已支付
    booking.status = '已支付'
    localStorage.setItem('bookings', JSON.stringify(bookings.value))
    
    alert('支付成功！预订已确认')
  }
}

const deleteBooking = (id) => {
  if (confirm('确定要删除这个预订吗？')) {
    bookings.value = bookings.value.filter(b => b.id !== id)
    localStorage.setItem('bookings', JSON.stringify(bookings.value))
    alert('预订已删除')
  }
}

const scrollToOrders = () => {
  const section = document.getElementById('orders-section')
  if (section) {
    section.scrollIntoView({ behavior: 'smooth' })
  }
}

const scrollToBookings = () => {
  const section = document.getElementById('bookings-section')
  if (section) {
    section.scrollIntoView({ behavior: 'smooth' })
  }
}

const scrollToCart = () => {
  const section = document.getElementById('cart-section')
  if (section) {
    section.scrollIntoView({ behavior: 'smooth' })
  }
}

const goToOrders = () => {
  scrollToOrders()
}

const goToBookings = () => {
  scrollToBookings()
}

const goToCart = () => {
  scrollToCart()
}

const removeFavorite = (type, id) => {
  if (type === 'spots') {
    favoriteSpots.value = favoriteSpots.value.filter(item => item.id !== id)
    localStorage.setItem('favoriteSpots', JSON.stringify(favoriteSpots.value))
    stats.value.spots = favoriteSpots.value.length
  } else if (type === 'foods') {
    favoriteFoods.value = favoriteFoods.value.filter(item => item.id !== id)
    localStorage.setItem('favoriteFoods', JSON.stringify(favoriteFoods.value))
    stats.value.foods = favoriteFoods.value.length
  } else if (type === 'homestays') {
    favoriteHomestays.value = favoriteHomestays.value.filter(item => item.id !== id)
    localStorage.setItem('favoriteHomestays', JSON.stringify(favoriteHomestays.value))
    stats.value.homestays = favoriteHomestays.value.length
  }
}

const clearHistory = () => {
  if (confirm('确定要清空所有浏览历史吗？')) {
    recentHistory.value = []
    localStorage.removeItem('recentHistory')
  }
}

const scrollToFavorites = (type) => {
  const section = document.getElementById(`favorites-${type}`)
  if (section) {
    section.scrollIntoView({ behavior: 'smooth' })
  } else {
    const favoritesSection = document.getElementById('favorites-section')
    if (favoritesSection) {
      favoritesSection.scrollIntoView({ behavior: 'smooth' })
    }
  }
}

const goToHistory = () => {
  const section = document.querySelector('.history-list')
  if (section) {
    section.scrollIntoView({ behavior: 'smooth' })
  }
}

const getTypeName = (type) => {
  const typeMap = {
    spot: '景点',
    food: '美食',
    homestay: '民宿',
    culture: '文化'
  }
  return typeMap[type] || type
}

const handleLogout = () => {
  if (confirm('确定要退出登录吗？')) {
    // 保存头像到独立存储，以便下次登录时恢复
    try {
      const userInfo = localStorage.getItem('userInfo')
      if (userInfo) {
        const parsed = JSON.parse(userInfo)
        if (parsed.avatar) {
          localStorage.setItem('savedAvatar', parsed.avatar)
        }
      }
    } catch (e) {
      console.warn('保存头像失败:', e)
    }
    
    localStorage.removeItem('userToken')
    localStorage.removeItem('userInfo')
    localStorage.removeItem('adminToken')
    localStorage.removeItem('adminUser')
    router.push('/')
  }
}

// 触发头像上传
const triggerAvatarUpload = () => {
  if (!isLoggedIn.value) {
    alert('请先登录')
    return
  }
  avatarInput.value?.click()
}

// 本地保存头像（base64编码）
const saveAvatarLocally = (file) => {
  const reader = new FileReader()
  reader.onload = (e) => {
    const base64Data = e.target.result
    
    // 更新本地存储的用户信息
    const currentInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
    const updatedInfo = {
      ...currentInfo,
      avatar: base64Data
    }
    localStorage.setItem('userInfo', JSON.stringify(updatedInfo))
    
    // 如果是管理员，也更新管理员信息
    const adminUser = localStorage.getItem('adminUser')
    if (adminUser) {
      try {
        const parsed = JSON.parse(adminUser)
        parsed.avatar = base64Data
        localStorage.setItem('adminUser', JSON.stringify(parsed))
      } catch (e) {
        console.warn('adminUser 不是 JSON 格式，跳过更新')
      }
    }
    
    alert('头像已保存（本地模式），重新登录后依然有效！')
    location.reload()
  }
  reader.readAsDataURL(file)
}

// 处理头像上传
const handleAvatarChange = async (e) => {
  const file = e.target.files[0]
  if (!file) return
  
  // 检查文件大小（限制2MB）
  if (file.size > 2 * 1024 * 1024) {
    alert('图片大小不能超过2MB')
    return
  }
  
  // 检查文件类型
  if (!file.type.startsWith('image/')) {
    alert('请选择图片文件')
    return
  }
  
  try {
    const formData = new FormData()
    formData.append('file', file)
    
    isUploading.value = true
    
    console.log('开始上传头像...')
    console.log('文件名:', file.name)
    console.log('文件大小:', file.size)
    
    const response = await fetch('http://localhost:8080/api/upload/avatar', {
      method: 'POST',
      body: formData
    })
    
    console.log('响应状态:', response.status)
    console.log('响应头:', response.headers)
    
    // 先获取响应文本，检查是否为 JSON
    const responseText = await response.text()
    console.log('响应内容:', responseText)
    
    // 尝试解析 JSON
    let result
    try {
      result = JSON.parse(responseText)
    } catch (parseError) {
      console.error('JSON 解析失败，响应内容:', responseText)
      throw new Error('后端返回格式错误: ' + responseText.substring(0, 100))
    }
    
    if (result.code === 200 && result.data) {
      const avatarUrl = result.data
      
      // 更新本地存储的用户信息
      const currentInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
      const updatedInfo = {
        ...currentInfo,
        avatar: avatarUrl
      }
      localStorage.setItem('userInfo', JSON.stringify(updatedInfo))
      
      // 如果是管理员，也更新管理员信息
      const adminUser = localStorage.getItem('adminUser')
      if (adminUser) {
        try {
          const parsed = JSON.parse(adminUser)
          parsed.avatar = avatarUrl
          localStorage.setItem('adminUser', JSON.stringify(parsed))
        } catch (e) {
          console.warn('adminUser 不是 JSON 格式，跳过更新')
        }
      }
      
      alert('头像上传成功！')
      location.reload() // 刷新页面以显示新头像
    } else {
      alert('上传失败: ' + (result.message || '未知错误'))
    }
  } catch (error) {
    console.error('上传头像失败:', error)
    if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
      // 后端服务不可用，使用本地保存方案（base64编码）
      console.log('后端服务不可用，使用本地保存方案')
      saveAvatarLocally(file)
    } else {
      alert('上传失败: ' + error.message)
    }
  } finally {
    isUploading.value = false
    // 清空input，允许重复选择同一文件
    e.target.value = ''
  }
}

// 打开编辑资料弹窗
const openEditModal = () => {
  if (!isLoggedIn.value) {
    alert('请先登录')
    return
  }
  
  // 加载当前用户信息
  try {
    let userInfo = {}
    
    // 先尝试获取普通用户信息
    const userInfoStr = localStorage.getItem('userInfo')
    if (userInfoStr) {
      try {
        userInfo = JSON.parse(userInfoStr)
        console.log('解析 userInfo 成功:', userInfo)
      } catch (e) {
        console.warn('userInfo 格式错误，尝试修复:', userInfoStr)
        // 如果是管理员，从 adminUser 获取用户名
        if (isAdmin.value) {
          userInfo.username = 'root'
          userInfo.nickname = '管理员'
        } else {
          userInfo.username = 'user'
          userInfo.nickname = 'user'
        }
      }
    }
    
    // 如果是管理员，尝试获取管理员信息
    if (isAdmin.value) {
      const adminUserStr = localStorage.getItem('adminUser')
      if (adminUserStr) {
        try {
          const adminInfo = JSON.parse(adminUserStr)
          userInfo = { ...userInfo, ...adminInfo }
          console.log('解析 adminUser 成功:', adminInfo)
        } catch (e) {
          console.warn('adminUser 不是 JSON 格式，使用默认值:', adminUserStr)
          // adminUser 只是字符串，设置默认值
          userInfo.username = adminUserStr || 'root'
          userInfo.nickname = adminUserStr || 'root'
        }
      }
    }
    
    editForm.value = {
      username: userInfo.username || '',
      nickname: userInfo.nickname || userInfo.username || '',
      phone: userInfo.phone || '',
      email: userInfo.email || '',
      bio: userInfo.bio || ''
    }
    
    console.log('最终加载的用户信息:', editForm.value)
  } catch (e) {
    console.error('解析用户信息失败:', e)
    // 使用默认值
    editForm.value = {
      username: 'user',
      nickname: 'user',
      phone: '',
      email: '',
      bio: ''
    }
  }
  
  showEditModal.value = true
}

// 保存个人资料
const saveProfile = async () => {
  if (!editForm.value.nickname) {
    alert('请输入昵称')
    return
  }
  
  try {
    isSaving.value = true
    
    // 获取当前用户信息
    const currentInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
    
    // 更新用户信息
    const updatedInfo = {
      ...currentInfo,
      username: editForm.value.username,
      nickname: editForm.value.nickname,
      phone: editForm.value.phone,
      email: editForm.value.email,
      bio: editForm.value.bio
    }
    
    localStorage.setItem('userInfo', JSON.stringify(updatedInfo))
    
    // 提示用户重新登录
    const usernameChanged = currentInfo.username !== editForm.value.username
    if (usernameChanged) {
      alert('用户名已修改！下次登录请使用新用户名。')
    } else {
      alert('保存成功！')
    }
    showEditModal.value = false
    location.reload() // 刷新页面以显示新信息
  } catch (error) {
    console.error('保存失败:', error)
    alert('保存失败，请重试')
  } finally {
    isSaving.value = false
  }
}

onMounted(() => {
  loadUserData()
})
</script>

<style scoped>
.profile-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 40px 0;
}

.container {
  max-width: 1000px;
  margin: 0 auto;
  padding: 0 20px;
}

.profile-header-card {
  background: linear-gradient(135deg, #2e7d32 0%, #4caf50 100%);
  border-radius: 16px;
  padding: 30px;
  color: white;
  margin-bottom: 30px;
  box-shadow: 0 4px 12px rgba(46, 125, 50, 0.3);
}

.user-info {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 25px;
}

.avatar {
  width: 80px;
  height: 80px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2.5rem;
  font-weight: bold;
  overflow: hidden;
}

.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-wrapper {
  position: relative;
  cursor: pointer;
  transition: transform 0.3s;
}

.avatar-wrapper:hover {
  transform: scale(1.05);
}

.avatar-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s;
}

.avatar-wrapper:hover .avatar-overlay {
  opacity: 1;
}

.camera-icon {
  font-size: 1.5rem;
  margin-bottom: 4px;
}

.avatar-tip {
  font-size: 0.75rem;
  color: white;
}

.user-details h2 {
  margin: 0 0 5px 0;
  font-size: 1.5rem;
}

.user-role {
  margin: 0;
  opacity: 0.9;
  font-size: 0.95rem;
}

.user-id {
  margin: 5px 0 0 0;
  opacity: 0.7;
  font-size: 0.85rem;
}

.btn-edit-profile {
  margin-top: 10px;
  padding: 6px 16px;
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.4);
  border-radius: 20px;
  color: white;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-edit-profile:hover {
  background: rgba(255, 255, 255, 0.3);
  border-color: rgba(255, 255, 255, 0.6);
}

.user-actions {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  padding-top: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
}

.user-actions .action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 15px 10px;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s;
  min-width: 90px;
}

.user-actions .action-item:hover {
  background: rgba(255, 255, 255, 0.25);
  transform: translateY(-2px);
}

.user-actions .action-icon {
  font-size: 1.4rem;
}

.user-actions .action-item span {
  font-size: 0.8rem;
  color: white;
  opacity: 0.95;
  text-align: center;
}

.content-section {
  background: white;
  border-radius: 12px;
  padding: 25px;
  margin-bottom: 25px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
}

.favorites-category {
  margin-bottom: 30px;
}

.favorites-category:last-child {
  margin-bottom: 0;
}

.favorites-category h4 {
  margin: 0 0 15px 0;
  font-size: 1.1rem;
  color: #333;
  padding-bottom: 8px;
  border-bottom: 2px solid #e8f5e9;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h3 {
  margin: 0;
  color: #333;
  font-size: 1.1rem;
}

.view-more {
  color: #4caf50;
  text-decoration: none;
  font-size: 0.9rem;
}

.view-more:hover {
  text-decoration: underline;
}

.clear-btn {
  background: none;
  border: none;
  color: #999;
  font-size: 0.85rem;
  cursor: pointer;
}

.clear-btn:hover {
  color: #d32f2f;
}

.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 15px;
}

.card {
  background: #f8f9fa;
  border-radius: 10px;
  overflow: hidden;
  transition: all 0.3s;
}

.card:hover {
  transform: translateY(-3px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.card-image {
  height: 120px;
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
  top: 8px;
  left: 8px;
  background: rgba(46, 125, 50, 0.9);
  color: white;
  padding: 3px 10px;
  border-radius: 10px;
  font-size: 0.7rem;
}

.card-badge.food {
  background: rgba(230, 81, 0, 0.9);
}

.card-badge.homestay {
  background: rgba(33, 150, 243, 0.9);
}

.remove-btn {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 24px;
  height: 24px;
  background: rgba(0, 0, 0, 0.5);
  color: white;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  font-size: 1rem;
  line-height: 1;
  opacity: 0;
  transition: opacity 0.3s;
}

.card:hover .remove-btn {
  opacity: 1;
}

.card-content {
  padding: 12px;
}

.card-content h4 {
  margin: 0 0 6px 0;
  font-size: 0.95rem;
  color: #333;
}

.location {
  color: #4caf50;
  font-size: 0.8rem;
  margin-bottom: 4px;
}

.tag {
  display: inline-block;
  padding: 2px 6px;
  background: #fff3e0;
  color: #e65100;
  border-radius: 4px;
  font-size: 0.7rem;
  margin-bottom: 4px;
}

.desc {
  color: #666;
  font-size: 0.8rem;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.empty-tip {
  text-align: center;
  padding: 30px;
  color: #999;
}

.btn-link {
  display: inline-block;
  margin-top: 10px;
  color: #4caf50;
  text-decoration: none;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.history-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 15px;
  background: #f8f9fa;
  border-radius: 8px;
}

.history-type {
  padding: 3px 10px;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 500;
}

.history-type.spot {
  background: #e8f5e9;
  color: #2e7d32;
}

.history-type.food {
  background: #fff3e0;
  color: #e65100;
}

.history-type.homestay {
  background: #e3f2fd;
  color: #1976d2;
}

.history-type.culture {
  background: #f3e5f5;
  color: #7b1fa2;
}

.history-name {
  flex: 1;
  color: #333;
  font-size: 0.9rem;
}

.history-time {
  color: #999;
  font-size: 0.8rem;
}

.order-count {
  color: #999;
  font-size: 0.85rem;
}

.order-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.order-item {
  background: #f8f9fa;
  border-radius: 10px;
  padding: 15px;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
}

.order-id {
  color: #666;
  font-size: 0.85rem;
}

.order-status {
  padding: 3px 10px;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 500;
}

.order-status.待支付 {
  background: #fff3e0;
  color: #e65100;
}

.order-status.待确认 {
  background: #e3f2fd;
  color: #1565c0;
}

.order-status.已完成 {
  background: #e8f5e9;
  color: #2e7d32;
}

.order-status.已取消 {
  background: #f5f5f5;
  color: #999;
}

.order-content {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.order-product {
  display: flex;
  align-items: center;
  gap: 12px;
}

.order-img {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 8px;
}

.order-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.order-name {
  color: #333;
  font-size: 0.95rem;
  font-weight: 500;
}

.order-qty {
  color: #999;
  font-size: 0.8rem;
}

.order-price {
  color: #e65100;
  font-weight: bold;
  font-size: 1rem;
}

.order-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid #eee;
  flex-wrap: wrap;
  gap: 10px;
}

.order-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.order-actions .order-total {
  color: #e65100;
  font-weight: bold;
  font-size: 1rem;
}

.btn-sm {
  padding: 6px 16px;
  font-size: 0.85rem;
  border: none;
  border-radius: 16px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-cancel {
  background: #f5f5f5;
  color: #666;
}

.btn-cancel:hover {
  background: #e0e0e0;
}

.btn-pay {
  background: #e65100;
  color: white;
}

.btn-pay:hover {
  background: #bf360c;
}

.btn-confirm {
  background: #2e7d32;
  color: white;
}

.btn-confirm:hover {
  background: #1b5e20;
}

.order-time {
  color: #999;
  font-size: 0.8rem;
}

.order-total {
  color: #e65100;
  font-weight: bold;
  font-size: 1rem;
}

.booking-content {
  display: flex;
  gap: 15px;
  align-items: flex-start;
}

.booking-img {
  width: 100px;
  height: 80px;
  object-fit: cover;
  border-radius: 8px;
}

.booking-info {
  flex: 1;
}

.booking-info h4 {
  margin: 0 0 8px 0;
  color: #333;
  font-size: 1rem;
}

.booking-info p {
  margin: 4px 0;
  color: #666;
  font-size: 0.85rem;
}

.cart-item .order-content {
  flex-direction: row;
  align-items: center;
}

.cart-item .remove-btn {
  width: 28px;
  height: 28px;
  background: rgba(0, 0, 0, 0.5);
  color: white;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  font-size: 1.2rem;
  line-height: 1;
  opacity: 0;
  transition: opacity 0.3s;
}

.cart-item:hover .remove-btn {
  opacity: 1;
}

.cart-actions-header {
  display: flex;
  align-items: center;
  gap: 15px;
}

.select-all {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  color: #666;
  font-size: 0.9rem;
}

.select-all input {
  cursor: pointer;
  width: 16px;
  height: 16px;
}

.item-checkbox {
  width: 18px;
  height: 18px;
  cursor: pointer;
  flex-shrink: 0;
}

.cart-item .order-content {
  flex-direction: row;
  align-items: center;
  gap: 12px;
}

.qty-control {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
}

.qty-control .qty-btn {
  width: 28px;
  height: 28px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.qty-control .qty-btn:hover:not(:disabled) {
  background: #2e7d32;
  color: white;
  border-color: #2e7d32;
}

.qty-control .qty-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.qty-control .qty-value {
  min-width: 30px;
  text-align: center;
  font-weight: 500;
  font-size: 0.95rem;
}

.cart-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 20px;
  margin-top: 20px;
  border-top: 2px solid #eee;
}

.total-info {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 0.95rem;
  color: #666;
}

.total-info .total-price {
  font-size: 1.4rem;
  font-weight: bold;
  color: #e65100;
}

.total-info .selected-count {
  color: #999;
  font-size: 0.85rem;
}

.cart-footer .btn {
  padding: 12px 35px;
  font-size: 1rem;
  border-radius: 8px;
}

.cart-footer .btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.profile-actions {
  text-align: center;
  margin-top: 30px;
}

.btn {
  padding: 12px 40px;
  border: none;
  border-radius: 8px;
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

.login-prompt {
  background: white;
  border-radius: 16px;
  padding: 50px 30px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
}

.prompt-icon {
  font-size: 4rem;
  margin-bottom: 20px;
}

.login-prompt h3 {
  margin: 0 0 15px 0;
  color: #333;
  font-size: 1.3rem;
}

.login-prompt p {
  margin: 0 0 25px 0;
  color: #666;
  font-size: 0.95rem;
}

@media (max-width: 768px) {
  .action-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .card-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .user-info {
    flex-direction: column;
    text-align: center;
  }

  .user-stats-mini {
    flex-direction: row;
    gap: 10px;
  }
}

@media (max-width: 480px) {
  .card-grid {
    grid-template-columns: 1fr;
  }
}

/* 编辑资料弹窗样式 */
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
  animation: fadeIn 0.3s;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.modal-content {
  background: white;
  border-radius: 16px;
  width: 90%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  animation: slideUp 0.3s;
}

@keyframes slideUp {
  from {
    transform: translateY(50px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #eee;
}

.modal-header h3 {
  margin: 0;
  font-size: 1.2rem;
  color: #333;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.8rem;
  color: #999;
  cursor: pointer;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.3s;
}

.close-btn:hover {
  color: #333;
}

.modal-body {
  padding: 24px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  color: #333;
  font-weight: 500;
  font-size: 0.9rem;
}

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 0.95rem;
  transition: border-color 0.3s;
  font-family: inherit;
}

.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #4caf50;
}

.form-group textarea {
  resize: vertical;
  min-height: 80px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 24px;
  border-top: 1px solid #eee;
}

.btn-cancel {
  padding: 10px 20px;
  background: #f5f5f5;
  border: none;
  border-radius: 8px;
  color: #666;
  font-size: 0.95rem;
  cursor: pointer;
  transition: background 0.3s;
}

.btn-cancel:hover {
  background: #e0e0e0;
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
