import auditDao from '../dao/auditDao.js'

class AuditController {
  async list(req, res) {
    try {
      const data = await auditDao.list(req.query.limit || 100)
      return res.status(200).json({ success: true, count: data.length, data })
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message })
    }
  }
}

export default new AuditController()
