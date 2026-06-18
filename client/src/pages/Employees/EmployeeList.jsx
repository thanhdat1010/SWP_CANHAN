import { useEffect, useState } from 'react'
import { createEmployee, deleteEmployee, getEmployees, updateEmployee } from '../../api/employeeApi'
import formatDate from '../utils/formatDate'

const emptyForm = { full_name: '', gender: '', phone: '', email: '', position: '', dob: '', address: '' }
const positions = ['Quản trị viên', 'Quản lý khách sạn', 'Lễ tân', 'Buồng phòng', 'Bếp/Dịch vụ', 'Kế toán', 'Kỹ thuật']

export default function EmployeeList() {
  const [employees, setEmployees] = useState([])
  const [search, setSearch] = useState('')
  const [form, setForm] = useState(emptyForm)
  const [editing, setEditing] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function load(keyword = search) {
    try {
      const res = await getEmployees(keyword)
      setEmployees(res.data || [])
    } catch (err) {
      setError(err?.response?.data?.message || 'Không thể tải danh sách nhân viên.')
    }
  }

  useEffect(() => { load('') }, [])
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')
    setError('')
    try {
      if (editing) {
        await updateEmployee(editing.employee_id, form)
        setMessage('Cập nhật nhân viên thành công.')
      } else {
        await createEmployee(form)
        setMessage('Thêm nhân viên thành công.')
      }
      setForm(emptyForm)
      setEditing(null)
      load()
    } catch (err) {
      setError(err?.response?.data?.message || 'Lưu nhân viên thất bại.')
    }
  }

  function startEdit(employee) {
    setEditing(employee)
    setForm({
      full_name: employee.full_name || '',
      gender: employee.gender || '',
      phone: employee.phone || '',
      email: employee.email || '',
      position: employee.position || '',
      dob: employee.dob ? String(employee.dob).slice(0, 10) : '',
      address: employee.address || '',
    })
  }

  async function remove(employee) {
    if (!window.confirm(`Xóa nhân viên ${employee.full_name}?`)) return
    try {
      await deleteEmployee(employee.employee_id)
      setMessage('Xóa nhân viên thành công.')
      load()
    } catch (err) {
      setError(err?.response?.data?.message || 'Không thể xóa nhân viên đang liên quan dữ liệu khác.')
    }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <span className="eyebrow">Human Resources</span>
          <h1>Quản lý nhân viên</h1>
          <p>Quản lý hồ sơ nhân viên, vị trí công việc và thông tin liên hệ. Chức năng này dành cho Admin/Manager.</p>
        </div>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <section className="grid grid-2" style={{ marginTop: 16 }}>
        <div className="form-card">
          <h2>{editing ? 'Cập nhật nhân viên' : 'Thêm nhân viên'}</h2>
          <form className="form-grid" onSubmit={handleSubmit}>
            <div className="form-two">
              <div className="form-field"><label>Họ tên</label><input name="full_name" value={form.full_name} onChange={handleChange} required /></div>
              <div className="form-field"><label>Chức vụ</label><select name="position" value={form.position} onChange={handleChange} required><option value="">Chọn chức vụ</option>{positions.map((p) => <option key={p}>{p}</option>)}</select></div>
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
            <div className="action-row"><button className="btn btn-primary" type="submit">{editing ? 'Cập nhật' : 'Thêm nhân viên'}</button>{editing && <button className="btn btn-secondary" type="button" onClick={() => { setEditing(null); setForm(emptyForm) }}>Hủy</button>}</div>
          </form>
        </div>

        <div className="form-card">
          <h2>Tìm kiếm</h2>
          <p>Tìm theo tên, số điện thoại, email hoặc chức vụ.</p>
          <div className="form-grid"><div className="form-field"><label>Từ khóa</label><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Nhập từ khóa" /></div><button className="btn btn-secondary" type="button" onClick={() => load(search)}>Tìm kiếm</button></div>
        </div>
      </section>

      <div className="table-wrap" style={{ marginTop: 22 }}>
        <table className="data-table">
          <thead><tr><th>Mã</th><th>Nhân viên</th><th>Chức vụ</th><th>Liên hệ</th><th>Ngày sinh</th><th>Thao tác</th></tr></thead>
          <tbody>
            {employees.length === 0 && <tr><td colSpan="6" className="empty-state">Không có dữ liệu nhân viên hoặc bạn không có quyền xem.</td></tr>}
            {employees.map((e) => (
              <tr key={e.employee_id}>
                <td>#{e.employee_id}</td>
                <td><b>{e.full_name}</b><br /><span style={{ color: '#64748b' }}>{e.gender || '—'}</span></td>
                <td>{e.position}</td>
                <td>{e.phone}<br /><span style={{ color: '#64748b' }}>{e.email || '—'}</span></td>
                <td>{formatDate(e.dob)}</td>
                <td><div className="action-row"><button className="btn btn-secondary" onClick={() => startEdit(e)}>Sửa</button><button className="btn btn-danger" onClick={() => remove(e)}>Xóa</button></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
