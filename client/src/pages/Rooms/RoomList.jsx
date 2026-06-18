import { useEffect, useMemo, useState } from 'react'
import { createRoom, deleteRoom, getRoomTypes, getRooms, updateRoom, updateRoomStatus } from '../../api/roomApi'
import formatCurrency from '../utils/formatCurrency'
import { applyCardTilt, getRoomVisual, resetCardTilt } from '../utils/roomVisuals'

const statusOptions = ['Available', 'Booked', 'Occupied', 'Dirty', 'Maintenance']
const emptyForm = { room_number: '', room_type_id: '', status: 'Available', floor: 1 }
const PAGE_SIZE = 8

export default function RoomList() {
  const [rooms, setRooms] = useState([])
  const [types, setTypes] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editing, setEditing] = useState(null)
  const [detailRoom, setDetailRoom] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [keyword, setKeyword] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [typeFilter, setTypeFilter] = useState('All')
  const [page, setPage] = useState(1)

  async function load() {
    setLoading(true)
    try {
      const [roomRes, typeRes] = await Promise.all([getRooms(), getRoomTypes()])
      setRooms(roomRes.data || [])
      setTypes(typeRes.data || [])
      if (!form.room_type_id && typeRes.data?.[0]) {
        setForm((prev) => ({ ...prev, room_type_id: typeRes.data[0].room_type_id }))
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Không thể tải danh sách phòng.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])
  useEffect(() => { setPage(1) }, [keyword, statusFilter, typeFilter])

  const filteredRooms = useMemo(() => {
    const q = keyword.trim().toLowerCase()
    return rooms.filter((room) => {
      const matchKeyword = !q || [room.room_number, room.type_name, room.status, room.floor]
        .some((value) => String(value || '').toLowerCase().includes(q))
      const matchStatus = statusFilter === 'All' || room.status === statusFilter
      const matchType = typeFilter === 'All' || String(room.room_type_id) === String(typeFilter)
      return matchKeyword && matchStatus && matchType
    })
  }, [rooms, keyword, statusFilter, typeFilter])

  const totalPages = Math.max(1, Math.ceil(filteredRooms.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const paginatedRooms = filteredRooms.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    try {
      if (editing) {
        await updateRoom(editing.room_id, form)
        setMessage('Cập nhật phòng thành công.')
      } else {
        await createRoom(form)
        setMessage('Thêm phòng thành công.')
      }
      setForm(types[0] ? { ...emptyForm, room_type_id: types[0].room_type_id } : emptyForm)
      setEditing(null)
      load()
    } catch (err) {
      setError(err?.response?.data?.message || 'Lưu phòng thất bại.')
    }
  }

  function startEdit(room) {
    setEditing(room)
    setForm({ room_number: room.room_number, room_type_id: room.room_type_id, status: room.status, floor: room.floor || 1 })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function changeStatus(room, status) {
    try {
      await updateRoomStatus(room.room_id, status)
      setMessage(`Đã cập nhật phòng ${room.room_number} sang ${status}.`)
      load()
    } catch (err) {
      setError(err?.response?.data?.message || 'Không thể cập nhật trạng thái.')
    }
  }

  async function removeRoom(room) {
    if (!window.confirm(`Xóa phòng ${room.room_number}?`)) return
    try {
      await deleteRoom(room.room_id)
      setMessage('Xóa phòng thành công.')
      load()
    } catch (err) {
      setError(err?.response?.data?.message || 'Không thể xóa phòng đang có dữ liệu liên quan.')
    }
  }

  const roomSummary = statusOptions.map((status) => ({
    status,
    total: rooms.filter((room) => room.status === status).length,
  }))

  return (
    <>
      <div className="page-header animate-slide-in">
        <div>
          <span className="eyebrow">Luxury Room Management</span>
          <h1>Quản lý phòng</h1>
          <p>Thêm phòng, chỉnh loại phòng, tìm kiếm, lọc trạng thái và phân trang danh sách phòng với giao diện 3D cao cấp.</p>
        </div>
      </div>

      {(message || error) && (
        <div className="toast-stack">
          {error && <div className="toast toast-error">⚠️ {error}</div>}
          {message && !error && <div className="toast toast-success">✅ {message}</div>}
        </div>
      )}

      <section className="status-strip animate-fade-in">
        {roomSummary.map((item) => (
          <div className="status-pill" key={item.status}>
            <span className={`badge badge-${item.status}`}>{item.status}</span>
            <b>{item.total}</b>
          </div>
        ))}
      </section>

      <section className="grid grid-2" style={{ marginTop: 16 }}>
        <div className="form-card glass-card">
          <h2>{editing ? `Sửa phòng ${editing.room_number}` : 'Thêm phòng mới'}</h2>
          <p>Thông tin phòng được lưu vào bảng Room và liên kết RoomType.</p>
          <form className="form-grid" onSubmit={handleSubmit}>
            <div className="form-two">
              <div className="form-field"><label>Số phòng</label><input name="room_number" value={form.room_number} onChange={handleChange} required /></div>
              <div className="form-field"><label>Tầng</label><input type="number" min="1" name="floor" value={form.floor} onChange={handleChange} required /></div>
            </div>
            <div className="form-two">
              <div className="form-field">
                <label>Loại phòng</label>
                <select name="room_type_id" value={form.room_type_id} onChange={handleChange} required>
                  {types.map((type) => <option key={type.room_type_id} value={type.room_type_id}>{type.type_name}</option>)}
                </select>
              </div>
              <div className="form-field">
                <label>Trạng thái</label>
                <select name="status" value={form.status} onChange={handleChange}>{statusOptions.map((s) => <option key={s}>{s}</option>)}</select>
              </div>
            </div>
            <div className="action-row">
              <button className="btn btn-primary btn-shine" type="submit">{editing ? 'Cập nhật' : 'Thêm phòng'}</button>
              {editing && <button className="btn btn-secondary" type="button" onClick={() => { setEditing(null); setForm(types[0] ? { ...emptyForm, room_type_id: types[0].room_type_id } : emptyForm) }}>Hủy sửa</button>}
            </div>
          </form>
        </div>

        <div className="form-card glass-card">
          <h2>Tìm kiếm & lọc</h2>
          <p>Lọc nhanh theo số phòng, loại phòng, tầng hoặc trạng thái.</p>
          <div className="form-grid">
            <div className="form-field"><label>Từ khóa</label><input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Ví dụ: 201, Suite, tầng 3" /></div>
            <div className="form-two">
              <div className="form-field"><label>Trạng thái</label><select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}><option value="All">Tất cả</option>{statusOptions.map((s) => <option key={s}>{s}</option>)}</select></div>
              <div className="form-field"><label>Loại phòng</label><select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}><option value="All">Tất cả</option>{types.map((type) => <option key={type.room_type_id} value={type.room_type_id}>{type.type_name}</option>)}</select></div>
            </div>
            <button className="btn btn-secondary" type="button" onClick={() => { setKeyword(''); setStatusFilter('All'); setTypeFilter('All') }}>Xóa bộ lọc</button>
          </div>
        </div>
      </section>

      <section className="room-grid luxury-room-grid" style={{ marginTop: 22 }}>
        {loading && Array.from({ length: 8 }).map((_, index) => <div className="room-card skeleton-card" key={index}><div className="skeleton-img" /><div className="skeleton-line" /><div className="skeleton-line short" /></div>)}
        {!loading && paginatedRooms.length === 0 && <div className="empty-state luxury-empty">🛏️<h3>Không tìm thấy phòng</h3><p>Hãy xóa bộ lọc hoặc thử từ khóa khác.</p></div>}
        {!loading && paginatedRooms.map((room) => {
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
                <p>Tầng {room.floor} • {room.capacity} khách • {formatCurrency(room.price_per_night)}/đêm</p>
                <div className="amenity-row">{visual.amenities.map((item) => <span key={item}>{item}</span>)}</div>
                <div className="form-field">
                  <select value={room.status} onChange={(e) => changeStatus(room, e.target.value)}>{statusOptions.map((s) => <option key={s}>{s}</option>)}</select>
                </div>
                <div className="room-actions">
                  <button className="btn btn-secondary" type="button" onClick={() => setDetailRoom(room)}>Xem chi tiết</button>
                  <button className="btn btn-secondary" type="button" onClick={() => startEdit(room)}>Sửa</button>
                  <button className="btn btn-danger" type="button" onClick={() => removeRoom(room)}>Xóa</button>
                </div>
              </div>
            </article>
          )
        })}
      </section>

      <div className="pagination-bar">
        <span>Hiển thị {paginatedRooms.length} / {filteredRooms.length} phòng</span>
        <div className="action-row">
          <button className="btn btn-secondary" disabled={currentPage === 1} onClick={() => setPage((prev) => Math.max(1, prev - 1))}>Trước</button>
          <span className="page-indicator">Trang {currentPage}/{totalPages}</span>
          <button className="btn btn-secondary" disabled={currentPage === totalPages} onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}>Sau</button>
        </div>
      </div>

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
            <p>{detailRoom.description || 'Phòng được thiết kế theo tiêu chuẩn khách sạn cao cấp, đầy đủ tiện nghi và phù hợp nhiều nhu cầu lưu trú.'}</p>
            <div className="amenity-row">{getRoomVisual(detailRoom.type_name).amenities.map((item) => <span key={item}>{item}</span>)}</div>
          </div>
        </div>
      )}
    </>
  )
}
