import api from './index'

export const spotApi = {
  getAllSpots: () => {
    return api.get('/spots')
  },

  getSpotById: (id) => {
    return api.get(`/spots/${id}`)
  },

  addSpot: (data) => {
    return api.post('/spots', data)
  },

  updateSpot: (id, data) => {
    return api.put(`/spots/${id}`, data)
  },

  deleteSpot: (id) => {
    return api.delete(`/spots/${id}`)
  }
}
