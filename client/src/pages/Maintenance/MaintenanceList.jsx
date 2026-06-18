import { useEffect, useMemo, useState } from 'react'
import { getRooms, updateRoomStatus } from '../../api/roomApi'

const statusFlow = {
  Dirty: ['Cleaning', 'Maintenance'],
  Cleaning: ['Available', 'Maintenance'],
  Maintenance: ['Available'],
  Occupied: ['Dirty', 'Maintenance'],
  Available: ['Maintenance'],
}

export default function MaintenanceList() {
  const [rooms, setRooms] = useState([])
  const [statusFilter, setStatusFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function load() {
    setLoading(true)
    setError('')
    try {
      const res = await getRooms()
      setRooms(res.data || [])
    } catch (err) {
      setError(err?.response?.data?.message || 'Không thể tải danh sách phòng buồng phòng.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const housekeepingRooms = useMemo(() => {
    return rooms
      .filter((room) => ['Dirty', 'Cleaning', 'Maintenance', 'Available'].includes(room.status))
      .filter((room) => statusFilter === 'All' || room.status === statusFilter)
      .filter((room) => !search || String(room.room_number).includes(search) || String(room.type_name || '').toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => String(a.room_number).localeCompare(String(b.room_number), 'vi', { numeric: true }))
  }, [rooms, statusFilter, search])

  async function changeStatus(room, status) {
    setMessage('')
    setError('')
    try {
      const res = await updateRoomStatus(room.room_id, status)
      setMessage(res.message || `Đã chuyển phòng ${room.room_number} sang ${status}.`)
      await load()
    } catch (err) {
      setError(err?.response?.data?.message || 'Cập nhật trạng thái thất bại.')
    }
  }

  const summary = useMemo(() => ({
    dirty: rooms.filter((room) => room.status === 'Dirty').length,
    cleaning: rooms.filter((room) => room.status === 'Cleaning').length,
    maintenance: rooms.filter((room) => room.status === 'Maintenance').length,
    available: rooms.filter((room) => room.status === 'Available').length,
  }), [rooms])

  return (
    <>
      <div className="page-header">
        <div>
          <span className="eyebrow">Housekeeping</span>
          <h1>Buồng phòng & bảo trì</h1>
          <p>Quản lý phòng bẩn, phòng đang dọn và phòng bảo trì. Luồng chuẩn: Dirty → Cleaning → Available.</p>
        </div>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <section className="stat-grid">
        <div className="stat-card"><span>Phòng bẩn</span><strong>{summary.dirty}</strong><small>Dirty</small></div>
        <div className="stat-card"><span>Đang dọn</span><strong>{summary.cleaning}</strong><small>Cleaning</small></div>
        <div className="stat-card"><span>Bảo trì</span><strong>{summary.maintenance}</strong><small>Maintenance</small></div>
        <div className="stat-card"><span>Có thể bán</span><strong>{summary.available}</strong><small>Available</small></div>
      </section>

      <div className="toolbar" style={{ marginTop: 18 }}>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tìm phòng / loại phòng..." />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="All">Tất cả trạng thái</option>
          <option value="Dirty">Dirty</option>
          <option value="Cleaning">Cleaning</option>
          <option value="Maintenance">Maintenance</option>
          <option value="Available">Available</option>
        </select>
      </div>

      <div className="table-wrap" style={{ marginTop: 16 }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Phòng</th>
              <th>Loại phòng</th>
              <th>Tầng</th>
              <th>Trạng thái</th>
              <th>Luồng xử lý</th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan="5" className="empty-state">Đang tải danh sách buồng phòng...</td></tr>}
            {!loading && housekeepingRooms.length === 0 && <tr><td colSpan="5" className="empty-state">Không có phòng phù hợp.</td></tr>}
            {housekeepingRooms.map((room) => (
              <tr key={room.room_id}>
                <td><b>Phòng {room.room_number}</b></td>
                <td>{room.type_name || 'Room'}</td>
                <td>{room.floor}</td>
                <td><span className={`badge badge-${room.status}`}>{room.status}</span></td>
                <td>
                  <div className="action-row">
                    {(statusFlow[room.status] || ['Available']).map((status) => (
                      <button key={status} className="btn btn-secondary" type="button" onClick={() => changeStatus(room, status)}>
                        → {status}
                      </button>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
