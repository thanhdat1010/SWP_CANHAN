import apiClient from '../services/api.js'

export async function getAuditLogs(params = {}) {
  const res = await apiClient.get('/audit-logs', { params })
  return res.data
}
