import apiClient from '../services/api.js'

export async function getProfileAPI() {
  const response = await apiClient.get('/profile')
  return response.data
}

export async function updateProfileAPI(profile) {
  const response = await apiClient.put('/profile', profile)
  return response.data
}
