import apiClient from '../services/api.js'

export async function getRooms() {
  const res = await apiClient.get('/rooms')
  return res.data
}

export async function getRoomTypes() {
  const res = await apiClient.get('/rooms/types')
  return res.data
}

export async function searchAvailableRooms(params) {
  const res = await apiClient.get('/rooms/search', { params })
  return res.data
}

export async function createRoom(roomData) {
  const res = await apiClient.post('/rooms', roomData)
  return res.data
}

export async function updateRoom(roomId, roomData) {
  const res = await apiClient.put(`/rooms/${roomId}`, roomData)
  return res.data
}

export async function updateRoomStatus(roomId, status) {
  const res = await apiClient.patch(`/rooms/${roomId}/status`, { status })
  return res.data
}

export async function deleteRoom(roomId) {
  const res = await apiClient.delete(`/rooms/${roomId}`)
  return res.data
}
