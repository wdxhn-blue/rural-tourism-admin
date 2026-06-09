import { defineStore } from 'pinia'

export const useTourismStore = defineStore('tourism', {
  state: () => ({
    spots: [],
    foods: [],
    homestays: [],
    routes: [],
    cultures: [],
    news: [],
    searchResults: []
  }),

  actions: {
    setSpots(data) {
      this.spots = data
    },
    setFoods(data) {
      this.foods = data
    },
    setHomestays(data) {
      this.homestays = data
    },
    setRoutes(data) {
      this.routes = data
    },
    setCultures(data) {
      this.cultures = data
    },
    setNews(data) {
      this.news = data
    },
    setSearchResults(data) {
      this.searchResults = data
    }
  }
})
