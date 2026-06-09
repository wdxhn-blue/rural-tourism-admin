import api from './index'

export const newsApi = {
  getAllNews: () => {
    return api.get('/news')
  },

  getNewsById: (id) => {
    return api.get(`/news/${id}`)
  },

  addNews: (data) => {
    return api.post('/news', data)
  },

  updateNews: (id, data) => {
    return api.put(`/news/${id}`, data)
  },

  deleteNews: (id) => {
    return api.delete(`/news/${id}`)
  }
}
