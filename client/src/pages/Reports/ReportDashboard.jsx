import { useEffect, useState } from 'react'
import { getOccupancyReport, getRevenueReport, getSummaryReport } from '../../api/reportApi'
import formatCurrency from '../utils/formatCurrency'

export default function ReportDashboard() {
  const [summary, setSummary] = useState(null)
  const [revenue, setRevenue] = useState([])
  const [occupancy, setOccupancy] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const [s, r, o] = await Promise.all([getSummaryReport(), getRevenueReport(), getOccupancyReport()])
        setSummary(s.data)
        setRevenue(r.data || [])
        setOccupancy(o.data || [])
      } catch (err) {
        setError(err?.response?.data?.message || 'Không thể tải báo cáo.')
      }
    }
    load()
  }, [])

  const stats = [
    ['Tổng doanh thu', formatCurrency(summary?.totalRevenue), 'Từ hóa đơn đã thanh toán'],
    ['Công suất phòng', `${summary?.occupancyRate ?? 0}%`, 'Dựa trên phòng đang sử dụng'],
    ['Khách hàng', summary?.totalCustomers ?? 0, 'Hồ sơ trong database'],
    ['Dịch vụ', summary?.totalServices ?? 0, 'Danh mục đang cung cấp'],
  ]

  return (
    <>
      <div className="page-header">
        <div>
          <span className="eyebrow">Analytics</span>
          <h1>Báo cáo hệ thống</h1>
          <p>Theo dõi doanh thu, công suất phòng và trạng thái vận hành của khách sạn.</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <section className="stats-grid">
        {stats.map(([label, value, hint]) => <div className="stat-card" key={label}><span>{label}</span><strong>{value}</strong><em>{hint}</em></div>)}
      </section>

      <section className="grid grid-2">
        <div className="card">
          <span className="eyebrow">Room status</span>
          <h3>Tình trạng phòng</h3>
          <div className="grid" style={{ marginTop: 16 }}>
            {occupancy.map((item) => (
              <div key={item.status} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #eef2f7', paddingBottom: 10 }}>
                <span className={`badge badge-${item.status}`}>{item.status}</span>
                <b>{item.total}</b>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <span className="eyebrow">Revenue</span>
          <h3>Doanh thu theo tháng</h3>
          <div className="grid" style={{ marginTop: 16 }}>
            {revenue.length === 0 && <p style={{ color: '#64748b' }}>Chưa có dữ liệu doanh thu.</p>}
            {revenue.map((item) => (
              <div key={item.month} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #eef2f7', paddingBottom: 10 }}>
                <span>{item.month}</span>
                <b>{formatCurrency(item.revenue)}</b>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
