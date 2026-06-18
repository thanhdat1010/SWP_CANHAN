import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getSummaryReport } from '../../api/reportApi'
import hero from '../../assets/dashboard/about-1.jpg'
import formatCurrency from '../utils/formatCurrency'
import roomVisuals from '../utils/roomVisuals'

const recentActivities = [
  ['Nguyễn Thị Lan', 'Check-in phòng 501', '2 phút trước'],
  ['Trần Văn Nam', 'Đặt phòng Deluxe Room', '15 phút trước'],
  ['Lê Minh Hoàng', 'Thanh toán hóa đơn #HD20260531', '1 giờ trước'],
  ['Phạm Thị Hương', 'Check-out phòng 302', '2 giờ trước'],
]

export default function Dashboard() {
  const [summary, setSummary] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const res = await getSummaryReport()
        setSummary(res.data)
      } catch (err) {
        setError(err?.response?.data?.message || 'Không thể tải dữ liệu tổng quan.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const totalRooms = Number(summary?.totalRooms || 0)
  const roomStatus = [
    ['Phòng trống', Number(summary?.availableRooms || 0), 'Available'],
    ['Đang thuê', Number(summary?.occupiedRooms || 0), 'Occupied'],
    ['Đã đặt', Number(summary?.bookedRooms || 0), 'Booked'],
    ['Bảo trì', Number(summary?.maintenanceRooms || 0), 'Maintenance'],
  ]

  const stats = [
    ['🏨', 'Tổng số phòng', totalRooms, `${summary?.availableRooms ?? 0} phòng trống`],
    ['🛎️', 'Phòng trống', summary?.availableRooms ?? 0, 'Sẵn sàng đặt'],
    ['📅', 'Phòng đã đặt', summary?.bookedRooms ?? 0, `${summary?.pendingBookings ?? 0} đơn chờ`],
    ['🛠️', 'Phòng bảo trì', summary?.maintenanceRooms ?? 0, 'Đang khóa đặt phòng'],
    ['👥', 'Khách lưu trú', summary?.activeStays ?? 0, 'Stay đang hoạt động'],
    ['💰', 'Doanh thu', formatCurrency(summary?.totalRevenue ?? 0), 'Hóa đơn đã thanh toán'],
  ]

  return (
    <>
      <section className="hero-card luxury-hero animate-fade-in" style={{ '--hero-bg': `url(${hero})` }}>
        <div>
          <span className="eyebrow">♕ Hệ thống quản lý khách sạn</span>
          <h2>Quản lý đặt phòng khách sạn chuyên nghiệp</h2>
          <p>Đặt phòng, check-in, dịch vụ, thanh toán và báo cáo được kết nối trực tiếp với SQL Server trong một giao diện khách sạn 5 sao.</p>
          <div className="hero-actions">
            <Link className="btn btn-primary btn-shine" to="/dashboard/search-rooms">Đặt phòng ngay</Link>
            <Link className="btn btn-secondary" to="/dashboard/rooms">Xem tình trạng phòng</Link>
          </div>
        </div>
      </section>

      {error && <div className="alert alert-error">{error}</div>}

      <section className="stats-grid stats-grid-6 animate-slide-in">
        {loading ? Array.from({ length: 6 }).map((_, index) => <div className="stat-card skeleton-card" key={index}><div className="skeleton-line short" /><div className="skeleton-line" /></div>) : stats.map(([icon, label, value, hint]) => (
          <div className="stat-card stat-card-lux" key={label}>
            <div className="stat-icon">{icon}</div>
            <span>{label}</span>
            <strong>{value}</strong>
            <em>{hint}</em>
          </div>
        ))}
      </section>

      <section className="section-title-row">
        <div>
          <span className="eyebrow">Featured Rooms</span>
          <h2>Loại phòng nổi bật</h2>
        </div>
        <Link to="/dashboard/search-rooms">Xem tất cả phòng →</Link>
      </section>
      <section className="featured-room-strip">
        {roomVisuals.slice(0, 7).map((room) => (
          <article className="featured-room-card" key={room.key}>
            <img src={room.image} alt={room.name} loading="lazy" />
            <div>
              <h3>{room.name}</h3>
              <p>{room.amenities.slice(0, 3).join(' • ')}</p>
            </div>
          </article>
        ))}
      </section>

      <section className="grid grid-3" style={{ marginTop: 18 }}>
        <div className="card glass-card">
          <span className="eyebrow">Room Analytics</span>
          <h3>Thống kê trạng thái phòng</h3>
          <div className="chart-list">
            {roomStatus.map(([label, value, status]) => (
              <div className="chart-row" key={status}>
                <div className="chart-row-head"><span>{label}</span><b>{value}</b></div>
                <div className="progress-track"><span style={{ width: `${totalRooms ? Math.round((value / totalRooms) * 100) : 0}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
        <div className="card glass-card">
          <span className="eyebrow">Quick Actions</span>
          <h3>Quản lý nhanh</h3>
          <div className="quick-grid">
            <Link to="/dashboard/rooms">🏨<span>Phòng</span></Link>
            <Link to="/dashboard/customers">👥<span>Khách hàng</span></Link>
            <Link to="/dashboard/reservations">📅<span>Đặt phòng</span></Link>
            <Link to="/dashboard/services">🛎️<span>Dịch vụ</span></Link>
            <Link to="/dashboard/billing">💳<span>Thanh toán</span></Link>
            <Link to="/dashboard/reports">📊<span>Báo cáo</span></Link>
          </div>
        </div>
        <div className="card glass-card">
          <span className="eyebrow">Recent Activity</span>
          <h3>Hoạt động gần đây</h3>
          <div className="activity-list">
            {recentActivities.map(([name, action, time]) => (
              <div className="activity-item" key={`${name}-${action}`}>
                <div className="activity-avatar">{name.slice(0, 1)}</div>
                <div><b>{name}</b><span>{action}</span></div>
                <em>{time}</em>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid grid-3" style={{ marginTop: 18 }}>
        <div className="card">
          <span className="eyebrow">Reception</span>
          <h3>Check-in / Check-out</h3>
          <p style={{ color: '#64748b', lineHeight: 1.7 }}>Tự động cập nhật trạng thái phòng sang Occupied khi nhận phòng và Dirty sau khi trả phòng.</p>
          <Link className="btn btn-secondary" to="/dashboard/reservations">Mở lịch đặt</Link>
        </div>
        <div className="card">
          <span className="eyebrow">Service</span>
          <h3>Dịch vụ khách sạn</h3>
          <p style={{ color: '#64748b', lineHeight: 1.7 }}>Quản lý đồ ăn, đồ uống, giặt là và các phát sinh đưa vào hóa đơn.</p>
          <Link className="btn btn-secondary" to="/dashboard/services">Quản lý dịch vụ</Link>
        </div>
        <div className="card">
          <span className="eyebrow">Finance</span>
          <h3>Báo cáo doanh thu</h3>
          <p style={{ color: '#64748b', lineHeight: 1.7 }}>Theo dõi tổng doanh thu, công suất phòng và các trạng thái vận hành quan trọng.</p>
          <Link className="btn btn-secondary" to="/dashboard/reports">Xem báo cáo</Link>
        </div>
      </section>
    </>
  )
}
