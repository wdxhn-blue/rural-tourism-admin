import api from './index'

export const spotApi = {
  getAll: () => api.get('/api/spots'),
  getRecommended: () => api.get('/api/spots/recommended'),
  search: (keyword) => api.get('/api/spots/search', { params: { keyword } }),
  getById: (id) => api.get(`/api/spots/${id}`),
  add: (data) => api.post('/api/spots', data),
  update: (data) => api.put('/api/spots', data),
  delete: (id) => api.delete(`/api/spots/${id}`)
}

export const foodApi = {
  getAll: () => api.get('/api/foods'),
  getByCategory: (category) => api.get(`/api/foods/category/${category}`),
  search: (keyword) => api.get('/api/foods/search', { params: { keyword } }),
  getById: (id) => api.get(`/api/foods/${id}`),
  add: (data) => api.post('/api/foods', data),
  update: (data) => api.put('/api/foods', data),
  delete: (id) => api.delete(`/api/foods/${id}`)
}

export const homestayApi = {
  getAll: () => api.get('/api/homestays'),
  getByPriceRange: (minPrice, maxPrice) => api.get('/api/homestays/price-range', { params: { minPrice, maxPrice } }),
  search: (keyword) => api.get('/api/homestays/search', { params: { keyword } }),
  getById: (id) => api.get(`/api/homestays/${id}`),
  add: (data) => api.post('/api/homestays', data),
  update: (data) => api.put('/api/homestays', data),
  delete: (id) => api.delete(`/api/homestays/${id}`)
}

export const routeApi = {
  getAll: () => api.get('/api/routes'),
  getByType: (routeType) => api.get(`/api/routes/type/${routeType}`),
  search: (keyword) => api.get('/api/routes/search', { params: { keyword } }),
  getById: (id) => api.get(`/api/routes/${id}`),
  add: (data) => api.post('/api/routes', data),
  update: (data) => api.put(`/api/routes/${data.id}`, data),
  delete: (id) => api.delete(`/api/routes/${id}`)
}

export const cultureApi = {
  getAll: () => api.get('/api/cultures'),
  getByCategory: (category) => api.get(`/api/cultures/category/${category}`),
  search: (keyword) => api.get('/api/cultures/search', { params: { keyword } }),
  getById: (id) => api.get(`/api/cultures/${id}`),
  add: (data) => api.post('/api/cultures', data),
  update: (data) => api.put('/api/cultures', data),
  delete: (id) => api.delete(`/api/cultures/${id}`)
}

export const newsApi = {
  getAll: () => api.get('/api/news'),
  getLatest: () => api.get('/api/news/latest'),
  getByType: (type) => api.get(`/api/news/type/${type}`),
  getById: (id) => api.get(`/api/news/${id}`),
  add: (data) => api.post('/api/news', data),
  update: (data) => api.put('/api/news', data),
  delete: (id) => api.delete(`/api/news/${id}`)
}
