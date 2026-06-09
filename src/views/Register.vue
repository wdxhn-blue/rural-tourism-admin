<template>
  <div class="register-page">
    <div class="register-container">
      <div class="register-header">
        <h1>乡村休闲旅游导览</h1>
        <p>创建新账号</p>
      </div>

      <form class="register-form" @submit.prevent="handleRegister">
        <div class="form-group">
          <label for="username">用户名</label>
          <input
            id="username"
            v-model="username"
            type="text"
            placeholder="请输入用户名（3-20个字符）"
            autocomplete="username"
          />
        </div>

        <div class="form-group">
          <label for="nickname">昵称</label>
          <input
            id="nickname"
            v-model="nickname"
            type="text"
            placeholder="请输入昵称"
          />
        </div>

        <div class="form-group">
          <label for="phone">手机号码 <span style="color: red;">*</span></label>
          <input
            id="phone"
            v-model="phone"
            type="tel"
            placeholder="请输入11位手机号码"
            maxlength="11"
            autocomplete="tel"
          />
        </div>

        <div class="form-group">
          <label for="password">密码</label>
          <input
            id="password"
            v-model="password"
            type="password"
            placeholder="请输入密码（至少6个字符）"
            autocomplete="new-password"
          />
        </div>

        <div class="form-group">
          <label for="confirmPassword">确认密码</label>
          <input
            id="confirmPassword"
            v-model="confirmPassword"
            type="password"
            placeholder="请再次输入密码"
            autocomplete="new-password"
          />
        </div>

        <div v-if="errorMessage" class="error-message">
          {{ errorMessage }}
        </div>

        <div v-if="successMessage" class="success-message">
          {{ successMessage }}
        </div>

        <button type="submit" class="btn-register" :disabled="loading">
          <span v-if="loading" class="loading-spinner-small"></span>
          <span v-else>注册</span>
        </button>
      </form>

      <div class="register-footer">
        <p>已有账号？<a href="/login">立即登录</a></p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const username = ref('')
const nickname = ref('')
const phone = ref('')
const password = ref('')
const confirmPassword = ref('')
const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const handleRegister = async () => {
  errorMessage.value = ''
  successMessage.value = ''

  if (!username.value.trim()) {
    errorMessage.value = '请输入用户名'
    return
  }

  if (username.value.length < 3 || username.value.length > 20) {
    errorMessage.value = '用户名长度必须在3-20个字符之间'
    return
  }

  if (!phone.value.trim()) {
    errorMessage.value = '请输入手机号码'
    return
  }

  const phoneRegex = /^1[3-9]\d{9}$/
  if (!phoneRegex.test(phone.value)) {
    errorMessage.value = '请输入正确的11位手机号码'
    return
  }

  if (!password.value.trim()) {
    errorMessage.value = '请输入密码'
    return
  }

  if (password.value.length < 6) {
    errorMessage.value = '密码长度至少为6个字符'
    return
  }

  if (password.value !== confirmPassword.value) {
    errorMessage.value = '两次输入的密码不一致'
    return
  }

  loading.value = true

  setTimeout(() => {
    const storedUsers = JSON.parse(localStorage.getItem('users') || '[]')
    const exists = storedUsers.find(u => u.username === username.value)

    if (exists) {
      errorMessage.value = '该用户名已被注册'
    } else {
      const newUser = {
        username: username.value,
        nickname: nickname.value || username.value,
        phone: phone.value,
        password: password.value,
        createdAt: new Date().toLocaleDateString('zh-CN')
      }
      storedUsers.push(newUser)
      localStorage.setItem('users', JSON.stringify(storedUsers))

      localStorage.setItem('userToken', 'logged_in')
      localStorage.setItem('userInfo', JSON.stringify({
        username: newUser.username,
        nickname: newUser.nickname,
        phone: newUser.phone,
        avatar: newUser.username.charAt(0).toUpperCase()
      }))

      successMessage.value = '注册成功！正在跳转到个人中心...'

      setTimeout(() => {
        router.push('/profile')
      }, 1500)
    }
    loading.value = false
  }, 500)
}
</script>

<style scoped>
.register-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 50%, #a5d6a7 100%);
}

.register-container {
  width: 100%;
  max-width: 450px;
  padding: 40px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
}

.register-header {
  text-align: center;
  margin-bottom: 40px;
}

.register-header h1 {
  font-size: 1.8rem;
  color: #2e7d32;
  margin-bottom: 10px;
  font-weight: 600;
}

.register-header p {
  color: #666;
  font-size: 0.95rem;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  color: #333;
  font-weight: 500;
  font-size: 0.95rem;
}

.form-group input {
  width: 100%;
  padding: 14px 16px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.3s;
  box-sizing: border-box;
}

.form-group input:focus {
  outline: none;
  border-color: #4caf50;
  box-shadow: 0 0 0 3px rgba(76, 175, 80, 0.1);
}

.form-group input::placeholder {
  color: #bdbdbd;
}

.error-message {
  background: #ffebee;
  color: #c62828;
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 15px;
  font-size: 0.9rem;
  text-align: center;
}

.success-message {
  background: #e8f5e9;
  color: #2e7d32;
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 15px;
  font-size: 0.9rem;
  text-align: center;
}

.btn-register {
  width: 100%;
  padding: 14px;
  background: linear-gradient(135deg, #2e7d32 0%, #4caf50 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1.1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-register:hover:not(:disabled) {
  background: linear-gradient(135deg, #1b5e20 0%, #2e7d32 100%);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(46, 125, 50, 0.3);
}

.btn-register:active:not(:disabled) {
  transform: translateY(0);
}

.btn-register:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.loading-spinner-small {
  width: 20px;
  height: 20px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.register-footer {
  margin-top: 30px;
  text-align: center;
}

.register-footer p {
  color: #999;
  font-size: 0.9rem;
}

.register-footer a {
  color: #2e7d32;
  text-decoration: none;
  font-weight: 500;
}

.register-footer a:hover {
  text-decoration: underline;
}

@media (max-width: 480px) {
  .register-container {
    margin: 20px;
    padding: 30px 20px;
  }

  .register-header h1 {
    font-size: 1.5rem;
  }
}
</style>
