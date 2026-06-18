import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import Login from './pages/Auth/Login'
import Register from './pages/Auth/Register'
import Profile from './pages/Auth/Profile'
import Dashboard from './pages/Dashboard/Dashboard'
import SearchRooms from './pages/Rooms/SearchRooms'
import RoomList from './pages/Rooms/RoomList'
import ReservationList from './pages/Reservations/ReservationList'
import ServiceList from './pages/Services/ServiceList'
import CustomerList from './pages/Customers/CustomerList'
import EmployeeList from './pages/Employees/EmployeeList'
import InvoiceList from './pages/Billing/InvoiceList'
import ReportDashboard from './pages/Reports/ReportDashboard'
import MaintenanceList from './pages/Maintenance/MaintenanceList'
import AuditLogList from './pages/Audit/AuditLogList'
import Sidebar from './pages/Dashboard/Sidebar'
import Topbar from './pages/Dashboard/Topbar'
import AppFooter from './pages/Dashboard/AppFooter'
import ProtectedRoute from './pages/routes/ProtectedRoute'
import './App.css'

function MainLayout() {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-column">
        <Topbar />
        <main className="content">
          <Outlet />
        </main>
        <AppFooter />
      </div>
    </div>
  )
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/dashboard"
          element={(
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          )}
        >
          <Route index element={<Dashboard />} />
          <Route path="search-rooms" element={<SearchRooms />} />
          <Route path="rooms" element={<RoomList />} />
          <Route path="reservations" element={<ReservationList />} />
          <Route path="services" element={<ServiceList />} />
          <Route path="customers" element={<CustomerList />} />
          <Route path="employees" element={<EmployeeList />} />
          <Route path="billing" element={<InvoiceList />} />
          <Route path="reports" element={<ReportDashboard />} />
          <Route path="housekeeping" element={<MaintenanceList />} />
          <Route path="audit-logs" element={<AuditLogList />} />
          <Route path="profile" element={<Profile />} />
        </Route>
        <Route path="/profile" element={<Navigate to="/dashboard/profile" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  )
}

export default App
