import { useEffect, useState } from 'react'
import { cancelReservation, checkInReservation, checkOutReservation, getReservations } from '../../api/reservationApi'
import formatCurrency from '../utils/formatCurrency'
import formatDate from '../utils/formatDate'

export default function ReservationList() {
  const [reservations, setReservations] = useState([])
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  async function load() {
    setLoading(true)
    try {
      const res = await getReservations()
      setReservations(res.data || [])
    } catch (err) {
      setError(err?.response?.data?.message || 'Không thể tải danh sách đặt phòng.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  async function runAction(action, successMessage) {
    setError('')
    setMessage('')
    try {
      const res = await action()
      setMessage(res.message || successMessage)
      await load()
    } catch (err) {
      setError(err?.response?.data?.message || 'Thao tác thất bại.')
    }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <span className="eyebrow">Reservations</span>
          <h1>Lịch đặt phòng</h1>
          <p>Quản lý đơn đặt phòng: hủy, check-in và check-out. Khi check-out, hệ thống tạo hóa đơn và chuyển phòng sang Dirty.</p>
        </div>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="table-wrap" style={{ marginTop: 16 }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Mã</th>
              <th>Khách</th>
              <th>Phòng</th>
              <th>Ngày lưu trú</th>
              <th>Dự kiến</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan="7" className="empty-state">Đang tải...</td></tr>}
            {!loading && reservations.length === 0 && <tr><td colSpan="7" className="empty-state">Chưa có đơn đặt phòng.</td></tr>}
            {reservations.map((item) => (
              <tr key={item.booking_id}>
                <td>#{item.booking_id}</td>
                <td><b>{item.guest_name || 'Khách hàng'}</b><br /><span style={{ color: '#64748b' }}>{item.guest_phone || item.guest_email || ''}</span></td>
                <td>Phòng {item.room_number}<br /><span style={{ color: '#64748b' }}>{item.type_name}</span></td>
                <td>{formatDate(item.expected_check_in)} → {formatDate(item.expected_check_out)}<br /><span style={{ color: '#64748b' }}>{item.nights || 1} đêm</span></td>
                <td>{formatCurrency(item.estimated_total)}</td>
                <td><span className={`badge badge-${item.status}`}>{item.status}</span></td>
                <td>
                  <div className="action-row">
                    {!['Cancelled', 'Checked_in', 'Checked_out'].includes(item.status) && (
                      <button className="btn btn-danger" type="button" onClick={() => runAction(() => cancelReservation(item.booking_id), 'Đã hủy đơn.')}>Hủy</button>
                    )}
                    {!['Cancelled', 'Checked_in', 'Checked_out'].includes(item.status) && (
                      <button className="btn btn-success" type="button" onClick={() => runAction(() => checkInReservation(item.booking_id), 'Check-in thành công.')}>Check-in</button>
                    )}
                    {item.status === 'Checked_in' && (
                      <button className="btn btn-primary" type="button" onClick={() => runAction(() => checkOutReservation(item.booking_id), 'Check-out thành công.')}>Check-out</button>
                    )}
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
