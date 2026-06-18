import apiClient from '../services/api.js'

export async function getReservations() {
  const res = await apiClient.get('/reservations')
  return res.data
}

export async function createReservation(reservationData) {
  const res = await apiClient.post('/reservations', reservationData)
  return res.data
}

export async function updateReservationStatus(reservationId, status) {
  const res = await apiClient.patch(`/reservations/${reservationId}/status`, { status })
  return res.data
}

export async function cancelReservation(reservationId) {
  const res = await apiClient.post(`/reservations/${reservationId}/cancel`)
  return res.data
}

export async function checkInReservation(reservationId) {
  const res = await apiClient.post(`/reservations/${reservationId}/check-in`)
  return res.data
}

export async function checkOutReservation(reservationId, paymentMethod = 'Cash') {
  const res = await apiClient.post(`/reservations/${reservationId}/check-out`, { paymentMethod })
  return res.data
}
