import axios from 'axios'

const api = axios.create({
  baseURL: 'https://f48wt11x-8080.jpe1.devtunnels.ms',
  timeout: 10000
})

api.interceptors.request.use(
  config => {
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

api.interceptors.response.use(
  response => {
    return response.data
  },
  error => {
    return Promise.reject(error)
  }
)

export default api
