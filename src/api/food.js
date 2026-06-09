import api from './index'

export const foodApi = {
  getAllFoods: () => {
    return api.get('/foods')
  },

  getFoodById: (id) => {
    return api.get(`/foods/${id}`)
  },

  addFood: (data) => {
    return api.post('/foods', data)
  },

  updateFood: (id, data) => {
    return api.put(`/foods/${id}`, data)
  },

  deleteFood: (id) => {
    return api.delete(`/foods/${id}`)
  }
}
