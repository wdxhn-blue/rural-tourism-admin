<template>
  <div class="spot-admin">
    <div class="container">
      <div class="page-header">
        <h2>景点管理</h2>
        <div class="header-actions">
          <div class="search-bar">
            <input v-model="searchKeyword" type="text" placeholder="搜索景点名称、位置..." />
          </div>
          <button class="btn btn-primary" @click="openAddDialog">新增景点</button>
        </div>
      </div>

      <div v-if="loading" class="loading-state">
        <div class="loading-spinner"></div>
        <p>加载中...</p>
      </div>

      <div v-else-if="error" class="error-state">
        <p>{{ error }}</p>
        <button class="btn btn-primary" @click="loadSpots">重新加载</button>
      </div>

      <div v-else class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>序号</th>
              <th>ID</th>
              <th>名称</th>
              <th>位置</th>
              <th>分类</th>
              <th>评分</th>
              <th>浏览量</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(spot, index) in filteredSpots" :key="spot.id">
              <td>{{ index + 1 }}</td>
              <td>{{ spot.id }}</td>
              <td>{{ spot.name }}</td>
              <td>{{ spot.location || '-' }}</td>
              <td>{{ spot.category || '-' }}</td>
              <td>{{ spot.rating || '-' }}</td>
              <td>{{ spot.viewCount || 0 }}</td>
              <td>
                <button class="btn btn-small btn-edit" @click="openEditDialog(spot)">编辑</button>
                <button class="btn btn-small btn-danger" @click="handleDelete(spot.id)">删除</button>
              </td>
            </tr>
            <tr v-if="filteredSpots.length === 0">
              <td colspan="7" class="empty-cell">{{ searchKeyword ? '没有找到匹配的景点' : '暂无数据' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-if="dialogVisible" class="dialog-overlay" @click.self="closeDialog">
      <div class="dialog">
        <div class="dialog-header">
          <h3>{{ dialogMode === 'add' ? '新增景点' : '编辑景点' }}</h3>
          <button class="dialog-close" @click="closeDialog">&times;</button>
        </div>
        <div class="dialog-body">
          <div class="form-group">
            <label>景点名称 <span class="required">*</span></label>
            <input v-model="formData.name" type="text" placeholder="请输入景点名称" />
          </div>
          <div class="form-group">
            <label>位置</label>
            <input v-model="formData.location" type="text" placeholder="请输入景点位置" />
          </div>
          <div class="form-group">
            <label>分类</label>
            <input v-model="formData.category" type="text" placeholder="请输入景点分类（如：自然景观、人文景观）" />
          </div>
          <div class="form-group">
            <label>评分</label>
            <input v-model="formData.rating" type="text" placeholder="请输入评分（如：4.5）" />
          </div>
          <div class="form-group">
            <label>浏览量</label>
            <input v-model="formData.viewCount" type="number" placeholder="请输入浏览量" />
          </div>
          <div class="form-group">
            <label>介绍</label>
            <textarea v-model="formData.description" rows="4" placeholder="请输入景点介绍"></textarea>
          </div>
          <div class="form-group">
            <label>特色亮点</label>
            <textarea v-model="formData.highlights" rows="3" placeholder="请输入景点特色亮点"></textarea>
          </div>
          <div class="form-group">
            <label>游玩提示</label>
            <textarea v-model="formData.tips" rows="3" placeholder="请输入游玩提示"></textarea>
          </div>
          <div class="form-group">
            <label>状态</label>
            <select v-model="formData.status">
              <option value="1">启用</option>
              <option value="0">禁用</option>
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
                <span v-else> 选择图片</span>
                <input type="file" accept="image/*" @change="handleImageUpload" :disabled="isUploading" style="display:none" />
              </label>
            </div>
            <p class="upload-tip">支持 JPG、PNG 格式，最大 5MB</p>
          </div>
        </div>
        <div class="dialog-footer">
          <button class="btn btn-secondary" @click="closeDialog">取消</button>
          <button class="btn btn-primary" @click="handleSubmit">确定</button>
        </div>
      </div>
    </div>

    <div v-if="confirmVisible" class="dialog-overlay" @click.self="closeConfirm">
      <div class="dialog confirm-dialog">
        <div class="dialog-header">
          <h3>确认删除</h3>
        </div>
        <div class="dialog-body">
          <p>确定要删除这个景点吗？此操作不可恢复。</p>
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
import { useRoute } from 'vue-router'
import { spotApi } from '@/api/spot'

const spots = ref([])
const loading = ref(false)
const error = ref('')
const dialogVisible = ref(false)
const dialogMode = ref('add')
const confirmVisible = ref(false)
const deleteId = ref(null)
const searchKeyword = ref('')
const isUploading = ref(false)
const pendingImageFile = ref(null)
const pendingImageUrl = ref('')
const route = useRoute()

// 搜索过滤并按ID排序
const filteredSpots = computed(() => {
  let result = spots.value
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = spots.value.filter(spot => 
      spot.name?.toLowerCase().includes(keyword) ||
      spot.location?.toLowerCase().includes(keyword)
    )
  }
  // 按ID升序排列
  return [...result].sort((a, b) => (a.id || 0) - (b.id || 0))
})

const formData = ref({
  name: '',
  description: '',
  location: '',
  imageUrl: '',
  highlights: '',
  tips: '',
  viewCount: 0,
  rating: 0,
  status: 1
})

const loadSpots = async () => {
  loading.value = true
  error.value = ''

  try {
    const res = await spotApi.getAllSpots()
    if (res.code === 200) {
      spots.value = res.data || []
    } else {
      error.value = res.message || '加载失败'
    }
  } catch (err) {
    error.value = '网络错误，请检查后端服务'
    console.error('Failed to load spots:', err)
  } finally {
    loading.value = false
  }
}

const openAddDialog = () => {
  dialogMode.value = 'add'
  formData.value = {
    id: null,
    name: '',
    description: '',
    location: '',
    imageUrl: '',
    highlights: '',
    tips: '',
    viewCount: 0,
    rating: 0,
    status: 1
  }
  pendingImageFile.value = null
  pendingImageUrl.value = ''
  dialogVisible.value = true
}

const openEditDialog = (spot) => {
  dialogMode.value = 'edit'
  formData.value = { ...spot }
  pendingImageFile.value = null
  pendingImageUrl.value = spot.imageUrl || ''
  dialogVisible.value = true
}

const closeDialog = () => {
  dialogVisible.value = false
  pendingImageFile.value = null
  pendingImageUrl.value = ''
}

const handleSubmit = async () => {
  if (!formData.value.name) {
    alert('请输入景点名称')
    return
  }

  // 如果有待上传的图片，先上传到OSS
  if (pendingImageFile.value) {
    isUploading.value = true
    try {
      const uploadFormData = new FormData()
      uploadFormData.append('file', pendingImageFile.value)
      
      const response = await fetch('http://localhost:8080/api/upload/image', {
        method: 'POST',
        body: uploadFormData
      })
      
      const result = await response.json()
      if (result.code === 200 && result.data) {
        formData.value.imageUrl = result.data
      } else {
        alert(result.message || '图片上传失败')
        return
      }
    } catch (err) {
      console.error('图片上传失败:', err)
      alert('图片上传失败，请检查网络连接')
      return
    } finally {
      isUploading.value = false
    }
  }

  try {
    let res
    if (dialogMode.value === 'add') {
      res = await spotApi.addSpot(formData.value)
    } else {
      res = await spotApi.updateSpot(formData.value.id, formData.value)
    }

    if (res.code === 200) {
      alert(dialogMode.value === 'add' ? '新增成功' : '修改成功')
      closeDialog()
      loadSpots()
    } else {
      alert(res.message || '操作失败')
    }
  } catch (err) {
    alert('操作失败，请检查网络连接')
    console.error('Submit failed:', err)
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
    const res = await spotApi.deleteSpot(deleteId.value)
    if (res.code === 200) {
      alert('删除成功')
      closeConfirm()
      loadSpots()
    } else {
      alert(res.message || '删除失败')
    }
  } catch (err) {
    alert('删除失败，请检查网络连接')
    console.error('Delete failed:', err)
  }
}

onMounted(() => {
  loadSpots()
  // 检查是否需要自动打开新增弹窗
  if (route.query.mode === 'add') {
    openAddDialog()
  }
})

// 图片上传 - 仅做本地预览，点击确定时才上传到OSS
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
  
  // 保存待上传的文件
  pendingImageFile.value = file
  
  // 使用FileReader读取图片用于本地预览
  const reader = new FileReader()
  reader.onload = (event) => {
    pendingImageUrl.value = event.target.result
    formData.value.imageUrl = event.target.result
  }
  reader.readAsDataURL(file)
  
  e.target.value = ''
}

// 移除图片
const removeImage = () => {
  pendingImageFile.value = null
  pendingImageUrl.value = ''
  formData.value.imageUrl = ''
}
</script>

<style scoped>
.spot-admin {
  padding: 30px 0;
}

.container {
  max-width: 1200px;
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
  width: 260px;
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
.form-group textarea {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 0.9rem;
  box-sizing: border-box;
}

.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #2e7d32;
}

.form-group textarea {
  resize: vertical;
}

.image-upload-area {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.image-preview {
  position: relative;
  width: 120px;
  height: 120px;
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
  top: 4px;
  right: 4px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.6);
  color: white;
  border: none;
  cursor: pointer;
  font-size: 1.2rem;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.remove-image:hover {
  background: rgba(0, 0, 0, 0.8);
}

.upload-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 10px 20px;
  background: #2e7d32;
  color: white;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.3s;
}

.upload-btn:hover {
  background: #1b5e20;
}

.upload-btn.uploading {
  background: #999;
  cursor: not-allowed;
}

.upload-tip {
  margin-top: 6px;
  font-size: 0.8rem;
  color: #999;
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

  .data-table {
    font-size: 0.85rem;
  }

  .data-table th,
  .data-table td {
    padding: 8px 10px;
  }
}
</style>
