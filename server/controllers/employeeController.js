import employeeDao from '../dao/employeeDao.js'

class EmployeeController {
  async list(req, res) {
    try {
      const data = await employeeDao.list(req.query.search || '')
      return res.json({ success: true, count: data.length, data })
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message })
    }
  }

  async create(req, res) {
    try {
      const data = await employeeDao.create(req.body)
      return res.status(201).json({ success: true, data, message: 'Thêm nhân viên thành công.' })
    } catch (err) {
      return res.status(400).json({ success: false, message: err.message })
    }
  }

  async update(req, res) {
    try {
      const data = await employeeDao.update(req.params.id, req.body)
      if (!data) return res.status(404).json({ success: false, message: 'Không tìm thấy nhân viên.' })
      return res.json({ success: true, data, message: 'Cập nhật nhân viên thành công.' })
    } catch (err) {
      return res.status(400).json({ success: false, message: err.message })
    }
  }

  async remove(req, res) {
    try {
      const ok = await employeeDao.remove(req.params.id)
      if (!ok) return res.status(404).json({ success: false, message: 'Không tìm thấy nhân viên.' })
      return res.json({ success: true, message: 'Xóa nhân viên thành công.' })
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Không thể xóa nhân viên đang liên quan hóa đơn/tài khoản.' })
    }
  }
}

export default new EmployeeController()
