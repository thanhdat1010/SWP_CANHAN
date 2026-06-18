import { useEffect, useState } from 'react'
import { createCustomer, deleteCustomer, getCustomerHistory, getCustomers, updateCustomer } from '../../api/customerApi'
import formatDate from '../utils/formatDate'

const emptyForm = { full_name: '', identity_card: '', phone: '', email: '', gender: '', dob: '', address: '' }

export default function CustomerList() {
  const [customers, setCustomers] = useState([])
  const [search, setSearch] = useState('')
  const [form, setForm] = useState(emptyForm)
  const [editing, setEditing] = useState(null)
  const [history, setHistory] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function load(keyword = search) {
    try {
      const res = await getCustomers(keyword)
      setCustomers(res.data || [])
    } catch (err) {
      setError(err?.response?.data?.message || 'Không thể tải khách hàng.')
    }
  }

  useEffect(() => { load('') }, [])
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    try {
      if (editing) {
        await updateCustomer(editing.customer_id, form)
        setMessage('Cập nhật khách hàng thành công.')
      } else {
        await createCustomer(form)
        setMessage('Thêm khách hàng thành công.')
      }
      setForm(emptyForm)
      setEditing(null)
      load()
    } catch (err) {
      setError(err?.response?.data?.message || 'Lưu khách hàng thất bại.')
    }
  }

  function startEdit(customer) {
    setEditing(customer)
    setForm({
      full_name: customer.full_name || '',
      identity_card: customer.identity_card || '',
      phone: customer.phone || '',
      email: customer.email || '',
      gender: customer.gender || '',
      dob: customer.dob ? String(customer.dob).slice(0, 10) : '',
      address: customer.address || '',
    })
  }

  async function remove(customer) {
    if (!window.confirm(`Xóa khách hàng ${customer.full_name}?`)) return
    try {
      await deleteCustomer(customer.customer_id)
      setMessage('Xóa khách hàng thành công.')
      load()
    } catch (err) {
      setError(err?.response?.data?.message || 'Không thể xóa khách hàng đã có lịch đặt phòng.')
    }
  }

  async function showHistory(customer) {
    try {
      const res = await getCustomerHistory(customer.customer_id)
      setHistory({ customer, rows: res.data || [] })
    } catch (err) {
      setError(err?.response?.data?.message || 'Không thể tải lịch sử đặt phòng.')
    }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <span className="eyebrow">Customer CRM</span>
          <h1>Quản lý khách hàng</h1>
          <p>Quản lý hồ sơ khách, thông tin liên hệ và lịch sử đặt phòng.</p>
        </div>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <section className="grid grid-2" style={{ marginTop: 16 }}>
        <div className="form-card">
          <h2>{editing ? 'Cập nhật khách hàng' : 'Thêm khách hàng'}</h2>
          <form className="form-grid" onSubmit={handleSubmit}>
            <div className="form-two">
              <div className="form-field"><label>Họ tên</label><input name="full_name" value={form.full_name} onChange={handleChange} required /></div>
              <div className="form-field"><label>CCCD/Passport</label><input name="identity_card" value={form.identity_card} onChange={handleChange} /></div>
            </div>
            <div className="form-two">
              <div className="form-field"><label>Số điện thoại</label><input name="phone" value={form.phone} onChange={handleChange} required /></div>
              <div className="form-field"><label>Email</label><input name="email" value={form.email} onChange={handleChange} /></div>
            </div>
            <div className="form-two">
              <div className="form-field"><label>Giới tính</label><select name="gender" value={form.gender} onChange={handleChange}><option value="">Chọn</option><option>Nam</option><option>Nữ</option><option>Khác</option></select></div>
              <div className="form-field"><label>Ngày sinh</label><input type="date" name="dob" value={form.dob} onChange={handleChange} /></div>
            </div>
            <div className="form-field"><label>Địa chỉ</label><input name="address" value={form.address} onChange={handleChange} /></div>
            <div className="action-row">
              <button className="btn btn-primary" type="submit">{editing ? 'Cập nhật' : 'Thêm khách hàng'}</button>
              {editing && <button className="btn btn-secondary" type="button" onClick={() => { setEditing(null); setForm(emptyForm) }}>Hủy</button>}
            </div>
          </form>
        </div>

        <div className="form-card">
          <h2>Tìm kiếm</h2>
          <p>Tìm theo tên, số điện thoại, email hoặc CCCD.</p>
          <div className="form-grid">
            <div className="form-field"><label>Từ khóa</label><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Nhập từ khóa" /></div>
            <button className="btn btn-secondary" type="button" onClick={() => load(search)}>Tìm kiếm</button>
          </div>
        </div>
      </section>

      <div className="table-wrap" style={{ marginTop: 22 }}>
        <table className="data-table">
          <thead><tr><th>Mã</th><th>Khách hàng</th><th>Liên hệ</th><th>Giấy tờ</th><th>Ngày sinh</th><th>Thao tác</th></tr></thead>
          <tbody>
            {customers.length === 0 && <tr><td colSpan="6" className="empty-state">Không có dữ liệu khách hàng.</td></tr>}
            {customers.map((c) => (
              <tr key={c.customer_id}>
                <td>#{c.customer_id}</td>
                <td><b>{c.full_name}</b><br /><span style={{ color: '#64748b' }}>{c.address || '—'}</span></td>
                <td>{c.phone}<br /><span style={{ color: '#64748b' }}>{c.email || '—'}</span></td>
                <td>{c.identity_card || '—'}</td>
                <td>{formatDate(c.dob)}</td>
                <td><div className="action-row"><button className="btn btn-secondary" onClick={() => startEdit(c)}>Sửa</button><button className="btn btn-secondary" onClick={() => showHistory(c)}>Lịch sử</button><button className="btn btn-danger" onClick={() => remove(c)}>Xóa</button></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {history && <div className="modal-backdrop"><div className="modal-box"><div className="modal-head"><div><span className="eyebrow">Booking history</span><h2>{history.customer.full_name}</h2></div><button className="btn btn-ghost" onClick={() => setHistory(null)}>✕</button></div>{history.rows.length === 0 ? <p>Khách hàng chưa có lịch sử đặt phòng.</p> : <div className="grid">{history.rows.map((row) => <div key={row.booking_id} className="card"><b>Booking #{row.booking_id}</b><p>{row.room_number} - {row.type_name}</p><p>{formatDate(row.expected_check_in)} → {formatDate(row.expected_check_out)}</p><span className={`badge badge-${row.status}`}>{row.status}</span></div>)}</div>}</div></div>}
    </>
  )
}
