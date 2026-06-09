<template>
  <div class="login-page">
    <div class="login-container">
      <div class="login-header">
        <h1>乡村休闲旅游导览</h1>
        <p>欢迎登录</p>
      </div>

      <form class="login-form" @submit.prevent="handleLogin">
        <div class="form-group">
          <label for="username">用户名</label>
          <input
            id="username"
            v-model="username"
            type="text"
            placeholder="请输入用户名"
            autocomplete="username"
          />
        </div>

        <div class="form-group">
          <label for="password">密码</label>
          <input
            id="password"
            v-model="password"
            type="password"
            placeholder="请输入密码"
            autocomplete="current-password"
          />
        </div>

        <div v-if="errorMessage" class="error-message">
          {{ errorMessage }}
        </div>

        <button type="submit" class="btn-login" :disabled="loading">
          <span v-if="loading" class="loading-spinner-small"></span>
          <span v-else>登录</span>
        </button>
      </form>

      <div class="login-footer">
        <p>还没有账号？<a href="/register">立即注册</a></p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/api/index'

const router = useRouter()

const username = ref('')
const password = ref('')
const loading = ref(false)
const errorMessage = ref('')

const handleLogin = async () => {
  errorMessage.value = ''

  if (!username.value.trim()) {
    errorMessage.value = '请输入用户名'
    return
  }

  if (!password.value.trim()) {
    errorMessage.value = '请输入密码'
    return
  }

  loading.value = true

  try {
    // 调用后端登录接口
    const res = await api.post('/users/login', {
      username: username.value,
      password: password.value
    })

    if (res.code === 200 && res.data) {
      // 登录成功
      localStorage.setItem('userToken', 'logged_in')
      
      // 获取已保存的用户信息，保留之前的头像（如果后端没有返回头像）
      let existingAvatar = ''
      const existingInfo = localStorage.getItem('userInfo')
      if (existingInfo) {
        try {
          const parsed = JSON.parse(existingInfo)
          existingAvatar = parsed.avatar || ''
        } catch (e) {
          console.warn('解析现有用户信息失败')
        }
      }
      
      // 如果没有从 userInfo 获取到头像，尝试从 savedAvatar 获取
      if (!existingAvatar) {
        existingAvatar = localStorage.getItem('savedAvatar') || ''
      }
      
      localStorage.setItem('userInfo', JSON.stringify({
        id: res.data.id,
        username: res.data.username,
        nickname: res.data.nickname || res.data.username,
        phone: res.data.phone,
        email: res.data.email,
        avatar: res.data.avatar || existingAvatar
      }))
      router.push('/profile')
    } else {
      errorMessage.value = res.message || '用户名或密码错误，请重试'
    }
  } catch (err) {
    // 如果后端没有登录接口，使用本地验证
    console.warn('后端登录接口不可用，使用本地验证')
    const validUsers = [
      { username: 'user', password: '123456' },
      { username: '游客', password: '123456' },
      { username: 'traveler', password: '123456' },
      { username: 'zhangsan', password: '123456' },
      { username: 'lisi', password: '123456' },
      { username: 'wangwu', password: '123456' },
      { username: 'zhaoliu', password: '123456' },
      { username: 'zhouba', password: '123456' },
      { username: 'wujiu', password: '123456' },
      { username: 'zhengshi', password: '123456' },
      { username: 'xiaoming', password: '123456' }
    ]

    const user = validUsers.find(u => u.username === username.value && u.password === password.value)

    if (user) {
      localStorage.setItem('userToken', 'logged_in')
      
      // 获取已保存的用户信息，保留之前的头像
      let existingAvatar = ''
      const existingInfo = localStorage.getItem('userInfo')
      if (existingInfo) {
        try {
          const parsed = JSON.parse(existingInfo)
          existingAvatar = parsed.avatar || ''
        } catch (e) {
          console.warn('解析现有用户信息失败')
        }
      }
      
      // 如果没有从 userInfo 获取到头像，尝试从 savedAvatar 获取
      if (!existingAvatar) {
        existingAvatar = localStorage.getItem('savedAvatar') || ''
      }
      
      localStorage.setItem('userInfo', JSON.stringify({
        username: user.username,
        nickname: user.username,
        avatar: existingAvatar || user.username.charAt(0).toUpperCase()
      }))
      router.push('/profile')
    } else {
      errorMessage.value = '用户名或密码错误，请重试'
    }
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 50%, #90caf9 100%);
}

.login-container {
  width: 100%;
  max-width: 400px;
  padding: 40px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
}

.login-header {
  text-align: center;
  margin-bottom: 40px;
}

.login-header h1 {
  font-size: 1.8rem;
  color: #1565c0;
  margin-bottom: 10px;
  font-weight: 600;
}

.login-header p {
  color: #666;
  font-size: 0.95rem;
}

.form-group {
  margin-bottom: 24px;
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
  border-color: #42a5f5;
  box-shadow: 0 0 0 3px rgba(66, 165, 245, 0.1);
}

.form-group input::placeholder {
  color: #bdbdbd;
}

.error-message {
  background: #ffebee;
  color: #c62828;
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 20px;
  font-size: 0.9rem;
  text-align: center;
}

.btn-login {
  width: 100%;
  padding: 14px;
  background: linear-gradient(135deg, #1565c0 0%, #42a5f5 100%);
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

.btn-login:hover:not(:disabled) {
  background: linear-gradient(135deg, #0d47a1 0%, #1565c0 100%);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(21, 101, 192, 0.3);
}

.btn-login:active:not(:disabled) {
  transform: translateY(0);
}

.btn-login:disabled {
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

.login-footer {
  margin-top: 30px;
  text-align: center;
}

.login-footer p {
  color: #999;
  font-size: 0.9rem;
  margin-bottom: 8px;
}

.login-footer a {
  color: #1565c0;
  text-decoration: none;
  font-weight: 500;
}

.login-footer a:hover {
  text-decoration: underline;
}

.login-footer .hint {
  font-size: 0.8rem;
  color: #bbb;
  margin-top: 15px;
}

@media (max-width: 480px) {
  .login-container {
    margin: 20px;
    padding: 30px 20px;
  }

  .login-header h1 {
    font-size: 1.5rem;
  }
}
</style>
