import { useContext, useEffect, useState } from 'react'
import AuthContext from '../context/AuthContext'

export default function Topbar() {
  const auth = useContext(AuthContext)
  const user = auth?.user || JSON.parse(window.localStorage.getItem('user') || 'null')
  const [darkMode, setDarkMode] = useState(() => window.localStorage.getItem('theme') !== 'light')

  useEffect(() => {
    document.body.classList.toggle('theme-light', !darkMode)
    window.localStorage.setItem('theme', darkMode ? 'dark' : 'light')
  }, [darkMode])

  return (
    <header className="topbar">
      <div className="topbar-search">
        <span>⌕</span>
        <input placeholder="Tìm phòng, khách hàng, hóa đơn..." aria-label="Tìm kiếm" />
      </div>
      <div className="topbar-actions">
        <button className="icon-button" type="button" title="Thông báo">
          🔔<span className="notification-dot">3</span>
        </button>
        <button className="icon-button" type="button" title="Dark mode" onClick={() => setDarkMode((value) => !value)}>
          {darkMode ? '☀️' : '🌙'}
        </button>
        <div className="avatar-chip">
          <div className="avatar">{(user?.username || 'U').slice(0, 1).toUpperCase()}</div>
          <div>
            <b>{user?.username || 'Guest'}</b>
            <span>{user?.role || 'Customer'}</span>
          </div>
        </div>
      </div>
    </header>
  )
}
