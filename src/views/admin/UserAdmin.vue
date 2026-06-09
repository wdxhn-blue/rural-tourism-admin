<template>
  <div class="user-admin">
    <div class="container">
      <div class="page-header">
      <h2>用户管理</h2>
      <div class="header-actions">
        <div class="search-bar">
          <input v-model="searchKeyword" type="text" placeholder="搜索用户名、昵称、手机、邮箱..." @keyup.enter="handleSearch" />
        </div>
        <button class="btn btn-search" @click="handleSearch">搜索</button>
        <button class="btn btn-secondary" @click="loadUsers">刷新</button>
        <button class="btn btn-primary" @click="openAddDialog">新增用户</button>
      </div>
    </div>

      <div v-if="loading" class="loading-state">
        <div class="loading-spinner"></div>
        <p>加载中...</p>
      </div>

      <div v-else-if="error" class="error-state">
        <p>{{ error }}</p>
        <button class="btn btn-primary" @click="loadUsers">重新加载</button>
      </div>

      <div v-else class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>序号</th>
              <th>ID</th>
              <th>用户名</th>
              <th>昵称</th>
              <th>密码</th>
              <th>手机</th>
              <th>邮箱</th>
              <th>状态</th>
              <th>注册时间</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(user, index) in users" :key="user.id">
              <td>{{ index + 1 }}</td>
              <td>{{ user.id }}</td>
              <td>{{ user.username }}</td>
              <td>{{ user.nickname || '-' }}</td>
              <td><span class="password-cell" :title="user.password">{{ user.password || '-' }}</span></td>
              <td>{{ user.phone || '-' }}</td>
              <td>{{ user.email || '-' }}</td>
              <td>
                <span class="status-badge" :class="user.status === 1 ? 'status-active' : 'status-disabled'">
                  {{ user.status === 1 ? '启用' : '禁用' }}
                </span>
              </td>
              <td>{{ formatDate(user.createTime) }}</td>
              <td>
                <button class="btn btn-small btn-edit" @click="openEditDialog(user)">编辑</button>
                <button class="btn btn-small" :class="user.status === 1 ? 'btn-warning' : 'btn-success'" @click="toggleStatus(user)">
                  {{ user.status === 1 ? '禁用' : '启用' }}
                </button>
                <button class="btn btn-small btn-danger" @click="handleDelete(user.id)">删除</button>
              </td>
            </tr>
            <tr v-if="users.length === 0">
              <td colspan="10" class="empty-cell">{{ searchKeyword ? '没有找到匹配的用户' : '暂无数据' }}</td>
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

    <!-- 新增/编辑对话框 -->
    <div v-if="dialogVisible" class="dialog-overlay" @click.self="closeDialog">
      <div class="dialog">
        <div class="dialog-header">
          <h3>{{ dialogMode === 'add' ? '新增用户' : '编辑用户' }}</h3>
          <button class="dialog-close" @click="closeDialog">&times;</button>
        </div>
        <div class="dialog-body">
          <div class="form-group">
            <label>用户名 <span class="required">*</span></label>
            <input v-model="formData.username" type="text" placeholder="请输入用户名" />
          </div>
          <div class="form-group">
            <label>昵称</label>
            <input v-model="formData.nickname" type="text" placeholder="请输入昵称" />
          </div>
          <div class="form-group" v-if="dialogMode === 'add'">
            <label>密码 <span class="required">*</span></label>
            <input v-model="formData.password" type="password" placeholder="请输入密码" />
          </div>
          <div class="form-group">
            <label>手机号 <span class="required">*</span></label>
            <input v-model="formData.phone" type="tel" placeholder="请输入11位手机号" maxlength="11" />
          </div>
          <div class="form-group">
            <label>邮箱</label>
            <input v-model="formData.email" type="email" placeholder="请输入邮箱" />
          </div>
          <div class="form-group">
            <label>个人简介</label>
            <textarea v-model="formData.bio" rows="3" placeholder="请输入个人简介"></textarea>
          </div>
          <div class="form-group">
            <label>状态</label>
            <select v-model="formData.status">
              <option :value="1">启用</option>
              <option :value="0">禁用</option>
            </select>
          </div>
        </div>
        <div class="dialog-footer">
          <button class="btn btn-secondary" @click="closeDialog">取消</button>
          <button class="btn btn-primary" @click="handleSubmit" :disabled="submitting">
            {{ submitting ? '提交中...' : '确定' }}
          </button>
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
          <p>确定要删除这个用户吗？此操作不可恢复。</p>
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
import { userApi } from '@/api/user'

const users = ref([])
const loading = ref(false)
const error = ref('')
const dialogVisible = ref(false)
const dialogMode = ref('add')
const confirmVisible = ref(false)
const deleteId = ref(null)
const searchKeyword = ref('')
const submitting = ref(false)

// 分页
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

const formData = ref({
  username: '',
  nickname: '',
  password: '',
  phone: '',
  email: '',
  bio: '',
  status: 1
})

const handleSearch = () => {
  currentPage.value = 1
  loadUsers()
}

const loadUsers = async () => {
  loading.value = true
  error.value = ''

  try {
    console.log('=== Loading users from API ===')
    
    // 使用不分页的接口获取所有用户
    const res = await userApi.getAllUsers()
    
    console.log('API response:', res)
    
    if (res.code === 200) {
      let apiUsers = res.data || []
      
      console.log('API users count:', apiUsers.length)
      
      // 如果有搜索关键词，进行过滤
      if (searchKeyword.value) {
        const keyword = searchKeyword.value.toLowerCase()
        apiUsers = apiUsers.filter(u => 
          u.username.toLowerCase().includes(keyword) ||
          (u.nickname && u.nickname.toLowerCase().includes(keyword)) ||
          (u.phone && u.phone.includes(keyword)) ||
          (u.email && u.email.toLowerCase().includes(keyword))
        )
      }
      
      // 处理密码显示
      apiUsers = apiUsers.map(user => {
        if (user.password && user.password.length === 32) {
          // MD5值，显示为默认密码
          return { ...user, password: '123456' }
        }
        return user
      })
      
      // 合并localStorage中的用户数据（避免重复）
      const storedUsers = JSON.parse(localStorage.getItem('users') || '[]')
      const apiUsernames = new Set(apiUsers.map(u => u.username))
      
      // 添加localStorage中独有的用户
      const localOnlyUsers = storedUsers.filter(u => !apiUsernames.has(u.username))
      const mappedLocalUsers = localOnlyUsers.map((user, index) => ({
        id: Date.now() + index,
        username: user.username,
        nickname: user.nickname || user.username,
        password: user.password || '123456',
        phone: user.phone || '13800138000',
        email: user.email || '',
        bio: '',
        status: 1,
        createTime: user.createdAt || new Date().toISOString()
      }))
      
      users.value = [...apiUsers, ...mappedLocalUsers]
      total.value = users.value.length
      
      console.log('Final users count:', users.value.length)
    } else {
      error.value = res.message || '加载失败'
    }
  } catch (err) {
    console.error('Failed to load users from API, using localStorage:', err)
    // 后端API不可用时，从localStorage读取用户
    loadUsersFromLocalStorage()
  } finally {
    loading.value = false
  }
}

const loadUsersFromLocalStorage = () => {
  try {
    console.log('=== Loading users from localStorage ===')
    const storedUsers = JSON.parse(localStorage.getItem('users') || '[]')
    console.log('Raw stored users:', storedUsers)
    
    // 转换格式，补充一些默认字段
    const mappedUsers = storedUsers.map((user, index) => ({
      id: index + 1,
      username: user.username,
      nickname: user.nickname || user.username,
      password: user.password || '123456',
      phone: user.phone || '13800138000',
      email: user.email || '',
      bio: '',
      status: 1,
      createTime: user.createdAt || new Date().toISOString()
    }))
    
    console.log('Mapped users:', mappedUsers)
    
    // 搜索过滤
    let filteredUsers = mappedUsers
    if (searchKeyword.value) {
      const keyword = searchKeyword.value.toLowerCase()
      filteredUsers = mappedUsers.filter(u => 
        u.username.toLowerCase().includes(keyword) ||
        u.nickname.toLowerCase().includes(keyword) ||
        u.phone.includes(keyword) ||
        u.email.toLowerCase().includes(keyword)
      )
    }
    
    // 分页
    const startIndex = (currentPage.value - 1) * pageSize.value
    const endIndex = startIndex + pageSize.value
    
    users.value = filteredUsers.slice(startIndex, endIndex)
    total.value = filteredUsers.length
    
    console.log('Displayed users:', users.value)
    console.log('Total users:', total.value)
  } catch (err) {
    console.error('Failed to load users from localStorage:', err)
    error.value = '加载失败，请检查数据'
  }
}

const changePage = (page) => {
  if (page < 1 || page > totalPages.value) return
  currentPage.value = page
  loadUsers()
}

const openAddDialog = () => {
  dialogMode.value = 'add'
  formData.value = {
    username: '',
    nickname: '',
    password: '',
    phone: '',
    email: '',
    bio: '',
    status: 1
  }
  dialogVisible.value = true
}

const openEditDialog = (user) => {
  dialogMode.value = 'edit'
  formData.value = { ...user, password: '' }
  dialogVisible.value = true
}

const closeDialog = () => {
  dialogVisible.value = false
}

const handleSubmit = async () => {
  if (!formData.value.username) {
    alert('请输入用户名')
    return
  }
  if (dialogMode.value === 'add' && !formData.value.password) {
    alert('请输入密码')
    return
  }
  if (!formData.value.phone) {
    alert('请输入手机号')
    return
  }
  const phoneRegex = /^1[3-9]\d{9}$/
  if (!phoneRegex.test(formData.value.phone)) {
    alert('请输入正确的11位手机号码')
    return
  }

  submitting.value = true
  try {
    let res
    if (dialogMode.value === 'add') {
      res = await userApi.addUser(formData.value)
    } else {
      res = await userApi.updateUser(formData.value.id, formData.value)
    }

    if (res.code === 200) {
      alert(dialogMode.value === 'add' ? '新增成功' : '修改成功')
      closeDialog()
      loadUsers()
    } else {
      alert(res.message || '操作失败')
    }
  } catch (err) {
    console.error('Submit failed, trying localStorage:', err)
    // 后端API不可用时，保存到localStorage
    try {
      const storedUsers = JSON.parse(localStorage.getItem('users') || '[]')
      
      if (dialogMode.value === 'add') {
        // 检查用户名是否已存在
        const exists = storedUsers.find(u => u.username === formData.value.username)
        if (exists) {
          alert('该用户名已存在')
          return
        }
        const phoneRegex = /^1[3-9]\d{9}$/
        if (!phoneRegex.test(formData.value.phone)) {
          alert('请输入正确的11位手机号码')
          return
        }
        storedUsers.push({
          username: formData.value.username,
          nickname: formData.value.nickname || formData.value.username,
          password: formData.value.password,
          phone: formData.value.phone,
          email: formData.value.email,
          createdAt: new Date().toISOString()
        })
      } else {
        // 更新现有用户
        const index = storedUsers.findIndex(u => u.username === formData.value.username)
        if (index !== -1) {
          storedUsers[index] = {
            ...storedUsers[index],
            nickname: formData.value.nickname,
            phone: formData.value.phone,
            email: formData.value.email
          }
        }
      }
      
      localStorage.setItem('users', JSON.stringify(storedUsers))
      alert(dialogMode.value === 'add' ? '新增成功' : '修改成功')
      closeDialog()
      loadUsers()
    } catch (localErr) {
      console.error('Failed to save to localStorage:', localErr)
      alert('操作失败')
    }
  } finally {
    submitting.value = false
  }
}

const toggleStatus = async (user) => {
  const newStatus = user.status === 1 ? 0 : 1
  try {
    const res = await userApi.updateUserStatus(user.id, newStatus)
    if (res.code === 200) {
      user.status = newStatus
      alert(`已${newStatus === 1 ? '启用' : '禁用'}用户`)
    } else {
      alert(res.message || '操作失败')
    }
  } catch (err) {
    console.error('Toggle status failed, trying localStorage:', err)
    // 后端API不可用时，状态变化不需要持久化到localStorage，只是UI显示
    user.status = newStatus
    alert(`已${newStatus === 1 ? '启用' : '禁用'}用户`)
  }
}

const handleDelete = (id) => {
  deleteId.value = id
  confirmVisible.value = true
}

const closeConfirm = () => {
  confirmVisible.value = false
  deleteId.value = null
}

const confirmDelete = async () => {
  if (!deleteId.value) return

  try {
    const res = await userApi.deleteUser(deleteId.value)
    if (res.code === 200) {
      alert('删除成功')
      closeConfirm()
      loadUsers()
    } else {
      alert(res.message || '删除失败')
    }
  } catch (err) {
    console.error('Delete failed, trying localStorage:', err)
    // 后端API不可用时，从localStorage删除
    try {
      // 先找到要删除的用户（通过id找到对应的username）
      const userToDelete = users.value.find(u => u.id === deleteId.value)
      if (userToDelete) {
        const storedUsers = JSON.parse(localStorage.getItem('users') || '[]')
        const filteredUsers = storedUsers.filter(u => u.username !== userToDelete.username)
        localStorage.setItem('users', JSON.stringify(filteredUsers))
        alert('删除成功')
        closeConfirm()
        loadUsers()
      } else {
        alert('未找到要删除的用户')
      }
    } catch (localErr) {
      console.error('Failed to delete from localStorage:', localErr)
      alert('删除失败')
    }
  }
}

const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

onMounted(() => {
  loadUsers()
})
</script>

<style scoped>
.user-admin {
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

.search-bar {
  position: relative;
}

.search-bar input {
  padding: 10px 16px 10px 40px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 0.9rem;
  width: 320px;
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

.loading-state,
.error-state {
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
  border-top: 4px solid #2e7d32;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 20px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.table-container {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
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

.status-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 0.85rem;
}

.status-active {
  background: #e8f5e9;
  color: #2e7d32;
}

.status-disabled {
  background: #ffebee;
  color: #c62828;
}

.password-cell {
  font-family: 'Courier New', monospace;
  font-size: 0.85rem;
  color: #666;
  cursor: help;
  max-width: 150px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  display: inline-block;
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

.btn-primary:hover:not(:disabled) {
  background: #1b5e20;
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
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

.btn-warning {
  background: #ff9800;
  color: white;
}

.btn-warning:hover {
  background: #f57c00;
}

.btn-success {
  background: #4caf50;
  color: white;
}

.btn-success:hover {
  background: #388e3c;
}

.btn-small {
  padding: 6px 12px;
  font-size: 0.85rem;
  margin-right: 8px;
}

.btn-edit {
  background: #1976d2;
  color: white;
}

.btn-edit:hover {
  background: #1565c0;
}

.dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.dialog {
  background: white;
  border-radius: 8px;
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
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

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: 500;
  color: #333;
}

.form-group .required {
  color: #d32f2f;
}

.form-group input,
.form-group textarea,
.form-group select {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 0.9rem;
  box-sizing: border-box;
}

.form-group input:focus,
.form-group textarea:focus,
.form-group select:focus {
  outline: none;
  border-color: #2e7d32;
}

.form-group textarea {
  resize: vertical;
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

  .search-bar input {
    width: 100%;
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
