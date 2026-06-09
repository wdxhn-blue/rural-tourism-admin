import api from './index'

export const homestayApi = {
  getAllHomestays: () => {
    return api.get('/homestays')
  },

  getHomestayById: (id) => {
    return api.get(`/homestays/${id}`)
  },

  addHomestay: (data) => {
    return api.post('/homestays', data)
  },

  updateHomestay: (id, data) => {
    return api.put(`/homestays/${id}`, data)
  },

  deleteHomestay: (id) => {
    return api.delete(`/homestays/${id}`)
  }
}
