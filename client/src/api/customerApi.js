import apiClient from '../services/api.js'

export async function getCustomers(search = '') {
  const res = await apiClient.get('/customers', { params: { search } })
  return res.data
}

export async function createCustomer(data) {
  const res = await apiClient.post('/customers', data)
  return res.data
}

export async function updateCustomer(id, data) {
  const res = await apiClient.put(`/customers/${id}`, data)
  return res.data
}

export async function deleteCustomer(id) {
  const res = await apiClient.delete(`/customers/${id}`)
  return res.data
}

export async function getCustomerHistory(id) {
  const res = await apiClient.get(`/customers/${id}/history`)
  return res.data
}
