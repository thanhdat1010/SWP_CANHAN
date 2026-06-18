import { useEffect, useState } from 'react'
import { getServiceOrders, updateServiceOrderStatus } from '../../api/serviceApi'
import formatCurrency from '../utils/formatCurrency'

const nextStatuses = {
  Ordered: ['Accepted', 'Cancelled'],
  Accepted: ['Preparing', 'Cancelled'],
  Preparing: ['Processing', 'Completed', 'Cancelled'],
  Processing: ['Completed', 'Cancelled'],
  Completed: [],
  Cancelled: [],
}

export default function ServiceOrder() {
  const [orders, setOrders] = useState([])
  const [filter, setFilter] = useState('All')
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function load() {
    setLoading(true)
    try {
      const res = await getServiceOrders()
      setOrders(res.data || [])
    } catch (err) {
      setError(err?.response?.data?.message || 'Không tải được đơn dịch vụ.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  async function updateStatus(order, status) {
    setMessage('')
    setError('')
    try {
      const res = await updateServiceOrderStatus(order.order_id || order.usage_id, status)
      setMessage(res.message || 'Cập nhật đơn dịch vụ thành công.')
      await load()
    } catch (err) {
      setError(err?.response?.data?.message || 'Cập nhật thất bại.')
    }
  }

  const filtered = filter === 'All' ? orders : orders.filter((order) => order.order_status === filter)

  return (
    <section className="card" style={{ marginTop: 22 }}>
      <div className="section-heading">
        <div>
          <span className="eyebrow">Kitchen / Service Workflow</span>
          <h2>Đơn dịch vụ đang xử lý</h2>
        </div>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="All">Tất cả</option>
          <option value="Ordered">Ordered</option>
          <option value="Accepted">Accepted</option>
          <option value="Preparing">Preparing</option>
          <option value="Processing">Processing</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Mã đơn</th>
              <th>Khách / Phòng</th>
              <th>Dịch vụ</th>
              <th>Số lượng</th>
              <th>Tổng tiền</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan="7" className="empty-state">Đang tải đơn dịch vụ...</td></tr>}
            {!loading && filtered.length === 0 && <tr><td colSpan="7" className="empty-state">Chưa có đơn dịch vụ.</td></tr>}
            {filtered.map((order) => (
              <tr key={order.order_id || order.usage_id}>
                <td>#{order.order_id || order.usage_id}</td>
                <td><b>{order.guest_name || 'Khách lưu trú'}</b><br /><span style={{ color: '#64748b' }}>Phòng {order.room_number || '-'}</span></td>
                <td>{order.service_name}</td>
                <td>{order.quantity}</td>
                <td>{formatCurrency(order.total_price)}</td>
                <td><span className={`badge badge-${order.order_status || 'Ordered'}`}>{order.order_status || 'Ordered'}</span></td>
                <td>
                  <div className="action-row">
                    {(nextStatuses[order.order_status || 'Ordered'] || []).map((status) => (
                      <button key={status} type="button" className="btn btn-secondary" onClick={() => updateStatus(order, status)}>→ {status}</button>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
