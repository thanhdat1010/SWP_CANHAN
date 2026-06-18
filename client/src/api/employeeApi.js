import apiClient from '../services/api.js'

export async function getEmployees(search = '') {
  const res = await apiClient.get('/employees', { params: { search } })
  return res.data
}

export async function createEmployee(data) {
  const res = await apiClient.post('/employees', data)
  return res.data
}

export async function updateEmployee(id, data) {
  const res = await apiClient.put(`/employees/${id}`, data)
  return res.data
}

export async function deleteEmployee(id) {
  const res = await apiClient.delete(`/employees/${id}`)
  return res.data
}
