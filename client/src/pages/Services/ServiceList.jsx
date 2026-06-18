import { useEffect, useState } from 'react'
import { createService, deleteService, getServices, updateService } from '../../api/serviceApi'
import formatCurrency from '../utils/formatCurrency'
import ServiceOrder from './ServiceOrder'

const emptyForm = { service_name: '', price: '', description: '' }

export default function ServiceList() {
  const [services, setServices] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editing, setEditing] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function load() {
    try {
      const res = await getServices()
      setServices(res.data || [])
    } catch (err) {
      setError(err?.response?.data?.message || 'Không thể tải dịch vụ.')
    }
  }

  useEffect(() => { load() }, [])
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    try {
      if (editing) {
        await updateService(editing.service_id, form)
        setMessage('Cập nhật dịch vụ thành công.')
      } else {
        await createService(form)
        setMessage('Thêm dịch vụ thành công.')
      }
      setForm(emptyForm)
      setEditing(null)
      load()
    } catch (err) {
      setError(err?.response?.data?.message || 'Lưu dịch vụ thất bại.')
    }
  }

  function startEdit(service) {
    setEditing(service)
    setForm({ service_name: service.service_name, price: service.price, description: service.description || '' })
  }

  async function remove(service) {
    if (!window.confirm(`Xóa dịch vụ ${service.service_name}?`)) return
    try {
      await deleteService(service.service_id)
      setMessage('Xóa dịch vụ thành công.')
      load()
    } catch (err) {
      setError(err?.response?.data?.message || 'Không thể xóa dịch vụ đang được sử dụng.')
    }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <span className="eyebrow">Hotel Services</span>
          <h1>Quản lý dịch vụ</h1>
          <p>Danh mục dịch vụ phát sinh như giặt là, đồ ăn, thuê xe. Dịch vụ sẽ được dùng để tổng hợp hóa đơn.</p>
        </div>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <section className="grid grid-2" style={{ marginTop: 16 }}>
        <div className="form-card">
          <h2>{editing ? 'Cập nhật dịch vụ' : 'Thêm dịch vụ mới'}</h2>
          <form className="form-grid" onSubmit={handleSubmit}>
            <div className="form-field"><label>Tên dịch vụ</label><input name="service_name" value={form.service_name} onChange={handleChange} required /></div>
            <div className="form-field"><label>Giá</label><input name="price" type="number" min="1" value={form.price} onChange={handleChange} required /></div>
            <div className="form-field"><label>Mô tả</label><textarea name="description" value={form.description} onChange={handleChange} /></div>
            <div className="action-row">
              <button className="btn btn-primary" type="submit">{editing ? 'Cập nhật' : 'Thêm dịch vụ'}</button>
              {editing && <button className="btn btn-secondary" type="button" onClick={() => { setEditing(null); setForm(emptyForm) }}>Hủy</button>}
            </div>
          </form>
        </div>
        <div className="card">
          <span className="eyebrow">Billing rule</span>
          <h3>Chỉ tính dịch vụ đã sử dụng</h3>
          <p style={{ color: '#64748b', lineHeight: 1.7 }}>Khi check-out, hệ thống cộng tiền phòng và tổng tiền dịch vụ để tạo hóa đơn thanh toán.</p>
        </div>
      </section>

      <section className="room-grid" style={{ marginTop: 22 }}>
        {services.map((service) => (
          <article className="card" key={service.service_id}>
            <span className="eyebrow">#{service.service_id}</span>
            <h3>{service.service_name}</h3>
            <p style={{ color: '#64748b', lineHeight: 1.7 }}>{service.description || 'Dịch vụ khách sạn'}</p>
            <strong style={{ fontSize: 24 }}>{formatCurrency(service.price)}</strong>
            <div className="room-actions" style={{ marginTop: 16 }}>
              <button className="btn btn-secondary" type="button" onClick={() => startEdit(service)}>Sửa</button>
              <button className="btn btn-danger" type="button" onClick={() => remove(service)}>Xóa</button>
            </div>
          </article>
        ))}
      </section>
      <ServiceOrder />
    </>
  )
}
