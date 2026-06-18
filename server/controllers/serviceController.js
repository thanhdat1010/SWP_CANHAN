import serviceDao from '../dao/serviceDao.js'

class ServiceController {
  async getServices(req, res) {
    try {
      const data = await serviceDao.getServices()
      return res.status(200).json({ success: true, count: data.length, data })
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message })
    }
  }

  async createService(req, res) {
    try {
      const data = await serviceDao.createService(req.body)
      return res.status(201).json({ success: true, data, message: 'Thêm dịch vụ thành công.' })
    } catch (err) {
      return res.status(400).json({ success: false, message: err.message })
    }
  }

  async updateService(req, res) {
    try {
      const data = await serviceDao.updateService(req.params.id, req.body)
      if (!data) return res.status(404).json({ success: false, message: 'Không tìm thấy dịch vụ.' })
      return res.status(200).json({ success: true, data, message: 'Cập nhật dịch vụ thành công.' })
    } catch (err) {
      return res.status(400).json({ success: false, message: err.message })
    }
  }

  async deleteService(req, res) {
    try {
      const ok = await serviceDao.deleteService(req.params.id)
      if (!ok) return res.status(404).json({ success: false, message: 'Không tìm thấy dịch vụ.' })
      return res.status(200).json({ success: true, message: 'Xóa dịch vụ thành công.' })
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message })
    }
  }

  async getOrders(req, res) {
    try {
      const data = await serviceDao.getOrders()
      return res.status(200).json({ success: true, count: data.length, data })
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message })
    }
  }

  async createOrder(req, res) {
    try {
      const data = await serviceDao.createOrder(req.body)
      return res.status(201).json({ success: true, data, message: 'Gọi dịch vụ thành công.' })
    } catch (err) {
      return res.status(400).json({ success: false, message: err.message })
    }
  }

  async updateOrderStatus(req, res) {
    try {
      const data = await serviceDao.updateOrderStatus(req.params.id, req.body.status)
      if (!data) return res.status(404).json({ success: false, message: 'Không tìm thấy đơn dịch vụ.' })
      return res.status(200).json({ success: true, data, message: 'Cập nhật trạng thái đơn dịch vụ thành công.' })
    } catch (err) {
      return res.status(400).json({ success: false, message: err.message })
    }
  }

}

export default new ServiceController()
