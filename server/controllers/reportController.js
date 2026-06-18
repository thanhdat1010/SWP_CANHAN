import reportDao from '../dao/reportDao.js'

class ReportController {
  async summary(req, res) {
    try {
      const data = await reportDao.getSummary()
      return res.status(200).json({ success: true, data })
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message })
    }
  }

  async revenue(req, res) {
    try {
      const data = await reportDao.getRevenueByMonth()
      return res.status(200).json({ success: true, data })
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message })
    }
  }

  async occupancy(req, res) {
    try {
      const data = await reportDao.getRoomStatus()
      return res.status(200).json({ success: true, data })
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message })
    }
  }
}

export default new ReportController()
