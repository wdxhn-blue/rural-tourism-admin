import request from './index'

const userApi = {
  // 获取用户列表(分页)
  getUsers(params) {
    return request.get('/api/users', { params })
  },
  
  // 获取所有用户
  getAllUsers() {
    return request.get('/api/users/all')
  },
  
  // 获取用户详情
  getUserById(id) {
    return request.get(`/api/users/${id}`)
  },
  
  // 新增用户
  addUser(data) {
    return request.post('/api/users', data)
  },
  
  // 更新用户
  updateUser(id, data) {
    return request.put(`/api/users/${id}`, data)
  },
  
  // 删除用户
  deleteUser(id) {
    return request.delete(`/api/users/${id}`)
  },
  
  // 批量删除用户
  batchDeleteUsers(ids) {
    return request.delete('/api/users/batch', { data: ids })
  },
  
  // 更新用户状态
  updateUserStatus(id, status) {
    return request.put(`/api/users/${id}/status`, null, { params: { status } })
  }
}

export { userApi }
