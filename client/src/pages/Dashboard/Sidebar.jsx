import { useContext } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import AuthContext from '../context/AuthContext'

const staffRoles = ['Admin', 'Manager', 'Employee', 'Receptionist', 'Kitchen', 'Housekeeping']

const allNavItems = [
  { to: '/dashboard', icon: '🏨', label: 'Tổng quan', end: true, roles: ['Admin', 'Manager', 'Employee', 'Receptionist', 'Kitchen', 'Housekeeping', 'Customer'] },
  { to: '/dashboard/search-rooms', icon: '🔎', label: 'Đặt phòng', roles: ['Admin', 'Manager', 'Employee', 'Receptionist', 'Kitchen', 'Housekeeping', 'Customer'] },
  { to: '/dashboard/rooms', icon: '🛏️', label: 'Quản lý phòng', roles: ['Admin', 'Manager', 'Employee', 'Receptionist', 'Housekeeping'] },
  { to: '/dashboard/customers', icon: '👥', label: 'Khách hàng', roles: ['Admin', 'Manager', 'Employee', 'Receptionist', 'Housekeeping'] },
  { to: '/dashboard/reservations', icon: '📅', label: 'Lịch đặt phòng', roles: ['Admin', 'Manager', 'Employee', 'Receptionist', 'Kitchen', 'Housekeeping', 'Customer'] },
  { to: '/dashboard/services', icon: '🛎️', label: 'Dịch vụ', roles: ['Admin', 'Manager', 'Employee', 'Receptionist', 'Kitchen', 'Housekeeping', 'Customer'] },
  { to: '/dashboard/billing', icon: '💳', label: 'Hóa đơn', roles: ['Admin', 'Manager', 'Employee', 'Receptionist', 'Kitchen', 'Housekeeping', 'Customer'] },
  { to: '/dashboard/employees', icon: '🧑‍💼', label: 'Nhân viên', roles: ['Admin', 'Manager'] },
  { to: '/dashboard/housekeeping', icon: '🧹', label: 'Buồng phòng', roles: ['Admin', 'Manager', 'Housekeeping'] },
  { to: '/dashboard/reports', icon: '📊', label: 'Báo cáo', roles: ['Admin', 'Manager', 'Employee', 'Receptionist', 'Housekeeping'] },
  { to: '/dashboard/audit-logs', icon: '🧾', label: 'Audit Logs', roles: ['Admin', 'Manager'] },
  { to: '/dashboard/profile', icon: '👤', label: 'Hồ sơ', roles: ['Admin', 'Manager', 'Employee', 'Receptionist', 'Kitchen', 'Housekeeping', 'Customer'] },
]

export default function Sidebar() {
  const navigate = useNavigate()
  const auth = useContext(AuthContext)
  const user = auth?.user || JSON.parse(window.localStorage.getItem('user') || 'null')
  const role = user?.role || 'Customer'
  const navItems = allNavItems.filter((item) => item.roles.includes(role) || (item.roles.includes('Employee') && staffRoles.includes(role)))

  const handleLogout = () => {
    auth?.logout?.()
    navigate('/login')
  }

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">♕</div>
        <div>
          <strong>Royal Hotel</strong>
          <span>Management System</span>
        </div>
      </div>

      <div className="user-chip">
        <b>{user?.username || 'Guest'}</b>
        <span>{role} • {user?.type || 'User'}</span>
      </div>

      <nav className="nav-menu">
        {navItems.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end} className="nav-link">
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <button className="btn btn-danger w-full" type="button" onClick={handleLogout}>Đăng xuất</button>
      </div>
    </aside>
  )
}
