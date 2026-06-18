import apiClient from '../services/api.js'

export async function getServices() {
  const res = await apiClient.get('/services')
  return res.data
}

export async function createService(serviceData) {
  const res = await apiClient.post('/services', serviceData)
  return res.data
}

export async function updateService(serviceId, serviceData) {
  const res = await apiClient.put(`/services/${serviceId}`, serviceData)
  return res.data
}

export async function deleteService(serviceId) {
  const res = await apiClient.delete(`/services/${serviceId}`)
  return res.data
}

export async function getServiceOrders() {
  const res = await apiClient.get('/services/orders')
  return res.data
}

export async function createServiceOrder(orderData) {
  const res = await apiClient.post('/services/orders', orderData)
  return res.data
}


export async function updateServiceOrderStatus(orderId, status) {
  const res = await apiClient.patch(`/services/orders/${orderId}/status`, { status })
  return res.data
}
