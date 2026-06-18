import { useEffect, useMemo, useState } from 'react'
import { createReservation } from '../../api/reservationApi'
import { getRoomTypes, searchAvailableRooms } from '../../api/roomApi'
import searchBg from '../../assets/search-room/dt.jpg'
import formatCurrency from '../utils/formatCurrency'
import { applyCardTilt, getRoomVisual, resetCardTilt } from '../utils/roomVisuals'

const today = new Date().toISOString().slice(0, 10)

export default function SearchRooms() {
  const [filters, setFilters] = useState({ checkInDate: today, checkOutDate: '', roomType: 'All' })
  const [roomTypes, setRoomTypes] = useState([])
  const [rooms, setRooms] = useState([])
  const [selectedRoom, setSelectedRoom] = useState(null)
  const [detailRoom, setDetailRoom] = useState(null)
  const [guest, setGuest] = useState({ guestFullName: '', phone: '', email: '', citizenId: '' })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    async function loadTypes() {
      try {
        const res = await getRoomTypes()
        setRoomTypes(res.data || [])
      } catch {
        setRoomTypes([])
      }
    }
    loadTypes()
  }, [])

  const nights = useMemo(() => {
    const start = new Date(filters.checkInDate)
    const end = new Date(filters.checkOutDate)
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start >= end) return 0
    return Math.max(1, Math.ceil((end - start) / 86400000))
  }, [filters])

  const handleFilterChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value })
  const handleGuestChange = (e) => setGuest({ ...guest, [e.target.name]: e.target.value })

  async function handleSearch(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    setRooms([])
    if (!filters.checkInDate || !filters.checkOutDate) return setError('Vui lòng nhập ngày nhận và ngày trả phòng.')
    if (new Date(filters.checkInDate) >= new Date(filters.checkOutDate)) return setError('Ngày trả phải lớn hơn ngày nhận ít nhất 1 ngày.')

    setLoading(true)
    try {
      const res = await searchAvailableRooms(filters)
      setRooms(res.data || [])
      setMessage(res.message || `Tìm thấy ${res.count || 0} phòng phù hợp.`)
    } catch (err) {
      setError(err?.response?.data?.message || 'Không thể tìm phòng trống.')
    } finally {
      setLoading(false)
    }
  }

  async function handleBook(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    if (!selectedRoom) return

    try {
      const res = await createReservation({
        room_id: selectedRoom.room_id,
        checkInDate: filters.checkInDate,
        checkOutDate: filters.checkOutDate,
        ...guest,
      })
      setSelectedRoom(null)
      setGuest({ guestFullName: '', phone: '', email: '', citizenId: '' })
      setMessage(res.message || 'Đặt phòng thành công.')
      setRooms((items) => items.filter((item) => Number(item.room_id) !== Number(selectedRoom.room_id)))
    } catch (err) {
      setError(err?.response?.data?.message || 'Đặt phòng thất bại.')
    }
  }

  return (
    <>
      <div className="page-header animate-slide-in">
        <div>
          <span className="eyebrow">Luxury Reservation</span>
          <h1>Đặt phòng khách sạn</h1>
          <p>Tìm phòng trống theo ngày nhận, ngày trả và loại phòng. Khi đặt thành công, đơn sẽ được lưu vào database Booking.</p>
        </div>
      </div>

      {(message || error) && (
        <div className="toast-stack">
          {error && <div className="toast toast-error">⚠️ {error}</div>}
          {message && !error && <div className="toast toast-success">✅ {message}</div>}
        </div>
      )}

      <section className="search-section animate-fade-in">
        <div className="search-visual parallax-panel" style={{ '--search-bg': `url(${searchBg})` }}>
          <div className="glass-caption">
            <span>5★ Hotel Experience</span>
            <b>Đặt phòng nhanh, chính xác, sang trọng</b>
          </div>
        </div>
        <div className="form-card glass-card">
          <h2>Kiểm tra phòng trống</h2>
          <p>Chọn thời gian lưu trú để hệ thống loại bỏ các phòng đã bị đặt trùng lịch.</p>
          <form className="form-grid" onSubmit={handleSearch}>
            <div className="form-two">
              <div className="form-field">
                <label>Ngày nhận</label>
                <input type="date" name="checkInDate" value={filters.checkInDate} onChange={handleFilterChange} min={today} />
              </div>
              <div className="form-field">
                <label>Ngày trả</label>
                <input type="date" name="checkOutDate" value={filters.checkOutDate} onChange={handleFilterChange} min={filters.checkInDate || today} />
              </div>
            </div>
            <div className="form-field">
              <label>Loại phòng</label>
              <select name="roomType" value={filters.roomType} onChange={handleFilterChange}>
                <option value="All">Tất cả loại phòng</option>
                {roomTypes.map((type) => <option key={type.room_type_id} value={type.type_name}>{type.type_name}</option>)}
              </select>
            </div>
            <button className="btn btn-primary btn-shine" disabled={loading} type="submit">{loading ? 'Đang tìm...' : 'Tìm phòng'}</button>
          </form>
        </div>
      </section>

      <div style={{ marginTop: 24 }} className="room-grid luxury-room-grid">
        {loading && Array.from({ length: 4 }).map((_, index) => <div className="room-card skeleton-card" key={index}><div className="skeleton-img" /><div className="skeleton-line" /><div className="skeleton-line short" /></div>)}
        {!loading && rooms.map((room) => {
          const visual = getRoomVisual(room.type_name)
          return (
            <article className="room-card room-card-3d" key={room.room_id} onMouseMove={applyCardTilt} onMouseLeave={resetCardTilt}>
              <div className="room-media">
                <img src={visual.image} alt={visual.name} loading="lazy" />
                <div className="room-number">Phòng {room.room_number}</div>
                <span className={`badge badge-${room.status}`}>{room.status}</span>
              </div>
              <div className="room-body">
                <h3>{visual.name}</h3>
                <p>{room.description || 'Phòng tiện nghi, sạch đẹp, phù hợp nghỉ dưỡng và công tác.'}</p>
                <p><b>{formatCurrency(room.price_per_night)}</b> / đêm • {room.capacity} khách</p>
                <div className="amenity-row">{visual.amenities.map((item) => <span key={item}>{item}</span>)}</div>
                <div className="room-actions">
                  <button className="btn btn-secondary" type="button" onClick={() => setDetailRoom(room)}>Xem chi tiết</button>
                  <button className="btn btn-primary btn-shine" type="button" onClick={() => setSelectedRoom(room)}>Đặt phòng</button>
                </div>
              </div>
            </article>
          )
        })}
      </div>

      {rooms.length === 0 && message && !error && !loading && (
        <div className="empty-state luxury-empty">🛏️<h3>Không có phòng phù hợp</h3><p>Hãy thử đổi ngày lưu trú hoặc chọn loại phòng khác.</p></div>
      )}

      {detailRoom && (
        <div className="modal-backdrop">
          <div className="modal-box modal-luxury">
            <div className="modal-head">
              <div>
                <span className="eyebrow">Room details</span>
                <h2>Phòng {detailRoom.room_number} - {getRoomVisual(detailRoom.type_name).name}</h2>
                <p style={{ color: '#64748b' }}>{formatCurrency(detailRoom.price_per_night)} / đêm • {detailRoom.capacity} khách</p>
              </div>
              <button className="btn btn-ghost" type="button" onClick={() => setDetailRoom(null)}>✕</button>
            </div>
            <img className="modal-room-img" src={getRoomVisual(detailRoom.type_name).image} alt={detailRoom.type_name} />
            <p>{detailRoom.description || 'Không gian sang trọng, đầy đủ tiện nghi, phù hợp cho kỳ nghỉ cao cấp.'}</p>
            <div className="amenity-row">{getRoomVisual(detailRoom.type_name).amenities.map((item) => <span key={item}>{item}</span>)}</div>
            <button className="btn btn-primary w-full" type="button" onClick={() => { setSelectedRoom(detailRoom); setDetailRoom(null) }}>Đặt phòng này</button>
          </div>
        </div>
      )}

      {selectedRoom && (
        <div className="modal-backdrop">
          <div className="modal-box modal-luxury">
            <div className="modal-head">
              <div>
                <span className="eyebrow">Confirm booking</span>
                <h2>Phòng {selectedRoom.room_number} - {getRoomVisual(selectedRoom.type_name).name}</h2>
                <p style={{ color: '#64748b' }}>{nights} đêm • Dự kiến {formatCurrency(Number(selectedRoom.price_per_night) * nights)}</p>
              </div>
              <button className="btn btn-ghost" type="button" onClick={() => setSelectedRoom(null)}>✕</button>
            </div>
            <form className="form-grid" onSubmit={handleBook}>
              <div className="form-two">
                <div className="form-field"><label>Họ tên khách</label><input name="guestFullName" value={guest.guestFullName} onChange={handleGuestChange} placeholder="Có thể bỏ trống nếu là tài khoản khách" /></div>
                <div className="form-field"><label>Số điện thoại</label><input name="phone" value={guest.phone} onChange={handleGuestChange} placeholder="Số điện thoại" /></div>
              </div>
              <div className="form-two">
                <div className="form-field"><label>Email</label><input name="email" value={guest.email} onChange={handleGuestChange} placeholder="email@example.com" /></div>
                <div className="form-field"><label>CCCD / Passport</label><input name="citizenId" value={guest.citizenId} onChange={handleGuestChange} placeholder="Số giấy tờ" /></div>
              </div>
              <button className="btn btn-primary btn-shine w-full" type="submit">Xác nhận đặt phòng</button>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
