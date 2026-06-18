import { sql, isDbConnected } from '../config/db.js'
import { mockData, getNextId } from '../data/mockData.js'

function nightsBetween(from, to) {
  const start = new Date(from)
  const end = new Date(to || new Date())
  return Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)))
}

function invoiceView(invoice) {
  const stay = mockData.stays.find((item) => Number(item.stay_id) === Number(invoice.stay_id)) || {}
  const booking = mockData.bookings.find((item) => Number(item.booking_id) === Number(stay.booking_id)) || {}
  const customer = mockData.customers.find((item) => Number(item.customer_id) === Number(stay.customer_id || booking.customer_id)) || {}
  const room = mockData.rooms.find((item) => Number(item.room_id) === Number(stay.room_id || booking.room_id)) || {}
  return { ...invoice, booking_id: booking.booking_id, guest_name: customer.full_name, room_number: room.room_number, status: invoice.payment_status || 'Paid' }
}

class InvoiceDao {
  async getInvoices(accountId = null, role = '') {
    if (!isDbConnected()) {
      let invoices = mockData.invoices.map(invoiceView)
      if (String(role).toLowerCase() === 'customer') {
        const customer = mockData.customers.find((item) => Number(item.account_id) === Number(accountId))
        invoices = customer ? invoices.filter((item) => {
          const stay = mockData.stays.find((s) => Number(s.stay_id) === Number(item.stay_id))
          return Number(stay?.customer_id) === Number(customer.customer_id)
        }) : []
      }
      return invoices.sort((a, b) => Number(b.invoice_id) - Number(a.invoice_id))
    }

    const isCustomer = String(role).toLowerCase() === 'customer'
    const result = await sql.query`
      SELECT
        i.invoice_id,
        i.invoice_code,
        i.stay_id,
        i.booking_id,
        c.full_name AS guest_name,
        r.room_number,
        i.room_charge,
        i.service_charge,
        i.discount_amount,
        i.vat_amount,
        i.tax_amount,
        i.total_amount,
        COALESCE(i.paid_at, i.issued_at) AS payment_time,
        ISNULL(p.payment_method, 'Cash') AS payment_method,
        i.invoice_status AS status
      FROM dbo.Invoices i
      JOIN dbo.Stays st ON st.stay_id = i.stay_id
      JOIN dbo.Customers c ON c.customer_id = i.customer_id
      JOIN dbo.Rooms r ON r.room_id = st.room_id
      OUTER APPLY (
        SELECT TOP 1 payment_method
        FROM dbo.Payments p
        WHERE p.invoice_id = i.invoice_id
        ORDER BY p.payment_id DESC
      ) p
      WHERE (${isCustomer ? 1 : 0} = 0 OR c.user_id = ${accountId})
      ORDER BY i.invoice_id DESC
    `
    return result.recordset
  }

  async createFromStay(stayId, employeeId = null, paymentMethod = 'Cash') {
    if (!isDbConnected()) {
      const existing = mockData.invoices.find((item) => Number(item.stay_id) === Number(stayId))
      if (existing) return invoiceView(existing)
      const stay = mockData.stays.find((item) => Number(item.stay_id) === Number(stayId))
      if (!stay) throw new Error('Không tìm thấy lượt ở để tạo hóa đơn.')
      const room = mockData.rooms.find((item) => Number(item.room_id) === Number(stay.room_id)) || {}
      const type = mockData.roomTypes.find((item) => Number(item.room_type_id) === Number(room.room_type_id)) || {}
      const roomCharge = nightsBetween(stay.actual_check_in, stay.actual_check_out) * Number(type.price_per_night || 0)
      const serviceCharge = mockData.serviceUsages
        .filter((item) => Number(item.stay_id) === Number(stayId))
        .reduce((sum, item) => {
          const service = mockData.services.find((svc) => Number(svc.service_id) === Number(item.service_id)) || {}
          return sum + Number(service.price || 0) * Number(item.quantity || 0)
        }, 0)
      const invoice = { invoice_id: getNextId(mockData.invoices, 'invoice_id'), stay_id: Number(stayId), employee_id: employeeId, room_charge: roomCharge, service_charge: serviceCharge, total_amount: roomCharge + serviceCharge, payment_time: new Date().toISOString(), payment_method: paymentMethod, payment_status: 'Paid' }
      mockData.invoices.push(invoice)
      return invoiceView(invoice)
    }

    const existing = await sql.query`SELECT TOP 1 invoice_id FROM dbo.Invoices WHERE stay_id = ${stayId} AND invoice_status <> 'Cancelled' ORDER BY invoice_id DESC`
    if (existing.recordset[0]) {
      const invoices = await this.getInvoices()
      return invoices.find((item) => Number(item.invoice_id) === Number(existing.recordset[0].invoice_id))
    }

    const result = await sql.query`EXEC dbo.sp_CheckOutStay @StayId = ${stayId}, @UserId = ${employeeId || null}, @PaymentMethod = ${paymentMethod}`
    const invoiceId = result.recordset[0]?.invoice_id
    const invoices = await this.getInvoices()
    return invoices.find((item) => Number(item.invoice_id) === Number(invoiceId)) || null
  }
}

export default new InvoiceDao()
