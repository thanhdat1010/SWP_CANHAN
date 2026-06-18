import customerDao from '../dao/customerDao.js'

class CustomerController {
  async list(req, res) {
    try {
      const data = await customerDao.list(req.query.search || '')
      return res.json({ success: true, count: data.length, data })
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message })
    }
  }

  async create(req, res) {
    try {
      const data = await customerDao.create(req.body)
      return res.status(201).json({ success: true, data, message: 'Thêm khách hàng thành công.' })
    } catch (err) {
      return res.status(400).json({ success: false, message: err.message })
    }
  }

  async update(req, res) {
    try {
      const data = await customerDao.update(req.params.id, req.body)
      if (!data) return res.status(404).json({ success: false, message: 'Không tìm thấy khách hàng.' })
      return res.json({ success: true, data, message: 'Cập nhật khách hàng thành công.' })
    } catch (err) {
      return res.status(400).json({ success: false, message: err.message })
    }
  }

  async remove(req, res) {
    try {
      const ok = await customerDao.remove(req.params.id)
      if (!ok) return res.status(404).json({ success: false, message: 'Không tìm thấy khách hàng.' })
      return res.json({ success: true, message: 'Xóa khách hàng thành công.' })
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Không thể xóa khách hàng đã có lịch đặt phòng.' })
    }
  }

  async history(req, res) {
    try {
      const data = await customerDao.bookingHistory(req.params.id)
      return res.json({ success: true, count: data.length, data })
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message })
    }
  }
}

export default new CustomerController()
