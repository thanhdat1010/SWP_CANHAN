import { sql, isDbConnected } from '../config/db.js'

class AuditDao {
  async list(limit = 100) {
    if (!isDbConnected()) {
      return [
        { audit_log_id: 1, action_type: 'Login', entity_name: 'Users', entity_id: 1, username: 'admin1', created_at: new Date().toISOString() },
        { audit_log_id: 2, action_type: 'BookingCreated', entity_name: 'Bookings', entity_id: 1, username: 'customer1', created_at: new Date().toISOString() },
      ]
    }

    const result = await sql.query`
      SELECT TOP (${Number(limit) || 100})
        a.audit_log_id,
        a.action_type,
        a.entity_name,
        a.entity_id,
        a.old_value,
        a.new_value,
        a.ip_address,
        a.created_at,
        u.username
      FROM dbo.AuditLogs a
      LEFT JOIN dbo.Users u ON u.user_id = a.user_id
      ORDER BY a.audit_log_id DESC
    `
    return result.recordset
  }
}

export default new AuditDao()
