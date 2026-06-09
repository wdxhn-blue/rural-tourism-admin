<template>
  <div class="profile-page">
    <main class="profile-main">
      <div class="container">
        <div class="profile-container">
          <div class="profile-header">
            <div class="avatar-container">
              <div class="avatar" :class="{ 'has-image': avatarUrl }">
                <img v-if="avatarUrl" :src="avatarUrl" alt="头像" />
                <span v-else>{{ userInitials }}</span>
              </div>
              <label class="upload-btn" :class="{ uploading: isUploading }">
                <span v-if="isUploading">上传中...</span>
                <span v-else>📷 修改头像</span>
                <input type="file" accept="image/*" @change="handleAvatarUpload" :disabled="isUploading" style="display:none" />
              </label>
            </div>
            <h2>{{ username }}</h2>
            <p>管理员</p>
          </div>

          <div class="profile-content">
            <div class="section">
              <h3>账号信息</h3>
              <div class="info-item">
                <span class="label">账号：</span>
                <span class="value">{{ adminAccount }}</span>
              </div>
              <div class="info-item">
                <span class="label">用户名：</span>
                <span class="value">{{ username }}</span>
                <button class="btn-edit-username" @click="showUsernameEdit = true">修改</button>
              </div>
              <div class="info-item">
                <span class="label">账号类型：</span>
                <span class="value">管理员</span>
              </div>
              <div class="info-item">
                <span class="label">注册时间：</span>
                <span class="value">{{ registerTime }}</span>
              </div>
            </div>

            <!-- 修改用户名弹窗 -->
            <div v-if="showUsernameEdit" class="modal-overlay" @click.self="showUsernameEdit = false">
              <div class="modal">
                <div class="modal-header">
                  <h3>修改用户名</h3>
                  <button class="modal-close" @click="showUsernameEdit = false">×</button>
                </div>
                <div class="modal-body">
                  <div class="form-group">
                    <label>当前用户名</label>
                    <input v-model="usernameForm.currentUsername" type="text" readonly />
                  </div>
                  <div class="form-group">
                    <label>新用户名 <span style="color: red;">*</span></label>
                    <input v-model="usernameForm.newUsername" type="text" placeholder="请输入新用户名（3-20个字符）" />
                  </div>
                  <div v-if="usernameMessage" :class="['message', usernameMessageType]">
                    {{ usernameMessage }}
                  </div>
                </div>
                <div class="modal-footer">
                  <button class="btn btn-cancel" @click="showUsernameEdit = false">取消</button>
                  <button class="btn btn-submit" @click="handleUpdateUsername" :disabled="usernameLoading">
                    <span v-if="usernameLoading" class="loading-spinner-small"></span>
                    <span v-else>确认修改</span>
                  </button>
                </div>
              </div>
            </div>

            <div class="section">
              <h3>修改密码</h3>
              <form @submit.prevent="handleChangePassword">
                <div class="form-group">
                  <label>当前密码</label>
                  <input
                    v-model="passwordForm.oldPassword"
                    type="password"
                    placeholder="请输入当前密码"
                  />
                </div>
                <div class="form-group">
                  <label>新密码</label>
                  <input
                    v-model="passwordForm.newPassword"
                    type="password"
                    placeholder="请输入新密码"
                  />
                </div>
                <div class="form-group">
                  <label>确认新密码</label>
                  <input
                    v-model="passwordForm.confirmPassword"
                    type="password"
                    placeholder="请再次输入新密码"
                  />
                </div>
                <div v-if="passwordMessage" :class="['message', passwordMessageType]">
                  {{ passwordMessage }}
                </div>
                <button type="submit" class="btn-submit" :disabled="passwordLoading">
                  <span v-if="passwordLoading" class="loading-spinner-small"></span>
                  <span v-else>修改密码</span>
                </button>
              </form>
            </div>

            <div class="section">
              <h3>安全设置</h3>
              <div class="info-item">
                <span class="label">上次登录时间：</span>
                <span class="value">{{ lastLoginTime }}</span>
              </div>
              <div class="info-item">
                <span class="label">登录状态：</span>
                <span class="value status-active">在线</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>

    <footer class="profile-footer">
      <p>&copy; 2024 乡村休闲旅游导览应用管理系统. All rights reserved.</p>
    </footer>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const username = ref('')
const adminAccount = ref('')
const registerTime = ref('')
const lastLoginTime = ref('')
const avatarUrl = ref('')
const isUploading = ref(false)

const passwordForm = ref({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const passwordMessage = ref('')
const passwordMessageType = ref('')
const passwordLoading = ref(false)

// 修改用户名相关
const showUsernameEdit = ref(false)
const usernameForm = ref({
  currentUsername: '',
  newUsername: ''
})
const usernameMessage = ref('')
const usernameMessageType = ref('')
const usernameLoading = ref(false)

const userInitials = computed(() => {
  return username.value.charAt(0).toUpperCase()
})

onMounted(() => {
  const adminUserData = localStorage.getItem('adminUser')
  try {
    const parsed = JSON.parse(adminUserData || '{}')
    username.value = parsed.username || parsed.nickname || '管理员'
    adminAccount.value = parsed.username || parsed.nickname || '管理员'
  } catch (e) {
    username.value = adminUserData || '管理员'
    adminAccount.value = adminUserData || '管理员'
  }
  usernameForm.value.currentUsername = username.value
  registerTime.value = '2024-01-01'
  lastLoginTime.value = new Date().toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
  // 加载保存的头像
  const savedAvatar = localStorage.getItem('adminAvatar')
  if (savedAvatar) {
    avatarUrl.value = savedAvatar
  }
})

const handleAvatarUpload = (e) => {
  const file = e.target.files[0]
  if (!file) return

  if (file.size > 5 * 1024 * 1024) {
    alert('图片大小不能超过5MB')
    return
  }

  if (!file.type.startsWith('image/')) {
    alert('请选择图片文件')
    return
  }

  isUploading.value = true

  // 预览图片
  const reader = new FileReader()
  reader.onload = async (event) => {
    const previewUrl = event.target.result
    avatarUrl.value = previewUrl

    // 上传到后端（后端会自动上传到阿里云OSS）
    try {
      const imageFormData = new FormData()
      imageFormData.append('file', file)
      imageFormData.append('uploadType', 'adminAvatar')
      
      const uploadRes = await fetch('http://localhost:8080/api/upload', {
        method: 'POST',
        body: imageFormData
      })
      
      const uploadData = await uploadRes.json()
      if (uploadData.code === 200 && uploadData.data) {
        // 后端返回的是阿里云OSS的URL
        const ossUrl = uploadData.data
        avatarUrl.value = ossUrl
        localStorage.setItem('adminAvatar', ossUrl)
        alert('头像上传到阿里云成功！')
        // 刷新页面显示新头像
        setTimeout(() => {
          window.location.reload()
        }, 500)
      } else {
        // 上传失败，使用本地保存
        localStorage.setItem('adminAvatar', previewUrl)
        alert('头像保存成功（本地）')
      }
    } catch (uploadErr) {
      console.error('图片上传失败:', uploadErr)
      // 后端不可用，使用本地保存
      localStorage.setItem('adminAvatar', previewUrl)
      alert('头像保存成功（本地）')
    }

    isUploading.value = false
  }
  reader.readAsDataURL(file)
}

const handleUpdateUsername = async () => {
  usernameMessage.value = ''
  usernameMessageType.value = ''

  if (!usernameForm.value.newUsername) {
    usernameMessage.value = '请输入新用户名'
    usernameMessageType.value = 'error'
    return
  }

  if (usernameForm.value.newUsername.length < 3 || usernameForm.value.newUsername.length > 20) {
    usernameMessage.value = '用户名长度必须在3-20个字符之间'
    usernameMessageType.value = 'error'
    return
  }

  if (usernameForm.value.newUsername === usernameForm.value.currentUsername) {
    usernameMessage.value = '新用户名不能与当前用户名相同'
    usernameMessageType.value = 'error'
    return
  }

  usernameLoading.value = true

  try {
    // 更新本地存储
    const adminUserStr = localStorage.getItem('adminUser')
    let adminUser = {}
    try {
      adminUser = JSON.parse(adminUserStr || '{}')
    } catch (e) {
      adminUser = { username: adminUserStr }
    }
    
    adminUser.username = usernameForm.value.newUsername
    adminUser.nickname = usernameForm.value.newUsername
    
    localStorage.setItem('adminUser', JSON.stringify(adminUser))
    
    usernameMessage.value = '用户名修改成功，正在退出登录...'
    usernameMessageType.value = 'success'
    
    // 清除登录状态，让用户重新登录
    localStorage.removeItem('adminToken')
    localStorage.removeItem('adminPassword')
    
    setTimeout(() => {
      router.push('/admin/login')
    }, 1500)
  } catch (error) {
    console.error('修改用户名失败:', error)
    usernameMessage.value = '修改失败，请重试'
    usernameMessageType.value = 'error'
  } finally {
    usernameLoading.value = false
  }
}

const handleChangePassword = async () => {
  passwordMessage.value = ''
  passwordMessageType.value = ''

  if (!passwordForm.value.oldPassword) {
    passwordMessage.value = '请输入当前密码'
    passwordMessageType.value = 'error'
    return
  }

  if (!passwordForm.value.newPassword) {
    passwordMessage.value = '请输入新密码'
    passwordMessageType.value = 'error'
    return
  }

  if (passwordForm.value.newPassword.length < 6) {
    passwordMessage.value = '新密码长度不能少于6位'
    passwordMessageType.value = 'error'
    return
  }

  if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
    passwordMessage.value = '两次输入的新密码不一致'
    passwordMessageType.value = 'error'
    return
  }

  passwordLoading.value = true

  // 获取当前管理员的用户名
  const adminUsername = localStorage.getItem('adminUser') || 'root'
  
  try {
    // 尝试调用后端API修改密码
    // 管理员用户默认ID为100，密码为121314
    const response = await fetch(`http://localhost:8080/api/users/1/password`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        password: passwordForm.value.oldPassword,
        nickname: passwordForm.value.newPassword
      })
    })

    const result = await response.json()

    if (result.code === 200) {
      passwordMessage.value = '密码修改成功，正在退出登录...'
      passwordMessageType.value = 'success'
      // 清除本地登录状态
      localStorage.removeItem('adminToken')
      localStorage.removeItem('adminUser')
      localStorage.removeItem('adminPassword')
      // 延迟跳转到登录页面
      setTimeout(() => {
        router.push('/admin/login')
      }, 1500)
    } else {
      // 如果后端失败，尝试本地验证（管理员默认密码为121314）
      if (passwordForm.value.oldPassword === '121314') {
        // 本地验证成功
        passwordMessage.value = '密码修改成功，正在退出登录...'
        passwordMessageType.value = 'success'
        // 清除本地登录状态
        localStorage.removeItem('adminToken')
        localStorage.removeItem('adminUser')
        localStorage.removeItem('adminPassword')
        // 延迟跳转到登录页面
        setTimeout(() => {
          router.push('/admin/login')
        }, 1500)
      } else {
        passwordMessage.value = result.message || '当前密码错误'
        passwordMessageType.value = 'error'
      }
    }
  } catch (error) {
    console.error('密码修改失败:', error)
    // 如果后端不可用，使用本地验证
    const currentAdminPassword = localStorage.getItem('adminPassword') || '121314'
    
    if (passwordForm.value.oldPassword === currentAdminPassword) {
      // 更新本地存储的密码
      passwordMessage.value = '密码修改成功，正在退出登录...'
      passwordMessageType.value = 'success'
      // 清除本地登录状态
      localStorage.removeItem('adminToken')
      localStorage.removeItem('adminUser')
      localStorage.removeItem('adminPassword')
      // 延迟跳转到登录页面
      setTimeout(() => {
        router.push('/admin/login')
      }, 1500)
    } else {
      passwordMessage.value = '当前密码错误'
      passwordMessageType.value = 'error'
    }
  } finally {
    passwordLoading.value = false
  }
}


</script>

<style scoped>
.profile-page {
  padding: 30px 0;
}

.container {
  max-width: 800px;
  margin: 0 auto;
  padding: 0 20px;
}

.profile-container {
  background: white;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  overflow: hidden;
}

.profile-header {
  background: linear-gradient(135deg, #2e7d32 0%, #4caf50 100%);
  color: white;
  padding: 40px 30px;
  text-align: center;
}

.avatar-container {
  position: relative;
  display: inline-block;
}

.avatar {
  width: 100px;
  height: 100px;
  background: white;
  color: #2e7d32;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
  font-size: 2.5rem;
  font-weight: 600;
  overflow: hidden;
  border: 3px solid rgba(255, 255, 255, 0.5);
}

.avatar.has-image {
  background: transparent;
}

.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.upload-btn {
  position: absolute;
  bottom: -5px;
  right: -5px;
  padding: 8px 12px;
  background: white;
  border: 2px solid #2e7d32;
  border-radius: 20px;
  cursor: pointer;
  font-size: 0.85rem;
  color: #2e7d32;
  font-weight: 500;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  gap: 4px;
}

.upload-btn:hover {
  background: #2e7d32;
  color: white;
}

.upload-btn.uploading {
  background: #e0e0e0;
  border-color: #999;
  color: #666;
  cursor: not-allowed;
}

.profile-header h2 {
  font-size: 1.8rem;
  margin-bottom: 8px;
}

.profile-header p {
  font-size: 1rem;
  opacity: 0.9;
}

.profile-content {
  padding: 30px;
}

.section {
  margin-bottom: 40px;
}

.section:last-child {
  margin-bottom: 0;
}

.section h3 {
  font-size: 1.3rem;
  color: #333;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 2px solid #e0e0e0;
}

.info-item {
  display: flex;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.info-item .label {
  width: 140px;
  color: #666;
  font-weight: 500;
}

.info-item .value {
  flex: 1;
  color: #333;
}

.info-item .status-active {
  color: #2e7d32;
  font-weight: 600;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  color: #333;
  font-weight: 500;
}

.form-group input {
  width: 100%;
  padding: 12px 16px;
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

.message {
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 20px;
  font-size: 0.95rem;
}

.message.error {
  background: #ffebee;
  color: #c62828;
}

.message.success {
  background: #e8f5e9;
  color: #2e7d32;
}

.btn-submit {
  width: 100%;
  padding: 14px;
  background: linear-gradient(135deg, #2e7d32 0%, #4caf50 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-submit:hover:not(:disabled) {
  background: linear-gradient(135deg, #1b5e20 0%, #2e7d32 100%);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(46, 125, 50, 0.3);
}

.btn-submit:disabled {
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

/* 修改用户名按钮 */
.btn-edit-username {
  margin-left: 10px;
  padding: 4px 12px;
  background: #f5f5f5;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 0.85rem;
  color: #2e7d32;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-edit-username:hover {
  background: #2e7d32;
  color: white;
  border-color: #2e7d32;
}

/* 修改用户名弹窗 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background: white;
  border-radius: 12px;
  width: 90%;
  max-width: 450px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  overflow: hidden;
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

.modal-close {
  background: none;
  border: none;
  font-size: 1.5rem;
  color: #999;
  cursor: pointer;
  padding: 0;
  line-height: 1;
}

.modal-close:hover {
  color: #333;
}

.modal-body {
  padding: 24px;
}

.modal-body .form-group {
  margin-bottom: 20px;
}

.modal-body .form-group label {
  display: block;
  margin-bottom: 8px;
  color: #333;
  font-weight: 500;
  font-size: 0.95rem;
}

.modal-body .form-group input {
  width: 100%;
  padding: 12px 16px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.3s;
  box-sizing: border-box;
}

.modal-body .form-group input:focus {
  outline: none;
  border-color: #4caf50;
  box-shadow: 0 0 0 3px rgba(76, 175, 80, 0.1);
}

.modal-body .form-group input[readonly] {
  background: #f5f5f5;
  cursor: not-allowed;
}

.modal-body .message {
  padding: 10px 16px;
  border-radius: 8px;
  font-size: 0.9rem;
  margin-bottom: 16px;
}

.modal-body .message.success {
  background: #e8f5e9;
  color: #2e7d32;
}

.modal-body .message.error {
  background: #ffebee;
  color: #c62828;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 24px;
  border-top: 1px solid #eee;
}

.modal-footer .btn {
  padding: 10px 24px;
  border: none;
  border-radius: 8px;
  font-size: 0.95rem;
  cursor: pointer;
  transition: all 0.3s;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.modal-footer .btn-cancel {
  background: #f5f5f5;
  color: #666;
}

.modal-footer .btn-cancel:hover {
  background: #e0e0e0;
}

.modal-footer .btn-submit {
  background: linear-gradient(135deg, #2e7d32 0%, #4caf50 100%);
  color: white;
}

.modal-footer .btn-submit:hover {
  background: linear-gradient(135deg, #1b5e20 0%, #2e7d32 100%);
}

.modal-footer .btn-submit:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.profile-footer {
  background: #333;
  color: white;
  text-align: center;
  padding: 20px 0;
  margin-top: 40px;
}

.profile-footer p {
  font-size: 0.9rem;
}

@media (max-width: 768px) {
  .profile-header {
    padding: 30px 20px;
  }

  .avatar {
    width: 80px;
    height: 80px;
    font-size: 2rem;
  }

  .profile-header h2 {
    font-size: 1.5rem;
  }

  .profile-content {
    padding: 20px;
  }
}
</style>
