<template>
  <div class="order-admin">
    <div class="container">
      <div class="page-header">
        <h2>订单管理</h2>
        <div class="header-actions">
          <div class="filter-group">
            <select v-model="filters.orderType" @change="handleFilter">
              <option value="">全部类型</option>
              <option value="food">美食订单</option>
              <option value="booking">民宿预订</option>
            </select>
            <select v-model="filters.status" @change="handleFilter">
              <option value="">全部状态</option>
              <option value="待支付">待支付</option>
              <option value="已支付">已支付</option>
              <option value="待确认">待确认</option>
              <option value="已完成">已完成</option>
              <option value="已取消">已取消</option>
            </select>
          </div>
          <div class="search-bar">
            <input v-model="searchKeyword" type="text" placeholder="搜索订单号、用户名..." @keyup.enter="handleSearch" />
          </div>
          <button class="btn btn-search" @click="handleSearch">搜索</button>
          <button class="btn btn-refresh" @click="loadOrders">刷新</button>
        </div>
      </div>

      <!-- 统计卡片 -->
      <div class="stats-cards">
        <div 
          class="stat-card clickable"
          :class="{ active: activeFilter === 'total' }"
          @click="handleStatCardClick('total')"
        >
          <div class="stat-icon">📦</div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.total }}</div>
            <div class="stat-label">总订单数</div>
          </div>
        </div>
        <div 
          class="stat-card clickable"
          :class="{ active: activeFilter === 'pending' }"
          @click="handleStatCardClick('pending')"
        >
          <div class="stat-icon">⏳</div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.pending }}</div>
            <div class="stat-label">待支付</div>
          </div>
        </div>
        <div 
          class="stat-card clickable"
          :class="{ active: activeFilter === 'paid' }"
          @click="handleStatCardClick('paid')"
        >
          <div class="stat-icon">✅</div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.paid }}</div>
            <div class="stat-label">已支付</div>
          </div>
        </div>
        <div 
          class="stat-card clickable"
          :class="{ active: activeFilter === 'totalAmount' }"
          @click="handleStatCardClick('totalAmount')"
        >
          <div class="stat-icon"></div>
          <div class="stat-info">
            <div class="stat-value">¥{{ stats.totalAmount.toFixed(2) }}</div>
            <div class="stat-label">总金额</div>
          </div>
        </div>
      </div>

      <div v-if="loading" class="loading-state">
        <div class="loading-spinner"></div>
        <p>加载中...</p>
      </div>

      <div v-else-if="error" class="error-state">
        <p>{{ error }}</p>
        <button class="btn btn-primary" @click="loadOrders">重新加载</button>
      </div>

      <div v-else class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>订单号</th>
              <th>类型</th>
              <th>业务名称</th>
              <th>用户信息</th>
              <th>金额</th>
              <th>状态</th>
              <th>支付方式</th>
              <th>创建时间</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="order in filteredOrders" :key="order.id">
              <td>{{ order.id }}</td>
              <td>
                <span class="type-badge" :class="order.orderType === 'food' ? 'type-food' : 'type-booking'">
                  {{ order.orderType === 'food' ? '美食' : '民宿' }}
                </span>
              </td>
              <td>
                <div class="business-cell">
                  <img :src="getBusinessImage(order)" :alt="order.businessName" class="business-thumb" />
                  <span>{{ order.businessName }}</span>
                </div>
              </td>
              <td>
                <div class="user-cell">
                  <span class="user-name">{{ order.userName || '-' }}</span>
                  <span class="user-phone" v-if="order.userPhone">{{ order.userPhone }}</span>
                </div>
              </td>
              <td class="amount-cell">¥{{ order.totalPrice ? order.totalPrice.toFixed(2) : '0.00' }}</td>
              <td>
                <span class="status-badge" :class="getStatusClass(order.status)">
                  {{ order.status }}
                </span>
              </td>
              <td>{{ getPaymentMethodName(order.paymentMethod) }}</td>
              <td>{{ formatDate(order.createTime) }}</td>
              <td>
                <button class="btn btn-small btn-view" @click="viewOrderDetail(order)">详情</button>
                <button 
                  v-if="order.status === '待支付'" 
                  class="btn btn-small btn-danger" 
                  @click="handleCancel(order)"
                >
                  取消
                </button>
                <button 
                  v-if="order.status === '已支付'" 
                  class="btn btn-small btn-success" 
                  @click="handleComplete(order)"
                >
                  完成
                </button>
                <button class="btn btn-small btn-danger" @click="handleDelete(order.id)">删除</button>
              </td>
            </tr>
            <tr v-if="filteredOrders.length === 0">
              <td colspan="9" class="empty-cell">{{ searchKeyword ? '没有找到匹配的订单' : '暂无订单数据' }}</td>
            </tr>
          </tbody>
        </table>

        <!-- 分页 -->
        <div class="pagination" v-if="total > pageSize">
          <button class="page-btn" :disabled="currentPage === 1" @click="changePage(currentPage - 1)">上一页</button>
          <span class="page-info">第 {{ currentPage }} / {{ totalPages }} 页，共 {{ total }} 条</span>
          <button class="page-btn" :disabled="currentPage === totalPages" @click="changePage(currentPage + 1)">下一页</button>
        </div>
      </div>
    </div>

    <!-- 订单详情弹窗 -->
    <div v-if="detailVisible" class="dialog-overlay" @click.self="closeDetail">
      <div class="dialog detail-dialog">
        <div class="dialog-header">
          <h3>订单详情</h3>
          <button class="dialog-close" @click="closeDetail">&times;</button>
        </div>
        <div class="dialog-body">
          <div class="detail-section">
            <h4>基本信息</h4>
            <div class="detail-grid">
              <div class="detail-item">
                <label>订单号：</label>
                <span>{{ currentOrder.id }}</span>
              </div>
              <div class="detail-item">
                <label>订单类型：</label>
                <span>{{ currentOrder.orderType === 'food' ? '美食订单' : '民宿预订' }}</span>
              </div>
              <div class="detail-item">
                <label>订单状态：</label>
                <span class="status-badge" :class="getStatusClass(currentOrder.status)">{{ currentOrder.status }}</span>
              </div>
              <div class="detail-item">
                <label>创建时间：</label>
                <span>{{ formatDate(currentOrder.createTime) }}</span>
              </div>
            </div>
          </div>

          <div class="detail-section">
            <h4>业务信息</h4>
            <div class="detail-grid">
              <div class="detail-item">
                <label>业务名称：</label>
                <span>{{ currentOrder.businessName }}</span>
              </div>
              <div class="detail-item">
                <label>订单金额：</label>
                <span class="amount-highlight">¥{{ currentOrder.totalPrice ? currentOrder.totalPrice.toFixed(2) : '0.00' }}</span>
              </div>
              <div class="detail-item" v-if="currentOrder.orderType === 'booking'">
                <label>入住日期：</label>
                <span>{{ currentOrder.checkInDate }}</span>
              </div>
              <div class="detail-item" v-if="currentOrder.orderType === 'booking'">
                <label>离店日期：</label>
                <span>{{ currentOrder.checkOutDate }}</span>
              </div>
              <div class="detail-item" v-if="currentOrder.orderType === 'booking'">
                <label>入住人数：</label>
                <span>{{ currentOrder.guests }}人</span>
              </div>
              <div class="detail-item" v-if="currentOrder.orderType === 'booking'">
                <label>入住晚数：</label>
                <span>{{ currentOrder.nights }}晚</span>
              </div>
            </div>
          </div>

          <div class="detail-section" v-if="currentOrder.paymentMethod">
            <h4>支付信息</h4>
            <div class="detail-grid">
              <div class="detail-item">
                <label>支付方式：</label>
                <span>{{ getPaymentMethodName(currentOrder.paymentMethod) }}</span>
              </div>
              <div class="detail-item" v-if="currentOrder.payTime">
                <label>支付时间：</label>
                <span>{{ formatDate(currentOrder.payTime) }}</span>
              </div>
            </div>
          </div>

          <div class="detail-section">
            <h4>订单人信息</h4>
            <div class="detail-grid">
              <div class="detail-item">
                <label>用户名：</label>
                <span>{{ currentOrder.userName || '-' }}</span>
              </div>
              <div class="detail-item">
                <label>手机号：</label>
                <span>{{ currentOrder.userPhone || '-' }}</span>
              </div>
              <div class="detail-item">
                <label>邮箱：</label>
                <span>{{ currentOrder.userEmail || '-' }}</span>
              </div>
              <div class="detail-item">
                <label>订单备注：</label>
                <span>{{ currentOrder.remark || '-' }}</span>
              </div>
            </div>
          </div>
        </div>
        <div class="dialog-footer">
          <button class="btn btn-secondary" @click="closeDetail">关闭</button>
        </div>
      </div>
    </div>

    <!-- 删除确认对话框 -->
    <div v-if="confirmVisible" class="dialog-overlay" @click.self="closeConfirm">
      <div class="dialog confirm-dialog">
        <div class="dialog-header">
          <h3>确认删除</h3>
        </div>
        <div class="dialog-body">
          <p>确定要删除这个订单吗？此操作不可恢复。</p>
        </div>
        <div class="dialog-footer">
          <button class="btn btn-secondary" @click="closeConfirm">取消</button>
          <button class="btn btn-danger" @click="confirmDelete">确认删除</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

const orders = ref([])
const loading = ref(false)
const error = ref('')
const searchKeyword = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const detailVisible = ref(false)
const confirmVisible = ref(false)
const deleteId = ref(null)
const currentOrder = ref({})
const activeFilter = ref('total')

const defaultFoodImage = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400'
const defaultHomestayImage = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&h=300&fit=crop'

const filters = ref({
  orderType: '',
  status: ''
})

const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

// 统计数据
const stats = computed(() => {
  return {
    total: orders.value.length,
    pending: orders.value.filter(o => o.status === '待支付').length,
    paid: orders.value.filter(o => o.status === '已支付' || o.status === '待确认').length,
    totalAmount: orders.value.reduce((sum, o) => sum + (parseFloat(o.totalPrice) || 0), 0)
  }
})

// 过滤后的订单列表
const filteredOrders = computed(() => {
  let result = [...orders.value]
  
  // 根据统计卡片筛选
  if (activeFilter.value === 'pending') {
    result = result.filter(o => o.status === '待支付')
  } else if (activeFilter.value === 'paid') {
    result = result.filter(o => o.status === '已支付' || o.status === '待确认')
  }
  // total 和 totalAmount 显示所有订单，不做筛选
  
  // 类型过滤
  if (filters.value.orderType) {
    result = result.filter(o => o.orderType === filters.value.orderType)
  }
  
  // 搜索过滤
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(o => 
      String(o.id).includes(keyword) ||
      (o.userName && o.userName.toLowerCase().includes(keyword)) ||
      (o.businessName && o.businessName.toLowerCase().includes(keyword))
    )
  }
  
  total.value = result.length
  return result.slice((currentPage.value - 1) * pageSize.value, currentPage.value * pageSize.value)
})

// 加载订单数据
const loadOrders = async () => {
  loading.value = true
  error.value = ''
  
  try {
    // 获取当前登录用户信息（用于回填历史订单）
    let currentUserName = '游客'
    let currentUserPhone = ''
    let currentUserEmail = ''
    
    // 首先尝试获取前台用户信息
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'))
      if (userInfo) {
        currentUserName = userInfo.nickname || userInfo.username || '游客'
        currentUserPhone = userInfo.phone || ''
        currentUserEmail = userInfo.email || ''
      }
    } catch {
      // 保持默认值
    }
    
    // 如果前台用户信息为空，尝试获取管理员用户信息
    if (currentUserName === '游客' && !currentUserPhone && !currentUserEmail) {
      try {
        const adminUserStr = localStorage.getItem('adminUser')
        if (adminUserStr) {
          // 管理员可能存储为字符串或JSON对象
          let adminUser
          try {
            adminUser = JSON.parse(adminUserStr)
          } catch {
            // 如果不是JSON，直接作为用户名使用
            adminUser = { username: adminUserStr }
          }
          currentUserName = adminUser.username || adminUserStr || '管理员'
        }
      } catch {
        // 保持默认值
      }
    }
    
    // 从 localStorage 读取美食订单
    const foodOrders = JSON.parse(localStorage.getItem('orders') || '[]')
    const foodOrdersWithType = foodOrders.map(o => ({
      ...o,
      orderType: 'food',
      businessId: o.items && o.items[0] ? o.items[0].id : null,
      businessName: o.items && o.items[0] ? o.items[0].name : '-',
      businessImage: o.items && o.items[0] ? (o.items[0].image || defaultFoodImage) : defaultFoodImage,
      totalPrice: o.totalPrice || 0,
      // 回填历史订单的用户信息
      userName: o.userName || currentUserName,
      userPhone: o.userPhone || currentUserPhone,
      userEmail: o.userEmail || currentUserEmail
    }))
    
    // 从 localStorage 读取民宿预订
    const bookings = JSON.parse(localStorage.getItem('bookings') || '[]')
    const bookingsWithType = bookings.map(b => ({
      ...b,
      orderType: 'booking',
      businessId: b.homestayId || null,
      businessName: b.homestayName || '-',
      businessImage: b.homestayImage || defaultHomestayImage,
      totalPrice: b.price || 0,
      // 回填历史订单的用户信息
      userName: b.userName || currentUserName,
      userPhone: b.userPhone || currentUserPhone,
      userEmail: b.userEmail || currentUserEmail
    }))
    
    // 合并并按时间排序
    orders.value = [...foodOrdersWithType, ...bookingsWithType].sort((a, b) => {
      const timeA = new Date(a.createTime || 0).getTime()
      const timeB = new Date(b.createTime || 0).getTime()
      return timeB - timeA
    })
    
    total.value = orders.value.length
  } catch (err) {
    error.value = '加载订单数据失败'
    console.error('Failed to load orders:', err)
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  currentPage.value = 1
}

// 过滤
const handleFilter = () => {
  currentPage.value = 1
}

// 统计卡片点击
const handleStatCardClick = (type) => {
  activeFilter.value = type
  currentPage.value = 1
  
  // 清除其他筛选条件
  filters.value.orderType = ''
  searchKeyword.value = ''
  
  // 根据类型设置状态筛选
  if (type === 'total') {
    filters.value.status = ''
  } else if (type === 'pending') {
    filters.value.status = '待支付'
  } else if (type === 'paid') {
    filters.value.status = '已支付'
  } else if (type === 'totalAmount') {
    // 点击总金额时显示全部订单，不做状态筛选
    filters.value.status = ''
  }
}

// 切换页码
const changePage = (page) => {
  if (page < 1 || page > totalPages.value) return
  currentPage.value = page
}

// 查看订单详情
const viewOrderDetail = (order) => {
  currentOrder.value = { ...order }
  detailVisible.value = true
}

// 关闭详情
const closeDetail = () => {
  detailVisible.value = false
  currentOrder.value = {}
}

// 取消订单
const handleCancel = (order) => {
  if (confirm('确定要取消这个订单吗？')) {
    order.status = '已取消'
    
    if (order.orderType === 'food') {
      const storedOrders = JSON.parse(localStorage.getItem('orders') || '[]')
      const index = storedOrders.findIndex(o => o.id === order.id)
      if (index > -1) {
        storedOrders[index].status = '已取消'
        localStorage.setItem('orders', JSON.stringify(storedOrders))
      }
    } else {
      const storedBookings = JSON.parse(localStorage.getItem('bookings') || '[]')
      const index = storedBookings.findIndex(b => b.id === order.id)
      if (index > -1) {
        storedBookings[index].status = '已取消'
        localStorage.setItem('bookings', JSON.stringify(storedBookings))
      }
    }
    
    alert('订单已取消')
    loadOrders()
  }
}

// 完成订单
const handleComplete = (order) => {
  if (confirm('确定要标记此订单为已完成吗？')) {
    order.status = '已完成'
    
    if (order.orderType === 'booking') {
      const storedBookings = JSON.parse(localStorage.getItem('bookings') || '[]')
      const index = storedBookings.findIndex(b => b.id === order.id)
      if (index > -1) {
        storedBookings[index].status = '已完成'
        localStorage.setItem('bookings', JSON.stringify(storedBookings))
      }
    }
    
    alert('订单已完成')
    loadOrders()
  }
}

// 删除订单
const handleDelete = (id) => {
  deleteId.value = id
  confirmVisible.value = true
}

// 关闭确认
const closeConfirm = () => {
  confirmVisible.value = false
  deleteId.value = null
}

// 确认删除
const confirmDelete = async () => {
  if (!deleteId.value) return
  
  const order = orders.value.find(o => o.id === deleteId.value)
  if (order) {
    if (order.orderType === 'food') {
      const storedOrders = JSON.parse(localStorage.getItem('orders') || '[]')
      const newOrders = storedOrders.filter(o => o.id !== deleteId.value)
      localStorage.setItem('orders', JSON.stringify(newOrders))
    } else {
      const storedBookings = JSON.parse(localStorage.getItem('bookings') || '[]')
      const newBookings = storedBookings.filter(b => b.id !== deleteId.value)
      localStorage.setItem('bookings', JSON.stringify(newBookings))
    }
    
    alert('删除成功')
    closeConfirm()
    loadOrders()
  }
}

// 获取业务图片
const getBusinessImage = (order) => {
  if (order.businessImage) {
    return order.businessImage
  }
  // 根据订单类型返回不同的默认图片
  return order.orderType === 'food' ? defaultFoodImage : defaultHomestayImage
}

// 获取状态样式类
const getStatusClass = (status) => {
  const classMap = {
    '待支付': 'status-pending',
    '已支付': 'status-paid',
    '待确认': 'status-confirming',
    '已完成': 'status-completed',
    '已取消': 'status-cancelled'
  }
  return classMap[status] || ''
}

// 获取支付方式名称
const getPaymentMethodName = (method) => {
  if (!method) return '-'
  const nameMap = {
    'wechat': '微信支付',
    'alipay': '支付宝',
    'cash': '现金支付'
  }
  return nameMap[method] || method
}

// 格式化日期
const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  if (typeof dateStr === 'string') {
    return dateStr.replace('T', ' ').substring(0, 19)
  }
  return new Date(dateStr).toLocaleString('zh-CN')
}

onMounted(() => {
  loadOrders()
})
</script>

<style scoped>
.order-admin {
  padding: 30px 0;
}

.container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  gap: 15px;
}

.page-header h2 {
  font-size: 1.5rem;
  color: #333;
  white-space: nowrap;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
  justify-content: flex-end;
}

.filter-group {
  display: flex;
  gap: 10px;
}

.filter-group select {
  padding: 10px 16px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 0.9rem;
  cursor: pointer;
}

.search-bar {
  position: relative;
}

.search-bar input {
  padding: 10px 16px 10px 40px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 0.9rem;
  width: 240px;
  transition: all 0.3s;
}

.search-bar input:focus {
  outline: none;
  border-color: #2e7d32;
  box-shadow: 0 0 0 2px rgba(46, 125, 50, 0.1);
}

.search-bar::before {
  content: '🔍';
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 1rem;
  pointer-events: none;
}

/* 统计卡片 */
.stats-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 25px;
}

.stat-card {
  background: white;
  border-radius: 8px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 15px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.stat-card.clickable {
  cursor: pointer;
  transition: all 0.3s;
  user-select: none;
}

.stat-card.clickable:hover {
  transform: translateY(-4px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
}

.stat-card.active {
  border: 2px solid #2e7d32;
  background: #f1f8e9;
  box-shadow: 0 4px 12px rgba(46, 125, 50, 0.2);
}

.stat-icon {
  font-size: 2.5rem;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 1.8rem;
  font-weight: bold;
  color: #333;
}

.stat-label {
  font-size: 0.9rem;
  color: #666;
  margin-top: 5px;
}

.loading-state,
.error-state {
  text-align: center;
  padding: 60px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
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
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.table-container {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow-x: auto;
  padding-bottom: 20px;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.data-table th,
.data-table td {
  padding: 12px 15px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.data-table th {
  background: #f8f9fa;
  font-weight: 600;
  color: #333;
}

.data-table tbody tr:hover {
  background: #f8f9fa;
}

.empty-cell {
  text-align: center;
  color: #999;
  padding: 40px !important;
}

.type-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 0.85rem;
}

.type-food {
  background: #fff3e0;
  color: #e65100;
}

.type-booking {
  background: #e3f2fd;
  color: #1565c0;
}

.business-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.business-thumb {
  width: 40px;
  height: 40px;
  object-fit: cover;
  border-radius: 4px;
}

.user-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.user-name {
  font-weight: 500;
  color: #333;
}

.user-phone {
  font-size: 0.85rem;
  color: #666;
}

.amount-cell {
  font-weight: bold;
  color: #e65100;
}

.status-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 0.85rem;
}

.status-pending {
  background: #fff3e0;
  color: #e65100;
}

.status-paid {
  background: #e8f5e9;
  color: #2e7d32;
}

.status-confirming {
  background: #e3f2fd;
  color: #1565c0;
}

.status-completed {
  background: #f3e5f5;
  color: #7b1fa2;
}

.status-cancelled {
  background: #f5f5f5;
  color: #999;
}

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 20px;
}

.page-btn {
  padding: 8px 16px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
}

.page-btn:hover:not(:disabled) {
  border-color: #2e7d32;
  color: #2e7d32;
}

.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-info {
  color: #666;
  font-size: 0.9rem;
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.9rem;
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

.btn-danger {
  background: #d32f2f;
  color: white;
}

.btn-danger:hover {
  background: #b71c1c;
}

.btn-success {
  background: #4caf50;
  color: white;
}

.btn-success:hover {
  background: #388e3c;
}

.btn-search {
  background: #1976d2;
  color: white;
}

.btn-search:hover {
  background: #1565c0;
}

.btn-refresh {
  background: #ff9800;
  color: white;
}

.btn-refresh:hover {
  background: #f57c00;
}

.btn-small {
  padding: 6px 12px;
  font-size: 0.85rem;
  margin-right: 8px;
}

.btn-view {
  background: #1976d2;
  color: white;
}

.btn-view:hover {
  background: #1565c0;
}

/* 弹窗样式 */
.dialog-overlay {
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
}

.dialog {
  background: white;
  border-radius: 8px;
  width: 90%;
  max-width: 700px;
  max-height: 90vh;
  overflow-y: auto;
}

.detail-dialog {
  max-width: 800px;
}

.dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #eee;
}

.dialog-header h3 {
  font-size: 1.2rem;
  color: #333;
}

.dialog-close {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #999;
}

.dialog-close:hover {
  color: #333;
}

.dialog-body {
  padding: 20px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 20px;
  border-top: 1px solid #eee;
}

.detail-section {
  margin-bottom: 20px;
}

.detail-section h4 {
  margin: 0 0 12px 0;
  color: #333;
  font-size: 1rem;
  border-bottom: 2px solid #2e7d32;
  padding-bottom: 8px;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.detail-item label {
  color: #666;
  font-size: 0.9rem;
  white-space: nowrap;
}

.detail-item span {
  color: #333;
  font-size: 0.9rem;
}

.amount-highlight {
  color: #e65100;
  font-weight: bold;
  font-size: 1.1rem !important;
}

.confirm-dialog {
  max-width: 400px;
}

.confirm-dialog .dialog-body {
  text-align: center;
  padding: 30px 20px;
}

.confirm-dialog .dialog-body p {
  color: #666;
  font-size: 1rem;
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }

  .header-actions {
    flex-wrap: wrap;
    width: 100%;
  }

  .stats-cards {
    grid-template-columns: repeat(2, 1fr);
  }

  .search-bar input {
    width: 100%;
  }

  .detail-grid {
    grid-template-columns: 1fr;
  }

  .data-table {
    font-size: 0.85rem;
  }

  .data-table th,
  .data-table td {
    padding: 8px 10px;
  }
}
</style>
