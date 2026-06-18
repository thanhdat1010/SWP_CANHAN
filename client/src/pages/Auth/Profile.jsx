import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getProfileAPI, updateProfileAPI } from '../../api/profileApi.js'

export default function Profile() {
  const [profile, setProfile] = useState({ full_name: '', phone: '', address: '', dob: '', email: '', gender: '' })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const token = window.localStorage.getItem('token')
    if (!token) {
      navigate('/login')
      return
    }
    async function loadProfile() {
      try {
        const data = await getProfileAPI()
        setProfile({
          full_name: data.profile?.full_name || '',
          phone: data.profile?.phone || '',
          address: data.profile?.address || '',
          dob: data.profile?.dob ? String(data.profile.dob).substring(0, 10) : '',
          email: data.profile?.email || '',
          gender: data.profile?.gender || '',
        })
      } catch (err) {
        setError(err?.response?.data?.message || 'Không thể tải hồ sơ.')
      } finally {
        setLoading(false)
      }
    }
    loadProfile()
  }, [navigate])

  const handleChange = (e) => setProfile({ ...profile, [e.target.name]: e.target.value })

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')
    setError('')
    try {
      await updateProfileAPI({ full_name: profile.full_name, phone: profile.phone, address: profile.address, dob: profile.dob })
      setMessage('Cập nhật hồ sơ thành công.')
    } catch (err) {
      setError(err?.response?.data?.message || 'Cập nhật thất bại.')
    }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <span className="eyebrow">Profile</span>
          <h1>Hồ sơ cá nhân</h1>
          <p>Cập nhật thông tin liên hệ để lễ tân có thể xác nhận đặt phòng nhanh hơn.</p>
        </div>
      </div>

      {loading ? <div className="empty-state">Đang tải...</div> : (
        <div className="form-card">
          {message && <div className="alert alert-success">{message}</div>}
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit} className="form-grid" style={{ marginTop: 16 }}>
            <div className="form-two">
              <div className="form-field"><label>Họ và tên</label><input name="full_name" value={profile.full_name} onChange={handleChange} required /></div>
              <div className="form-field"><label>Số điện thoại</label><input name="phone" value={profile.phone} onChange={handleChange} required /></div>
            </div>
            <div className="form-two">
              <div className="form-field"><label>Địa chỉ</label><input name="address" value={profile.address} onChange={handleChange} required /></div>
              <div className="form-field"><label>Ngày sinh</label><input type="date" name="dob" value={profile.dob} onChange={handleChange} required /></div>
            </div>
            <div className="form-two">
              <div className="form-field"><label>Email</label><input value={profile.email} disabled /></div>
              <div className="form-field"><label>Giới tính</label><input value={profile.gender} disabled /></div>
            </div>
            <button type="submit" className="btn btn-primary">Cập nhật hồ sơ</button>
          </form>
        </div>
      )}
    </>
  )
}
