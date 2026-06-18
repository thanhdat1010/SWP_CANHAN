import apiClient from '../services/api.js'

export async function loginAPI(credentials) {
  const res = await apiClient.post('/auth/login', credentials)
  return res.data
}

export async function registerAPI(userData) {
  const res = await apiClient.post('/auth/register', userData)
  return res.data
}
