import { sql, isDbConnected } from '../config/db.js'
import { mockData } from '../data/mockData.js'

class ReportDao {
  async getSummary() {
    if (!isDbConnected()) {
      const totalRooms = mockData.rooms.length
      const availableRooms = mockData.rooms.filter((room) => room.status === 'Available').length
      const occupiedRooms = mockData.rooms.filter((room) => room.status === 'Occupied').length
      const bookedRooms = mockData.rooms.filter((room) => room.status === 'Booked').length
      const revenue = mockData.invoices.reduce((sum, item) => sum + Number(item.total_amount || 0), 0)
      return {
        totalRooms,
        availableRooms,
        occupiedRooms,
        bookedRooms,
        dirtyRooms: mockData.rooms.filter((room) => room.status === 'Dirty').length,
        maintenanceRooms: mockData.rooms.filter((room) => room.status === 'Maintenance').length,
        totalBookings: mockData.bookings.length,
        pendingBookings: mockData.bookings.filter((item) => item.status === 'Pending').length,
        totalCustomers: mockData.customers.length,
        totalServices: mockData.services.length,
        totalEmployees: mockData.employees.length,
        activeStays: mockData.stays.filter((item) => item.status === 'Active').length,
        totalRevenue: revenue,
        occupancyRate: totalRooms ? Math.round((occupiedRooms / totalRooms) * 100) : 0,
      }
    }

    const result = await sql.query`SELECT TOP 1 * FROM dbo.v_DashboardSummary`
    const row = result.recordset[0] || {}
    return {
      totalRooms: row.totalRooms || 0,
      availableRooms: row.availableRooms || 0,
      occupiedRooms: row.occupiedRooms || 0,
      bookedRooms: row.bookedRooms || 0,
      dirtyRooms: row.dirtyRooms || 0,
      maintenanceRooms: row.maintenanceRooms || 0,
      totalBookings: row.totalBookings || 0,
      pendingBookings: row.pendingBookings || 0,
      totalCustomers: row.totalCustomers || 0,
      totalServices: row.totalServices || 0,
      totalEmployees: row.totalEmployees || 0,
      activeStays: row.activeStays || 0,
      totalRevenue: row.totalRevenue || 0,
      occupancyRate: row.occupancyRate || 0,
    }
  }

  async getRevenueByMonth() {
    if (!isDbConnected()) {
      const months = new Map()
      for (const invoice of mockData.invoices) {
        const month = new Date(invoice.payment_time).toISOString().slice(0, 7)
        months.set(month, (months.get(month) || 0) + Number(invoice.total_amount || 0))
      }
      return [...months].map(([month, revenue]) => ({ month, revenue }))
    }

    const result = await sql.query`SELECT month_label AS month, revenue FROM dbo.v_MonthlyRevenue ORDER BY month_label`
    return result.recordset
  }

  async getRoomStatus() {
    if (!isDbConnected()) {
      const group = {}
      for (const room of mockData.rooms) group[room.status] = (group[room.status] || 0) + 1
      return Object.entries(group).map(([status, total]) => ({ status, total }))
    }

    const result = await sql.query`SELECT status, total FROM dbo.v_RoomStatusSummary ORDER BY status`
    return result.recordset
  }

  async getServiceRevenue() {
    if (!isDbConnected()) return []
    const result = await sql.query`SELECT service_name, revenue FROM dbo.v_ServiceRevenue ORDER BY revenue DESC`
    return result.recordset
  }
}

export default new ReportDao()
