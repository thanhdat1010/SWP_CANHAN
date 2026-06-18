import { sql, isDbConnected } from '../config/db.js'
import { mockData, getNextId } from '../data/mockData.js'

function customerCode() {
  return `CUS${Date.now()}`.slice(0, 30)
}

class CustomerDao {
  async list(search = '') {
    const keyword = `%${search}%`
    if (!isDbConnected()) {
      return mockData.customers
        .filter((c) => !search || [c.full_name, c.phone, c.email, c.identity_card].some((v) => String(v || '').toLowerCase().includes(search.toLowerCase())))
        .sort((a, b) => Number(b.customer_id) - Number(a.customer_id))
    }
    const result = await sql.query`
      SELECT
        customer_id,
        user_id AS account_id,
        full_name,
        identity_card,
        phone,
        email,
        gender,
        dob,
        address,
        avatar_url AS avatar,
        loyalty_level,
        status
      FROM dbo.Customers
      WHERE status <> 'Deleted'
        AND (${search} = '' OR full_name LIKE ${keyword} OR phone LIKE ${keyword} OR email LIKE ${keyword} OR identity_card LIKE ${keyword})
      ORDER BY customer_id DESC
    `
    return result.recordset
  }

  async create(payload) {
    const { full_name, identity_card, phone, email, gender = '', dob = null, address = '' } = payload
    if (!full_name || !phone) throw new Error('Họ tên và số điện thoại là bắt buộc.')
    if (!isDbConnected()) {
      const customer = { customer_id: getNextId(mockData.customers, 'customer_id'), full_name, identity_card, phone, email, gender, dob, address, account_id: null, avatar: '' }
      mockData.customers.push(customer)
      return customer
    }
    const result = await sql.query`
      INSERT INTO dbo.Customers (customer_code, full_name, identity_card, phone, email, gender, dob, address, status)
      OUTPUT INSERTED.customer_id, INSERTED.user_id AS account_id, INSERTED.full_name, INSERTED.identity_card, INSERTED.phone, INSERTED.email, INSERTED.gender, INSERTED.dob, INSERTED.address
      VALUES (${customerCode()}, ${full_name}, ${identity_card || null}, ${phone}, ${email || null}, ${gender || null}, ${dob || null}, ${address || null}, 'Active')
    `
    return result.recordset[0]
  }

  async update(id, payload) {
    const { full_name, identity_card, phone, email, gender = '', dob = null, address = '' } = payload
    if (!full_name || !phone) throw new Error('Họ tên và số điện thoại là bắt buộc.')
    if (!isDbConnected()) {
      const customer = mockData.customers.find((c) => Number(c.customer_id) === Number(id))
      if (!customer) return null
      Object.assign(customer, { full_name, identity_card, phone, email, gender, dob, address })
      return customer
    }
    await sql.query`
      UPDATE dbo.Customers
      SET full_name = ${full_name}, identity_card = ${identity_card || null}, phone = ${phone}, email = ${email || null}, gender = ${gender || null}, dob = ${dob || null}, address = ${address || null}, updated_at = SYSUTCDATETIME()
      WHERE customer_id = ${id}
    `
    const rows = await this.list('')
    return rows.find((c) => Number(c.customer_id) === Number(id)) || null
  }

  async remove(id) {
    if (!isDbConnected()) {
      const index = mockData.customers.findIndex((c) => Number(c.customer_id) === Number(id))
      if (index < 0) return false
      mockData.customers.splice(index, 1)
      return true
    }
    const result = await sql.query`UPDATE dbo.Customers SET status = 'Deleted', updated_at = SYSUTCDATETIME() WHERE customer_id = ${id}`
    return result.rowsAffected?.[0] > 0
  }

  async bookingHistory(id) {
    if (!isDbConnected()) {
      return mockData.bookings.filter((b) => Number(b.customer_id) === Number(id))
    }
    const result = await sql.query`
      SELECT b.booking_id, b.check_in_date AS expected_check_in, b.check_out_date AS expected_check_out, b.booking_status AS status, r.room_number, rt.type_name
      FROM dbo.Bookings b
      JOIN dbo.Rooms r ON r.room_id = b.room_id
      JOIN dbo.RoomTypes rt ON rt.room_type_id = r.room_type_id
      WHERE b.customer_id = ${id}
      ORDER BY b.booking_id DESC
    `
    return result.recordset
  }
}

export default new CustomerDao()
