import api from './index'

export const cultureApi = {
  getAllCultures: () => {
    return api.get('/cultures')
  },

  getCultureById: (id) => {
    return api.get(`/cultures/${id}`)
  },

  addCulture: (data) => {
    return api.post('/cultures', data)
  },

  updateCulture: (id, data) => {
    return api.put(`/cultures/${id}`, data)
  },

  deleteCulture: (id) => {
    return api.delete(`/cultures/${id}`)
  }
}
