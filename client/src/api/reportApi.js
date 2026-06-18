import apiClient from '../services/api.js'

export async function getSummaryReport() {
  const res = await apiClient.get('/reports/summary')
  return res.data
}

export async function getRevenueReport() {
  const res = await apiClient.get('/reports/revenue')
  return res.data
}

export async function getOccupancyReport() {
  const res = await apiClient.get('/reports/occupancy')
  return res.data
}
