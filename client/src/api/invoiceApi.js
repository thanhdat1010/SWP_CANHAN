import apiClient from '../services/api.js'

export async function getInvoices() {
  const res = await apiClient.get('/invoices')
  return res.data
}

export async function createInvoiceFromStay(stayId, paymentMethod = 'Cash') {
  const res = await apiClient.post(`/invoices/from-stay/${stayId}`, { paymentMethod })
  return res.data
}
