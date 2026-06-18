import { useContext, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { loginAPI } from '../../api/authApi'
import AuthContext from '../context/AuthContext'
import banner from '../../assets/login/banner2.jpg'

export default function Login() {
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const auth = useContext(AuthContext)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  async function handleLogin(e) {
    e.preventDefault()
    setError('')

    if (!form.username.trim() || !form.password.trim()) {
      setError('Vui lòng nhập tài khoản và mật khẩu.')
      return
    }

    setLoading(true)
    try {
      const data = await loginAPI({ username: form.username.trim(), password: form.password })
      if (data.token) window.localStorage.setItem('token', data.token)
      if (data.account) {
        window.localStorage.setItem('user', JSON.stringify(data.account))
        auth?.login?.(data.account)
      }
      navigate('/dashboard')
    } catch (err) {
      setError(err?.response?.data?.message || 'Đăng nhập thất bại. Vui lòng kiểm tra tài khoản hoặc kết nối server.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-visual" style={{ '--auth-bg': `url(${banner})` }}>
        <div className="auth-copy">
          <span className="eyebrow">Hotel Service Reservation</span>
          <h1>Quản lý đặt phòng khách sạn chuyên nghiệp</h1>
          <p>Đặt phòng, check-in, dịch vụ, thanh toán và báo cáo được kết nối trực tiếp với SQL Server.</p>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <span className="eyebrow">Welcome back</span>
          <h2>Đăng nhập</h2>
          <p>Truy cập hệ thống theo đúng vai trò: Admin, quản lý, lễ tân hoặc khách hàng.</p>

          <form className="form-grid" onSubmit={handleLogin}>
            <div className="form-field">
              <label htmlFor="username">Tài khoản</label>
              <input id="username" name="username" value={form.username} onChange={handleChange} placeholder="Nhập tài khoản" autoComplete="username" />
            </div>
            <div className="form-field">
              <label htmlFor="password">Mật khẩu</label>
              <input id="password" name="password" type="password" value={form.password} onChange={handleChange} placeholder="Nhập mật khẩu" autoComplete="current-password" />
            </div>
            {error && <div className="alert alert-error">{error}</div>}
            <button className="btn btn-primary w-full" disabled={loading} type="submit">
              {loading ? 'Đang xử lý...' : 'Đăng nhập'}
            </button>
          </form>

          <p style={{ marginTop: 18, textAlign: 'center' }}>
            Chưa có tài khoản? <Link to="/register" style={{ color: '#2563eb', fontWeight: 800 }}>Đăng ký ngay</Link>
          </p>
        </div>
      </section>
    </div>
  )
}
