import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { registerAPI } from '../../api/authApi'
import banner from '../../assets/login/banner3.jpg'

const initialForm = { fullName: '', username: '', email: '', password: '', confirmPassword: '' }

export default function Register() {
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setErrors({ ...errors, [e.target.name]: '', submit: '' })
  }

  const validate = () => {
    const next = {}
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    const nameRegex = /^[\p{L}\s]+$/u
    if (!form.fullName.trim()) next.fullName = 'Vui lòng nhập họ tên.'
    else if (form.fullName.trim().length < 3) next.fullName = 'Họ tên phải có ít nhất 3 ký tự.'
    else if (!nameRegex.test(form.fullName.trim())) next.fullName = 'Họ tên không chứa số hoặc ký tự đặc biệt.'
    if (!form.username.trim()) next.username = 'Vui lòng nhập tài khoản.'
    else if (form.username.trim().length < 3) next.username = 'Tài khoản phải có ít nhất 3 ký tự.'
    if (!emailRegex.test(form.email)) next.email = 'Email không đúng định dạng.'
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{6,}$/.test(form.password)) next.password = 'Mật khẩu phải có ít nhất 6 ký tự, gồm chữ hoa, chữ thường và số.'
    if (form.confirmPassword !== form.password) next.confirmPassword = 'Mật khẩu xác nhận không khớp.'
    return next
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')
    const next = validate()
    if (Object.keys(next).length) {
      setErrors(next)
      return
    }

    setLoading(true)
    try {
      await registerAPI({ fullName: form.fullName.trim(), username: form.username.trim(), email: form.email.trim(), password: form.password })
      setMessage('Đăng ký thành công. Đang chuyển sang trang đăng nhập...')
      setForm(initialForm)
      setTimeout(() => navigate('/login'), 1200)
    } catch (err) {
      setErrors({ submit: err?.response?.data?.message || 'Đăng ký thất bại.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-visual" style={{ '--auth-bg': `url(${banner})` }}>
        <div className="auth-copy">
          <span className="eyebrow">Create account</span>
          <h1>Bắt đầu đặt phòng nhanh và an toàn</h1>
          <p>Tài khoản khách hàng dùng để đặt phòng online, theo dõi lịch đặt và xem hóa đơn sau check-out.</p>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <span className="eyebrow">New customer</span>
          <h2>Đăng ký</h2>
          <p>Tạo tài khoản khách hàng mới.</p>

          {message && <div className="alert alert-success">{message}</div>}
          {errors.submit && <div className="alert alert-error">{errors.submit}</div>}

          <form className="form-grid" onSubmit={handleSubmit} style={{ marginTop: 16 }}>
            <div className="form-field">
              <label>Họ và tên</label>
              <input name="fullName" value={form.fullName} onChange={handleChange} placeholder="Nguyễn Văn A" />
              {errors.fullName && <small>{errors.fullName}</small>}
            </div>
            <div className="form-two">
              <div className="form-field">
                <label>Tài khoản</label>
                <input name="username" value={form.username} onChange={handleChange} placeholder="username" />
                {errors.username && <small>{errors.username}</small>}
              </div>
              <div className="form-field">
                <label>Email</label>
                <input name="email" value={form.email} onChange={handleChange} placeholder="email@example.com" />
                {errors.email && <small>{errors.email}</small>}
              </div>
            </div>
            <div className="form-two">
              <div className="form-field">
                <label>Mật khẩu</label>
                <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="Ít nhất 6 ký tự, hoa/thường/số" />
                {errors.password && <small>{errors.password}</small>}
              </div>
              <div className="form-field">
                <label>Xác nhận mật khẩu</label>
                <input name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} placeholder="Nhập lại mật khẩu" />
                {errors.confirmPassword && <small>{errors.confirmPassword}</small>}
              </div>
            </div>
            <button className="btn btn-primary w-full" disabled={loading} type="submit">{loading ? 'Đang tạo...' : 'Tạo tài khoản'}</button>
          </form>

          <p style={{ marginTop: 18, textAlign: 'center' }}>
            Đã có tài khoản? <Link to="/login" style={{ color: '#2563eb', fontWeight: 800 }}>Đăng nhập</Link>
          </p>
        </div>
      </section>
    </div>
  )
}
