<template>
  <div class="payment-page">
    <main class="main">
      <div class="container">
        <div class="payment-container">
          <div class="payment-header">
            <button class="btn btn-back" @click="goBack">← 返回</button>
            <h1>确认支付</h1>
          </div>

          <div class="payment-content">
            <div class="order-info">
              <h3>订单信息</h3>
              <div class="order-details">
                <div class="order-item" v-if="orderType === 'booking'">
                  <img :src="orderData?.homestayImage || 'https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?w=400'" :alt="orderData?.homestayName" />
                  <div class="item-info">
                    <h4>{{ orderData?.homestayName }}</h4>
                    <p>入住：{{ orderData?.checkInDate }}</p>
                    <p>离店：{{ orderData?.checkOutDate }}</p>
                    <p>人数：{{ orderData?.guests }}人</p>
                    <p>时长：{{ orderData?.nights }}晚</p>
                  </div>
                </div>
                <div class="order-item" v-else>
                  <div v-for="item in orderData?.items" :key="item.id" class="food-item">
                    <img :src="item.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400'" :alt="item.name" />
                    <div class="item-info">
                      <h4>{{ item.name }}</h4>
                      <p>数量：x{{ item.quantity }}</p>
                      <p class="price">¥{{ item.price }}</p>
                    </div>
                  </div>
                </div>
                
                <div class="price-summary">
                  <div class="price-row" v-if="orderType === 'booking'">
                    <span>单价</span>
                    <span>¥{{ (orderData?.price / orderData?.nights || 0) }}</span>
                  </div>
                  <div class="price-row" v-if="orderType === 'booking'">
                    <span>入住时长</span>
                    <span>{{ orderData?.nights }}晚</span>
                  </div>
                  <div class="price-row total">
                    <span>应付总额</span>
                    <span class="total-price">¥{{ (orderData?.totalPrice || orderData?.price || 0).toFixed(2) }}</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="payment-method">
              <h3>选择支付方式</h3>
              <div class="payment-options">
                <label class="payment-option" :class="{ selected: selectedMethod === 'alipay' }">
                  <input type="radio" name="payment" value="alipay" v-model="selectedMethod" />
                  <div class="option-content">
                    <span class="payment-icon">💰</span>
                    <span>支付宝</span>
                  </div>
                </label>
                <label class="payment-option" :class="{ selected: selectedMethod === 'wechat' }">
                  <input type="radio" name="payment" value="wechat" v-model="selectedMethod" />
                  <div class="option-content">
                    <span class="payment-icon">💚</span>
                    <span>微信支付</span>
                  </div>
                </label>
                <label class="payment-option" :class="{ selected: selectedMethod === 'card' }">
                  <input type="radio" name="payment" value="card" v-model="selectedMethod" />
                  <div class="option-content">
                    <span class="payment-icon">💳</span>
                    <span>银行卡</span>
                  </div>
                </label>
              </div>
            </div>

            <div class="payment-actions">
              <button class="btn btn-cancel" @click="cancelPayment">取消预订</button>
              <button 
                class="btn btn-pay" 
                @click="confirmPayment"
                :disabled="!selectedMethod"
              >
                立即支付 ¥{{ (orderData?.totalPrice || orderData?.price || 0).toFixed(2) }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

const orderType = ref('booking') // 'booking' 或 'order'
const orderData = ref(null)
const selectedMethod = ref('')

onMounted(() => {
  const orderId = route.query.id
  const type = route.query.type || 'booking'
  orderType.value = type
  
  if (orderId) {
    if (type === 'booking') {
      const bookings = JSON.parse(localStorage.getItem('bookings') || '[]')
      const found = bookings.find(b => b.id == orderId)
      if (found) {
        orderData.value = found
      } else {
        alert('未找到预订信息')
        router.push('/profile')
      }
    } else if (type === 'order') {
      const orders = JSON.parse(localStorage.getItem('orders') || '[]')
      const found = orders.find(o => o.id == orderId)
      if (found) {
        orderData.value = found
      } else {
        alert('未找到订单信息')
        router.push('/profile')
      }
    }
  } else {
    router.push('/profile')
  }
})

const goBack = () => {
  if (confirm('返回将取消当前订单，确定要返回吗？')) {
    cancelOrder()
    router.push('/profile')
  }
}

const cancelPayment = () => {
  if (confirm('确定要取消订单吗？')) {
    cancelOrder()
    router.push('/profile')
  }
}

const cancelOrder = () => {
  const orderId = orderData.value?.id
  if (!orderId) return
  
  if (orderType.value === 'booking') {
    const bookings = JSON.parse(localStorage.getItem('bookings') || '[]')
    const index = bookings.findIndex(b => b.id === orderId)
    if (index > -1) {
      bookings.splice(index, 1)
      localStorage.setItem('bookings', JSON.stringify(bookings))
    }
  } else {
    const orders = JSON.parse(localStorage.getItem('orders') || '[]')
    const index = orders.findIndex(o => o.id === orderId)
    if (index > -1) {
      orders.splice(index, 1)
      localStorage.setItem('orders', JSON.stringify(orders))
    }
  }
}

const confirmPayment = () => {
  if (!selectedMethod.value) {
    alert('请选择支付方式')
    return
  }
  
  const orderId = orderData.value?.id
  if (!orderId) {
    alert('订单信息错误')
    return
  }
  
  if (orderType.value === 'booking') {
    const bookings = JSON.parse(localStorage.getItem('bookings') || '[]')
    const index = bookings.findIndex(b => b.id === orderId)
    
    if (index > -1) {
      bookings[index].status = '已支付'
      bookings[index].paymentMethod = selectedMethod.value
      bookings[index].payTime = new Date().toLocaleString('zh-CN')
      localStorage.setItem('bookings', JSON.stringify(bookings))
      
      alert('支付成功！预订已完成。')
      router.push('/profile')
    } else {
      alert('未找到预订信息，请重试')
      router.push('/profile')
    }
  } else {
    const orders = JSON.parse(localStorage.getItem('orders') || '[]')
    const index = orders.findIndex(o => o.id === orderId)
    
    if (index > -1) {
      orders[index].status = '待确认'
      orders[index].paymentMethod = selectedMethod.value
      orders[index].payTime = new Date().toLocaleString('zh-CN')
      localStorage.setItem('orders', JSON.stringify(orders))
      
      alert('支付成功！请等待商家确认。')
      router.push('/profile')
    } else {
      alert('未找到订单信息，请重试')
      router.push('/profile')
    }
  }
}
</script>

<style scoped>
.payment-page {
  min-height: 100vh;
  background: #f5f5f5;
}

.container {
  max-width: 800px;
  margin: 0 auto;
  padding: 30px 20px;
}

.main {
  padding: 0;
}

.payment-container {
  background: white;
  border-radius: 12px;
  padding: 30px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.payment-header {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 2px solid #f0f0f0;
}

.payment-header h1 {
  margin: 0;
  color: #333;
  font-size: 1.8rem;
}

.btn-back {
  padding: 8px 16px;
  background: #f5f5f5;
  color: #333;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.95rem;
}

.btn-back:hover {
  background: #e0e0e0;
}

.payment-content {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.order-info {
  background: #fafafa;
  border-radius: 10px;
  padding: 20px;
}

.order-info h3 {
  margin: 0 0 20px;
  color: #333;
  font-size: 1.2rem;
}

.order-details {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.food-item {
  display: flex;
  gap: 15px;
  padding: 10px;
  background: white;
  border-radius: 8px;
  margin-bottom: 10px;
}

.food-item:last-child {
  margin-bottom: 0;
}

.food-item img {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 6px;
}

.food-item .item-info {
  flex: 1;
}

.food-item .item-info h4 {
  margin: 0 0 8px;
  color: #333;
  font-size: 1rem;
}

.food-item .item-info p {
  margin: 4px 0;
  color: #666;
  font-size: 0.85rem;
}

.food-item .item-info .price {
  color: #e65100;
  font-weight: bold;
}

.order-item {
  display: flex;
  gap: 20px;
  padding: 15px;
  background: white;
  border-radius: 8px;
}

.order-item img {
  width: 120px;
  height: 90px;
  object-fit: cover;
  border-radius: 6px;
}

.item-info {
  flex: 1;
}

.item-info h4 {
  margin: 0 0 10px;
  color: #333;
  font-size: 1.1rem;
}

.item-info p {
  margin: 5px 0;
  color: #666;
  font-size: 0.9rem;
}

.price-summary {
  background: white;
  border-radius: 8px;
  padding: 20px;
}

.price-row {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  color: #666;
  font-size: 0.95rem;
}

.price-row.total {
  border-top: 2px solid #f0f0f0;
  margin-top: 10px;
  padding-top: 15px;
  font-size: 1.1rem;
  font-weight: bold;
  color: #333;
}

.total-price {
  color: #e53935;
  font-size: 1.3rem;
}

.payment-method {
  background: #fafafa;
  border-radius: 10px;
  padding: 20px;
}

.payment-method h3 {
  margin: 0 0 20px;
  color: #333;
  font-size: 1.2rem;
}

.payment-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.payment-option {
  display: flex;
  align-items: center;
  padding: 15px;
  background: white;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.payment-option input {
  margin-right: 15px;
  cursor: pointer;
}

.payment-option.selected {
  border-color: #1565c0;
  background: #e3f2fd;
}

.option-content {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 1rem;
}

.payment-icon {
  font-size: 1.5rem;
}

.payment-actions {
  display: flex;
  gap: 15px;
  justify-content: space-between;
}

.btn-cancel {
  flex: 1;
  padding: 15px 30px;
  background: #f5f5f5;
  color: #666;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
}

.btn-cancel:hover {
  background: #e0e0e0;
}

.btn-pay {
  flex: 2;
  padding: 15px 30px;
  background: #1565c0;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1.1rem;
  font-weight: bold;
  cursor: pointer;
}

.btn-pay:hover:not(:disabled) {
  background: #0d47a1;
}

.btn-pay:disabled {
  background: #ccc;
  cursor: not-allowed;
}

@media (max-width: 768px) {
  .container {
    padding: 20px 15px;
  }
  
  .payment-container {
    padding: 20px;
  }
  
  .order-item {
    flex-direction: column;
  }
  
  .order-item img {
    width: 100%;
    height: 150px;
  }
  
  .payment-actions {
    flex-direction: column;
  }
}
</style>
