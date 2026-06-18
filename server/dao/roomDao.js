import { sql, isDbConnected } from '../config/db.js'
import { mockData, getNextId } from '../data/mockData.js'

function joinRoom(room) {
  const type = mockData.roomTypes.find((item) => Number(item.room_type_id) === Number(room.room_type_id)) || {}
  return {
    room_id: room.room_id,
    room_number: room.room_number,
    status: room.status,
    floor: room.floor || Number(String(room.room_number).charAt(0)) || 1,
    room_type_id: room.room_type_id,
    type_name: type.type_name,
    price_per_night: type.price_per_night,
    capacity: type.capacity,
    description: type.description,
    image_url: type.image_url || room.main_image_url,
  }
}

function hasDateOverlap(booking, checkIn, checkOut) {
  if (String(booking.status).toLowerCase() === 'cancelled') return false
  const bookingIn = new Date(booking.expected_check_in)
  const bookingOut = new Date(booking.expected_check_out)
  return bookingIn < checkOut && bookingOut > checkIn
}

class RoomDao {
  async getRoomTypes() {
    if (!isDbConnected()) return mockData.roomTypes

    const result = await sql.query`
      SELECT
        room_type_id,
        type_name,
        base_price AS price_per_night,
        capacity,
        bed_type,
        amenities,
        description,
        thumbnail_url AS image_url
      FROM dbo.RoomTypes
      WHERE is_active = 1
      ORDER BY base_price
    `
    return result.recordset
  }

  async getAllRooms() {
    if (!isDbConnected()) return mockData.rooms.map(joinRoom).sort((a, b) => String(a.room_number).localeCompare(String(b.room_number)))

    const result = await sql.query`
      SELECT
        r.room_id,
        r.room_number,
        r.status,
        r.floor_no AS floor,
        r.room_type_id,
        rt.type_name,
        ISNULL(r.current_price, rt.base_price) AS price_per_night,
        rt.capacity,
        rt.amenities,
        COALESCE(r.description, rt.description) AS description,
        COALESCE(r.main_image_url, rt.thumbnail_url) AS image_url
      FROM dbo.Rooms r
      LEFT JOIN dbo.RoomTypes rt ON r.room_type_id = rt.room_type_id
      WHERE r.is_active = 1
      ORDER BY TRY_CONVERT(INT, r.room_number), r.room_number
    `
    return result.recordset
  }

  async searchAvailableRoomsDao(checkIn, checkOut, roomType = 'All') {
    if (!isDbConnected()) {
      return mockData.rooms
        .filter((room) => !['Occupied', 'Dirty', 'Cleaning', 'Maintenance', 'OutOfService'].includes(room.status))
        .filter((room) => !mockData.bookings.some((booking) => Number(booking.room_id) === Number(room.room_id) && hasDateOverlap(booking, checkIn, checkOut)))
        .map(joinRoom)
        .filter((room) => roomType === 'All' || room.type_name === roomType)
        .sort((a, b) => `${a.type_name}-${a.room_number}`.localeCompare(`${b.type_name}-${b.room_number}`))
    }

    const result = await sql.query`
      SELECT
        r.room_id,
        r.room_number,
        r.status,
        r.floor_no AS floor,
        r.room_type_id,
        rt.type_name,
        ISNULL(r.current_price, rt.base_price) AS price_per_night,
        rt.capacity,
        rt.amenities,
        COALESCE(r.description, rt.description) AS description,
        COALESCE(r.main_image_url, rt.thumbnail_url) AS image_url
      FROM dbo.Rooms r
      LEFT JOIN dbo.RoomTypes rt ON r.room_type_id = rt.room_type_id
      WHERE r.is_active = 1
        AND r.status = 'Available'
        AND NOT EXISTS (
          SELECT 1
          FROM dbo.Bookings b
          WHERE b.room_id = r.room_id
            AND b.booking_status IN ('Pending','Confirmed','Checked-in')
            AND b.check_in_date < ${checkOut}
            AND b.check_out_date > ${checkIn}
        )
        AND (${roomType} = N'All' OR rt.type_name = ${roomType})
      ORDER BY rt.base_price, TRY_CONVERT(INT, r.room_number), r.room_number
    `
    return result.recordset
  }

  async createRoom(roomData) {
    const { room_number, room_type_id, status = 'Available', floor = 1, description = '' } = roomData
    if (!isDbConnected()) {
      const room = { room_id: getNextId(mockData.rooms, 'room_id'), room_number, room_type_id: Number(room_type_id), status, floor: Number(floor) }
      mockData.rooms.push(room)
      return joinRoom(room)
    }

    const priceResult = await sql.query`SELECT base_price FROM dbo.RoomTypes WHERE room_type_id = ${room_type_id}`
    const currentPrice = Number(priceResult.recordset[0]?.base_price || 0)
    const result = await sql.query`
      INSERT INTO dbo.Rooms (room_number, room_type_id, status, floor_no, current_price, description, is_active)
      OUTPUT INSERTED.room_id, INSERTED.room_number, INSERTED.status, INSERTED.floor_no AS floor, INSERTED.room_type_id
      VALUES (${room_number}, ${room_type_id}, ${status}, ${floor}, ${currentPrice}, ${description}, 1)
    `
    return result.recordset[0]
  }

  async updateRoom(roomId, roomData) {
    const { room_number, room_type_id, status, floor, description = '' } = roomData
    if (!isDbConnected()) {
      const room = mockData.rooms.find((item) => Number(item.room_id) === Number(roomId))
      if (!room) return null
      if (room_number !== undefined) room.room_number = room_number
      if (room_type_id !== undefined) room.room_type_id = Number(room_type_id)
      if (status !== undefined) room.status = status
      if (floor !== undefined) room.floor = Number(floor)
      return joinRoom(room)
    }

    await sql.query`
      UPDATE dbo.Rooms
      SET room_number = ${room_number}, room_type_id = ${room_type_id}, status = ${status}, floor_no = ${floor}, description = ${description}, updated_at = SYSUTCDATETIME()
      WHERE room_id = ${roomId}
    `
    const rooms = await this.getAllRooms()
    return rooms.find((room) => Number(room.room_id) === Number(roomId)) || null
  }

  async updateRoomStatus(roomId, status) {
    if (!isDbConnected()) {
      const room = mockData.rooms.find((item) => Number(item.room_id) === Number(roomId))
      if (!room) return null
      room.status = status
      return joinRoom(room)
    }

    await sql.query`UPDATE dbo.Rooms SET status = ${status}, updated_at = SYSUTCDATETIME() WHERE room_id = ${roomId}`
    const rooms = await this.getAllRooms()
    return rooms.find((room) => Number(room.room_id) === Number(roomId)) || null
  }

  async deleteRoom(roomId) {
    if (!isDbConnected()) {
      const index = mockData.rooms.findIndex((item) => Number(item.room_id) === Number(roomId))
      if (index < 0) return false
      mockData.rooms.splice(index, 1)
      return true
    }

    const result = await sql.query`UPDATE dbo.Rooms SET is_active = 0, status = 'OutOfService', updated_at = SYSUTCDATETIME() WHERE room_id = ${roomId}`
    return result.rowsAffected?.[0] > 0
  }
}

export default new RoomDao()
