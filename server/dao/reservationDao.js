import { sql, isDbConnected } from '../config/db.js'
import { mockData, getNextId } from '../data/mockData.js'

function toISODate(value) {
  if (!value) return ''
  return new Date(value).toISOString().slice(0, 10)
}

function nightsBetween(from, to) {
  const start = new Date(from)
  const end = new Date(to)
  return Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)))
}

function toLegacyStatus(status = '') {
  return String(status).replace('Checked-in', 'Checked_in').replace('Checked-out', 'Checked_out')
}

function toDbStatus(status = '') {
  return String(status).replace('Checked_in', 'Checked-in').replace('Checked_out', 'Checked-out')
}

function bookingView(booking) {
  const customer = mockData.customers.find((item) => Number(item.customer_id) === Number(booking.customer_id)) || {}
  const room = mockData.rooms.find((item) => Number(item.room_id) === Number(booking.room_id)) || {}
  const type = mockData.roomTypes.find((item) => Number(item.room_type_id) === Number(room.room_type_id)) || {}
  const nights = nightsBetween(booking.expected_check_in, booking.expected_check_out)
  return {
    booking_id: booking.booking_id,
    customer_id: booking.customer_id,
    guest_name: customer.full_name,
    guest_phone: customer.phone,
    guest_email: customer.email,
    room_id: booking.room_id,
    room_number: room.room_number,
    type_name: type.type_name,
    price_per_night: type.price_per_night,
    booking_date: booking.booking_date,
    expected_check_in: toISODate(booking.expected_check_in),
    expected_check_out: toISODate(booking.expected_check_out),
    nights,
    estimated_total: nights * Number(type.price_per_night || 0),
    status: toLegacyStatus(booking.status),
  }
}

class ReservationDao {
  async getReservations(accountId = null, role = '') {
    if (!isDbConnected()) {
      let bookings = mockData.bookings
      if (String(role).toLowerCase() === 'customer') {
        const customer = mockData.customers.find((item) => Number(item.account_id) === Number(accountId))
        bookings = customer ? bookings.filter((item) => Number(item.customer_id) === Number(customer.customer_id)) : []
      }
      return bookings.map(bookingView).sort((a, b) => Number(b.booking_id) - Number(a.booking_id))
    }

    const isCustomer = String(role).toLowerCase() === 'customer'
    const result = await sql.query`
      SELECT
        b.booking_id,
        b.customer_id,
        c.full_name AS guest_name,
        c.phone AS guest_phone,
        c.email AS guest_email,
        b.room_id,
        r.room_number,
        rt.type_name,
        b.room_price AS price_per_night,
        b.created_at AS booking_date,
        b.check_in_date AS expected_check_in,
        b.check_out_date AS expected_check_out,
        DATEDIFF(DAY, b.check_in_date, b.check_out_date) AS nights,
        b.estimated_total,
        CASE b.booking_status WHEN 'Checked-in' THEN 'Checked_in' WHEN 'Checked-out' THEN 'Checked_out' ELSE b.booking_status END AS status
      FROM dbo.Bookings b
      LEFT JOIN dbo.Customers c ON c.customer_id = b.customer_id
      LEFT JOIN dbo.Rooms r ON r.room_id = b.room_id
      LEFT JOIN dbo.RoomTypes rt ON rt.room_type_id = r.room_type_id
      WHERE (${isCustomer ? 1 : 0} = 0 OR c.user_id = ${accountId})
      ORDER BY b.booking_id DESC
    `
    return result.recordset
  }

  async getBookingById(bookingId) {
    if (!isDbConnected()) {
      const booking = mockData.bookings.find((item) => Number(item.booking_id) === Number(bookingId))
      return booking ? bookingView(booking) : null
    }

    const result = await sql.query`
      SELECT TOP 1
        b.booking_id,
        b.customer_id,
        c.full_name AS guest_name,
        c.phone AS guest_phone,
        c.email AS guest_email,
        b.room_id,
        r.room_number,
        rt.type_name,
        b.room_price AS price_per_night,
        b.created_at AS booking_date,
        b.check_in_date AS expected_check_in,
        b.check_out_date AS expected_check_out,
        DATEDIFF(DAY, b.check_in_date, b.check_out_date) AS nights,
        b.estimated_total,
        CASE b.booking_status WHEN 'Checked-in' THEN 'Checked_in' WHEN 'Checked-out' THEN 'Checked_out' ELSE b.booking_status END AS status
      FROM dbo.Bookings b
      LEFT JOIN dbo.Customers c ON c.customer_id = b.customer_id
      LEFT JOIN dbo.Rooms r ON r.room_id = b.room_id
      LEFT JOIN dbo.RoomTypes rt ON rt.room_type_id = r.room_type_id
      WHERE b.booking_id = ${bookingId}
    `
    return result.recordset[0] || null
  }

  async resolveCustomer(accountId, payload) {
    const fullName = payload.guestFullName || payload.full_name || payload.fullName || 'Khách hàng'
    const phone = payload.phone || payload.guestPhone || '0000000000'
    const email = payload.email || payload.guestEmail || `guest${Date.now()}@hotel.local`
    const citizenId = payload.citizenId || payload.identity_card || payload.identityCard || `CUS${Date.now()}`.slice(0, 30)

    if (!isDbConnected()) {
      if (accountId) {
        const byAccount = mockData.customers.find((item) => Number(item.account_id) === Number(accountId))
        if (byAccount) return byAccount.customer_id
      }
      const existing = mockData.customers.find((item) => item.identity_card === citizenId || item.email === email)
      if (existing) return existing.customer_id
      const customer = { customer_id: getNextId(mockData.customers, 'customer_id'), account_id: accountId || null, full_name: fullName, identity_card: citizenId, phone, email, gender: '', dob: '', address: '', avatar: '' }
      mockData.customers.push(customer)
      return customer.customer_id
    }

    if (accountId) {
      const byAccount = await sql.query`SELECT TOP 1 customer_id FROM dbo.Customers WHERE user_id = ${accountId} AND status <> 'Deleted'`
      if (byAccount.recordset[0]) return byAccount.recordset[0].customer_id
    }

    const existing = await sql.query`
      SELECT TOP 1 customer_id
      FROM dbo.Customers
      WHERE status <> 'Deleted' AND (identity_card = ${citizenId} OR email = ${email})
    `
    if (existing.recordset[0]) return existing.recordset[0].customer_id

    const inserted = await sql.query`
      INSERT INTO dbo.Customers (user_id, customer_code, full_name, identity_card, phone, email, gender, status)
      OUTPUT INSERTED.customer_id
      VALUES (${accountId || null}, ${`CUS${Date.now()}`.slice(0, 30)}, ${fullName}, ${citizenId}, ${phone}, ${email}, N'', 'Active')
    `
    return inserted.recordset[0].customer_id
  }

  async createReservation(payload, account = {}) {
    const roomId = Number(payload.room_id || payload.roomId)
    const checkIn = new Date(payload.checkInDate || payload.expected_check_in)
    const checkOut = new Date(payload.checkOutDate || payload.expected_check_out)

    if (!roomId || Number.isNaN(checkIn.getTime()) || Number.isNaN(checkOut.getTime()) || checkIn >= checkOut) {
      throw new Error('Dữ liệu đặt phòng không hợp lệ.')
    }

    if (!isDbConnected()) {
      const overlap = mockData.bookings.some((booking) => Number(booking.room_id) === roomId && String(booking.status).toLowerCase() !== 'cancelled' && new Date(booking.expected_check_in) < checkOut && new Date(booking.expected_check_out) > checkIn)
      if (overlap) throw new Error('Phòng đã có lịch đặt trong khoảng thời gian này.')
      const customerId = await this.resolveCustomer(account.id, payload)
      const booking = { booking_id: getNextId(mockData.bookings, 'booking_id'), customer_id: customerId, room_id: roomId, booking_date: new Date().toISOString(), expected_check_in: toISODate(checkIn), expected_check_out: toISODate(checkOut), status: 'Pending' }
      mockData.bookings.push(booking)
      const room = mockData.rooms.find((item) => Number(item.room_id) === roomId)
      if (room && room.status === 'Available') room.status = 'Booked'
      return bookingView(booking)
    }

    const customerId = await this.resolveCustomer(account.id, payload)
    const result = await sql.query`
      EXEC dbo.sp_CreateBooking
        @CustomerId = ${customerId},
        @RoomId = ${roomId},
        @CheckInDate = ${toISODate(checkIn)},
        @CheckOutDate = ${toISODate(checkOut)},
        @BookedByUserId = ${account.id || null},
        @PromotionCode = ${payload.promotionCode || null},
        @Note = ${payload.note || null}
    `
    const bookingId = result.recordset[0]?.booking_id
    return this.getBookingById(bookingId)
  }

  async updateStatus(bookingId, status) {
    if (!isDbConnected()) {
      const booking = mockData.bookings.find((item) => Number(item.booking_id) === Number(bookingId))
      if (!booking) return null
      booking.status = status
      return bookingView(booking)
    }

    await sql.query`UPDATE dbo.Bookings SET booking_status = ${toDbStatus(status)}, updated_at = SYSUTCDATETIME() WHERE booking_id = ${bookingId}`
    return this.getBookingById(bookingId)
  }

  async cancel(bookingId) {
    const booking = await this.updateStatus(bookingId, 'Cancelled')
    if (!booking) return null
    if (!isDbConnected()) {
      const hasActive = mockData.bookings.some((item) => Number(item.room_id) === Number(booking.room_id) && Number(item.booking_id) !== Number(bookingId) && !['Cancelled', 'Checked_out'].includes(item.status))
      const room = mockData.rooms.find((item) => Number(item.room_id) === Number(booking.room_id))
      if (room && !hasActive) room.status = 'Available'
      return booking
    }
    await sql.query`
      IF NOT EXISTS (SELECT 1 FROM dbo.Bookings WHERE room_id = ${booking.room_id} AND booking_id <> ${bookingId} AND booking_status IN ('Pending','Confirmed','Checked-in'))
      UPDATE dbo.Rooms SET status = 'Available', updated_at = SYSUTCDATETIME() WHERE room_id = ${booking.room_id} AND status = 'Booked'
    `
    return booking
  }

  async checkIn(bookingId, userId = null) {
    const booking = await this.getBookingById(bookingId)
    if (!booking) return null

    if (!isDbConnected()) {
      const existingStay = mockData.stays.find((item) => Number(item.booking_id) === Number(bookingId) && item.status === 'Active')
      if (!existingStay) mockData.stays.push({ stay_id: getNextId(mockData.stays, 'stay_id'), booking_id: Number(bookingId), customer_id: booking.customer_id, room_id: booking.room_id, actual_check_in: new Date().toISOString(), actual_check_out: null, status: 'Active' })
      await this.updateStatus(bookingId, 'Checked_in')
      const room = mockData.rooms.find((item) => Number(item.room_id) === Number(booking.room_id))
      if (room) room.status = 'Occupied'
      return this.getBookingById(bookingId)
    }

    await sql.query`EXEC dbo.sp_CheckInBooking @BookingId = ${bookingId}, @UserId = ${userId}, @RegistrationNote = ${null}`
    return this.getBookingById(bookingId)
  }

  async checkOut(bookingId, userId = null, paymentMethod = 'Cash') {
    const booking = await this.getBookingById(bookingId)
    if (!booking) return null

    if (!isDbConnected()) {
      let stay = mockData.stays.find((item) => Number(item.booking_id) === Number(bookingId))
      if (!stay) {
        stay = { stay_id: getNextId(mockData.stays, 'stay_id'), booking_id: Number(bookingId), customer_id: booking.customer_id, room_id: booking.room_id, actual_check_in: booking.expected_check_in, actual_check_out: null, status: 'Active' }
        mockData.stays.push(stay)
      }
      stay.actual_check_out = new Date().toISOString()
      stay.status = 'Completed'
      await this.updateStatus(bookingId, 'Checked_out')
      const room = mockData.rooms.find((item) => Number(item.room_id) === Number(booking.room_id))
      if (room) room.status = 'Dirty'
      return { booking: await this.getBookingById(bookingId), stay }
    }

    const stayResult = await sql.query`SELECT TOP 1 stay_id FROM dbo.Stays WHERE booking_id = ${bookingId} AND stay_status = 'Active' ORDER BY stay_id DESC`
    let stayId = stayResult.recordset[0]?.stay_id
    if (!stayId) {
      const inserted = await sql.query`
        INSERT INTO dbo.Stays (stay_code, booking_id, customer_id, room_id, checked_in_by, actual_check_in, stay_status)
        OUTPUT INSERTED.stay_id
        VALUES (${`ST${Date.now()}`.slice(0, 30)}, ${bookingId}, ${booking.customer_id}, ${booking.room_id}, ${userId || null}, ${booking.expected_check_in}, 'Active')
      `
      stayId = inserted.recordset[0].stay_id
    }

    const result = await sql.query`EXEC dbo.sp_CheckOutStay @StayId = ${stayId}, @UserId = ${userId}, @PaymentMethod = ${paymentMethod}`
    const invoice = result.recordset[0]
    return { booking: await this.getBookingById(bookingId), stay_id: stayId, invoice }
  }
}

export default new ReservationDao()
