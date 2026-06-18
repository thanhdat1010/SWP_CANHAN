import invoiceDao from '../dao/invoiceDao.js'

class InvoiceController {
  async getInvoices(req, res) {
    try {
      const data = await invoiceDao.getInvoices(req.user?.id, req.user?.role)
      return res.status(200).json({ success: true, count: data.length, data })
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message })
    }
  }

  async createFromStay(req, res) {
    try {
      const data = await invoiceDao.createFromStay(req.params.stayId, req.user?.id, req.body.paymentMethod || 'Cash')
      return res.status(201).json({ success: true, data, message: 'Tạo hóa đơn thành công.' })
    } catch (err) {
      return res.status(400).json({ success: false, message: err.message })
    }
  }
}

export default new InvoiceController()
