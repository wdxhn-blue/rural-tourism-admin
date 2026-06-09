<template>
  <div class="route-admin">
    <div class="container">
      <div class="page-header">
        <h2>路线管理</h2>
        <div class="header-actions">
          <div class="search-bar">
            <input v-model="searchKeyword" type="text" placeholder="搜索路线名称..." @keyup.enter="handleSearch" />
          </div>
          <button class="btn btn-primary" @click="openAddDialog">新增路线</button>
        </div>
      </div>

      <div v-if="loading" class="loading-state">
        <div class="loading-spinner"></div>
        <p>加载中...</p>
      </div>

      <div v-else-if="error" class="error-state">
        <p>{{ error }}</p>
        <button class="btn btn-primary" @click="loadRoutes">重新加载</button>
      </div>

      <div v-else class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>序号</th>
              <th>ID</th>
              <th>路线名称</th>
              <th>路线类型</th>
              <th>游玩时长</th>
              <th>评分</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(route, index) in filteredRoutes" :key="route.id">
              <td>{{ index + 1 }}</td>
              <td>{{ route.id }}</td>
              <td>{{ route.name }}</td>
              <td>
                <span class="type-badge" :class="route.routeType === '一日游' ? 'type-day' : 'type-half'">
                  {{ route.routeType || '-' }}
                </span>
              </td>
              <td>{{ route.duration || '-' }}</td>
              <td>{{ route.rating || '-' }}</td>
              <td>
                <span class="status-badge" :class="route.status === 1 ? 'status-active' : 'status-disabled'">
                  {{ route.status === 1 ? '启用' : '禁用' }}
                </span>
              </td>
              <td>
                <button class="btn btn-small btn-edit" @click="openEditDialog(route)">编辑</button>
                <button class="btn btn-small" :class="route.status === 1 ? 'btn-warning' : 'btn-success'" @click="toggleStatus(route)">
                  {{ route.status === 1 ? '禁用' : '启用' }}
                </button>
                <button class="btn btn-small btn-danger" @click="handleDelete(route.id)">删除</button>
              </td>
            </tr>
            <tr v-if="filteredRoutes.length === 0">
              <td colspan="8" class="empty-cell">{{ searchKeyword ? '没有找到匹配的路线' : '暂无数据' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- 新增/编辑对话框 -->
    <div v-if="dialogVisible" class="dialog-overlay" @click.self="closeDialog">
      <div class="dialog">
        <div class="dialog-header">
          <h3>{{ dialogMode === 'add' ? '新增路线' : '编辑路线' }}</h3>
          <button class="dialog-close" @click="closeDialog">&times;</button>
        </div>
        <div class="dialog-body">
          <div class="form-group">
            <label>路线名称 <span class="required">*</span></label>
            <input v-model="formData.name" type="text" placeholder="请输入路线名称" />
          </div>
          <div class="form-group">
            <label>路线类型</label>
            <select v-model="formData.routeType">
              <option value="一日游">一日游</option>
              <option value="半日游">半日游</option>
              <option value="多日游">多日游</option>
            </select>
          </div>
          <div class="form-group">
            <label>游玩时长</label>
            <input v-model="formData.duration" type="text" placeholder="请输入游玩时长（如：8小时、4小时）" />
          </div>
          <div class="form-group">
            <label>评分</label>
            <input v-model="formData.rating" type="text" placeholder="请输入评分（如：4.5）" />
          </div>
          <div class="form-group">
            <label>介绍</label>
            <textarea v-model="formData.description" rows="4" placeholder="请输入路线介绍"></textarea>
          </div>
          <div class="form-group">
            <label>包含景点</label>
            <textarea v-model="formData.spots" rows="3" placeholder="请输入包含的景点（如：乡村花海,稻田风光,竹林小径）"></textarea>
          </div>
          <div class="form-group">
            <label>状态</label>
            <select v-model="formData.status">
              <option :value="1">启用</option>
              <option :value="0">禁用</option>
            </select>
          </div>
          <div class="form-group">
            <label>图片上传</label>
            <div class="image-upload-area">
              <div v-if="pendingImageUrl || formData.imageUrl" class="image-preview">
                <img :src="pendingImageUrl || formData.imageUrl" alt="预览" />
                <button class="remove-image" @click="removeImage" type="button">&times;</button>
              </div>
              <label class="upload-btn" :class="{ uploading: isUploading }">
                <span v-if="isUploading">上传中...</span>
                <span v-else>📷 选择图片</span>
                <input type="file" accept="image/*" @change="handleImageUpload" :disabled="isUploading" style="display:none" />
              </label>
            </div>
            <p class="upload-tip">支持 JPG、PNG 格式，最大 5MB</p>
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
          <p>确定要删除这条路线吗？此操作不可恢复。</p>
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
import { routeApi } from '@/api/modules'

const routes = ref([])
const loading = ref(false)
const error = ref('')
const dialogVisible = ref(false)
const dialogMode = ref('add')
const confirmVisible = ref(false)
const deleteId = ref(null)
const searchKeyword = ref('')
const submitting = ref(false)
const isUploading = ref(false)
const pendingImageFile = ref(null)
const pendingImageUrl = ref('')

// 搜索过滤
const filteredRoutes = computed(() => {
  if (!searchKeyword.value) return routes.value
  const keyword = searchKeyword.value.toLowerCase()
  return routes.value.filter(route => 
    route.name?.toLowerCase().includes(keyword) ||
    route.routeType?.toLowerCase().includes(keyword) ||
    route.description?.toLowerCase().includes(keyword)
  )
})

const formData = ref({
  name: '',
  description: '',
  routeType: '一日游',
  imageUrl: '',
  duration: '',
  spots: '',
  rating: 0,
  status: 1
})

const loadRoutes = async () => {
  loading.value = true
  error.value = ''

  try {
    const res = await routeApi.getAll()
    if (res.code === 200) {
      routes.value = res.data || []
    } else {
      error.value = res.message || '加载失败'
    }
  } catch (err) {
    error.value = '网络错误，请检查后端服务'
    console.error('Failed to load routes:', err)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  // 搜索通过 computed 自动处理
}

const openAddDialog = () => {
  dialogMode.value = 'add'
  formData.value = {
    name: '',
    description: '',
    routeType: '一日游',
    imageUrl: '',
    duration: '',
    spots: '',
    rating: 0,
    status: 1
  }
  pendingImageUrl.value = ''
  pendingImageFile.value = null
  dialogVisible.value = true
}

const openEditDialog = (route) => {
  dialogMode.value = 'edit'
  formData.value = { ...route }
  pendingImageUrl.value = route.imageUrl || ''
  pendingImageFile.value = null
  dialogVisible.value = true
}

const closeDialog = () => {
  dialogVisible.value = false
}

const handleSubmit = async () => {
  if (!formData.value.name) {
    alert('请输入路线名称')
    return
  }

  submitting.value = true
  try {
    // 如果有新上传的图片，先上传图片
    if (pendingImageFile.value) {
      try {
        const imageFormData = new FormData()
        imageFormData.append('file', pendingImageFile.value)
        const uploadRes = await fetch('http://localhost:8080/api/upload', {
          method: 'POST',
          body: imageFormData
        })
        const uploadData = await uploadRes.json()
        if (uploadData.code === 200 && uploadData.data) {
          formData.value.imageUrl = uploadData.data
        }
      } catch (uploadErr) {
        console.error('图片上传失败:', uploadErr)
        alert('图片上传失败，但路线信息将保存')
      }
    }

    let res
    if (dialogMode.value === 'add') {
      res = await routeApi.add(formData.value)
    } else {
      res = await routeApi.update(formData.value)
    }

    if (res.code === 200) {
      alert(dialogMode.value === 'add' ? '新增成功' : '修改成功')
      closeDialog()
      loadRoutes()
    } else {
      alert(res.message || '操作失败')
    }
  } catch (err) {
    alert('操作失败，请检查网络连接')
    console.error('Submit failed:', err)
  } finally {
    submitting.value = false
  }
}

const toggleStatus = async (route) => {
  const newStatus = route.status === 1 ? 0 : 1
  try {
    const res = await routeApi.update({
      id: route.id,
      status: newStatus
    })
    if (res.code === 200) {
      route.status = newStatus
      alert(`已${newStatus === 1 ? '启用' : '禁用'}路线`)
    } else {
      alert(res.message || '操作失败')
    }
  } catch (err) {
    alert('操作失败，请检查网络连接')
    console.error('Toggle status failed:', err)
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
    const res = await routeApi.delete(deleteId.value)
    if (res.code === 200) {
      alert('删除成功')
      closeConfirm()
      loadRoutes()
    } else {
      alert(res.message || '删除失败')
    }
  } catch (err) {
    alert('删除失败，请检查网络连接')
    console.error('Delete failed:', err)
  }
}

// 图片上传处理
const handleImageUpload = (e) => {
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
  reader.onload = (event) => {
    pendingImageUrl.value = event.target.result
  }
  reader.readAsDataURL(file)

  // 保存文件用于提交时上传
  pendingImageFile.value = file
  isUploading.value = false
}

const removeImage = () => {
  pendingImageUrl.value = ''
  pendingImageFile.value = null
  formData.value.imageUrl = ''
}

onMounted(() => {
  loadRoutes()
})
</script>

<style scoped>
.route-admin {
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

.type-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 0.85rem;
}

.type-day {
  background: #e3f2fd;
  color: #1565c0;
}

.type-half {
  background: #fff3e0;
  color: #e65100;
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

.image-upload-area {
  display: flex;
  align-items: center;
  gap: 15px;
}

.image-preview {
  position: relative;
  width: 100px;
  height: 100px;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #ddd;
}

.image-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.remove-image {
  position: absolute;
  top: 5px;
  right: 5px;
  width: 24px;
  height: 24px;
  background: rgba(211, 47, 47, 0.9);
  color: white;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  line-height: 1;
}

.remove-image:hover {
  background: #b71c1c;
}

.upload-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: #f5f5f5;
  border: 1px dashed #ddd;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
  font-size: 0.9rem;
  color: #666;
}

.upload-btn:hover {
  background: #e0e0e0;
  border-color: #2e7d32;
}

.upload-btn.uploading {
  cursor: not-allowed;
  opacity: 0.6;
}

.upload-tip {
  font-size: 0.8rem;
  color: #999;
  margin-top: 8px;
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
