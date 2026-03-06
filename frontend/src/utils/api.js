import axios from 'axios'

const apiClient = axios.create({ baseURL: '/api', timeout: 60_000 })

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

apiClient.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export const register = (email, username, password) =>
  apiClient.post('/auth/register', { email, username, password }).then(r => r.data)

export const login = (email, password) =>
  apiClient.post('/auth/login', { email, password }).then(r => r.data)

export const diagnoseImage = (file) => {
  const fd = new FormData()
  fd.append('file', file)
  return apiClient.post('/diagnose', fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data)
}

export const getScans = () => apiClient.get('/scans').then(r => r.data)
export const deleteScan = (id) => apiClient.delete(`/scans/${id}`).then(r => r.data)
export const getStats = () => apiClient.get('/stats').then(r => r.data)

export default apiClient