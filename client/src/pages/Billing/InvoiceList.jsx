import { useEffect, useState } from 'react'
import { getInvoices } from '../../api/invoiceApi'
import formatCurrency from '../utils/formatCurrency'
import formatDate from '../utils/formatDate'

export default function InvoiceList() {
  const [invoices, setInvoices] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const res = await getInvoices()
        setInvoices(res.data || [])
      } catch (err) {
        setError(err?.response?.data?.message || 'Không thể tải hóa đơn.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  return (
    <>
      <div className="page-header">
        <div>
          <span className="eyebrow">Billing</span>
          <h1>Hóa đơn thanh toán</h1>
          <p>Hóa đơn được tạo khi lễ tân check-out. Tổng tiền = tiền phòng + tiền dịch vụ phát sinh.</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="table-wrap" style={{ marginTop: 16 }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Mã HĐ</th>
              <th>Booking</th>
              <th>Khách</th>
              <th>Phòng</th>
              <th>Tiền phòng</th>
              <th>Dịch vụ</th>
              <th>Tổng cộng</th>
              <th>Thanh toán</th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan="8" className="empty-state">Đang tải...</td></tr>}
            {!loading && invoices.length === 0 && <tr><td colSpan="8" className="empty-state">Chưa có hóa đơn. Hãy check-out một đơn đặt phòng để tạo hóa đơn.</td></tr>}
            {invoices.map((item) => (
              <tr key={item.invoice_id}>
                <td>#{item.invoice_id}</td>
                <td>#{item.booking_id || '—'}</td>
                <td><b>{item.guest_name}</b></td>
                <td>{item.room_number}</td>
                <td>{formatCurrency(item.room_charge)}</td>
                <td>{formatCurrency(item.service_charge)}</td>
                <td><b>{formatCurrency(item.total_amount)}</b></td>
                <td>{formatDate(item.payment_time)}<br /><span className={`badge badge-${item.status || 'Paid'}`}>{item.status || 'Paid'}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
