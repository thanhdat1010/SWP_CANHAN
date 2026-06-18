import reservationDao from '../dao/reservationDao.js'
import invoiceDao from '../dao/invoiceDao.js'

class ReservationController {
  async getReservations(req, res) {
    try {
      const data = await reservationDao.getReservations(req.user?.id, req.user?.role)
      return res.status(200).json({ success: true, count: data.length, data })
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message })
    }
  }

  async createReservation(req, res) {
    try {
      const data = await reservationDao.createReservation(req.body, req.user || {})
      return res.status(201).json({ success: true, data, message: 'Đặt phòng thành công. Đơn đang chờ xác nhận.' })
    } catch (err) {
      return res.status(400).json({ success: false, message: err.message })
    }
  }

  async updateStatus(req, res) {
    try {
      const data = await reservationDao.updateStatus(req.params.id, req.body.status)
      if (!data) return res.status(404).json({ success: false, message: 'Không tìm thấy đơn đặt phòng.' })
      return res.status(200).json({ success: true, data, message: 'Cập nhật trạng thái thành công.' })
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message })
    }
  }

  async cancel(req, res) {
    try {
      const data = await reservationDao.cancel(req.params.id)
      if (!data) return res.status(404).json({ success: false, message: 'Không tìm thấy đơn đặt phòng.' })
      return res.status(200).json({ success: true, data, message: 'Đã hủy đơn đặt phòng.' })
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message })
    }
  }

  async checkIn(req, res) {
    try {
      const data = await reservationDao.checkIn(req.params.id, req.user?.id)
      if (!data) return res.status(404).json({ success: false, message: 'Không tìm thấy đơn đặt phòng.' })
      return res.status(200).json({ success: true, data, message: 'Check-in thành công. Phòng chuyển sang đang sử dụng.' })
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message })
    }
  }

  async checkOut(req, res) {
    try {
      const result = await reservationDao.checkOut(req.params.id, req.user?.id, req.body.paymentMethod || 'Cash')
      if (!result) return res.status(404).json({ success: false, message: 'Không tìm thấy đơn đặt phòng.' })
      const stayId = result.stay_id || result.stay?.stay_id
      const invoice = stayId ? await invoiceDao.createFromStay(stayId, req.user?.id, req.body.paymentMethod || 'Cash') : null
      return res.status(200).json({ success: true, data: result.booking, invoice, message: 'Check-out thành công. Hóa đơn đã được tạo.' })
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message })
    }
  }
}

export default new ReservationController()
