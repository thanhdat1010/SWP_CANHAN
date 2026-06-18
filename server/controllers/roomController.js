import roomDao from '../dao/roomDao.js'

class RoomController {
  async getRoomTypes(req, res) {
    try {
      const data = await roomDao.getRoomTypes()
      return res.status(200).json({ success: true, count: data.length, data })
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message })
    }
  }

  async getRooms(req, res) {
    try {
      const data = await roomDao.getAllRooms()
      return res.status(200).json({ success: true, count: data.length, data })
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message })
    }
  }

  async searchRooms(req, res) {
    try {
      const { checkInDate, checkOutDate, roomType = 'All' } = req.query
      if (!checkInDate || !checkOutDate) {
        return res.status(400).json({ success: false, message: 'Vui lòng cung cấp cả ngày nhận và ngày trả phòng.' })
      }
      const checkIn = new Date(checkInDate)
      const checkOut = new Date(checkOutDate)
      if (Number.isNaN(checkIn.getTime()) || Number.isNaN(checkOut.getTime())) {
        return res.status(400).json({ success: false, message: 'Ngày nhận hoặc ngày trả không đúng định dạng.' })
      }
      if (checkIn >= checkOut) {
        return res.status(400).json({ success: false, message: 'Ngày nhận phải nhỏ hơn ngày trả.' })
      }
      const data = await roomDao.searchAvailableRoomsDao(checkIn, checkOut, roomType)
      return res.status(200).json({ success: true, count: data.length, data, message: data.length ? '' : 'Không có phòng trống phù hợp.' })
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message || 'Lỗi server khi tìm phòng trống.' })
    }
  }

  async createRoom(req, res) {
    try {
      const { room_number, room_type_id, status, floor } = req.body
      if (!room_number || !room_type_id) return res.status(400).json({ success: false, message: 'Vui lòng nhập số phòng và loại phòng.' })
      const data = await roomDao.createRoom({ room_number, room_type_id, status, floor })
      return res.status(201).json({ success: true, data, message: 'Thêm phòng thành công.' })
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message })
    }
  }

  async updateRoom(req, res) {
    try {
      const data = await roomDao.updateRoom(req.params.id, req.body)
      if (!data) return res.status(404).json({ success: false, message: 'Không tìm thấy phòng.' })
      return res.status(200).json({ success: true, data, message: 'Cập nhật phòng thành công.' })
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message })
    }
  }

  async updateRoomStatus(req, res) {
    try {
      const data = await roomDao.updateRoomStatus(req.params.id, req.body.status)
      if (!data) return res.status(404).json({ success: false, message: 'Không tìm thấy phòng.' })
      return res.status(200).json({ success: true, data, message: 'Cập nhật trạng thái phòng thành công.' })
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message })
    }
  }

  async deleteRoom(req, res) {
    try {
      const ok = await roomDao.deleteRoom(req.params.id)
      if (!ok) return res.status(404).json({ success: false, message: 'Không tìm thấy phòng.' })
      return res.status(200).json({ success: true, message: 'Xóa phòng thành công.' })
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message })
    }
  }
}

export default new RoomController()
