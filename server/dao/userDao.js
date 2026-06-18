import { sql, isDbConnected } from '../config/db.js'
import { mockData } from '../data/mockData.js'

class UserDao {
  async findById(accountId) {
    try {
      if (!isDbConnected()) {
        const account = mockData.accounts.find((item) => item.account_id === Number(accountId))
        if (!account) return null

        const employee = mockData.employees.find((item) => item.account_id === Number(accountId))
        const customer = mockData.customers.find((item) => item.account_id === Number(accountId))
        return this.normalize({
          account_id: account.account_id,
          username: account.username,
          role: account.role,
          employee_id: employee?.employee_id,
          employee_full_name: employee?.full_name,
          employee_gender: employee?.gender,
          employee_phone: employee?.phone,
          employee_email: employee?.email || account.email,
          employee_position: employee?.position,
          employee_dob: employee?.dob,
          employee_address: employee?.address,
          employee_avatar: employee?.avatar,
          customer_id: customer?.customer_id,
          customer_full_name: customer?.full_name,
          customer_gender: customer?.gender,
          customer_phone: customer?.phone,
          customer_email: customer?.email || account.email,
          customer_dob: customer?.dob,
          customer_address: customer?.address,
          customer_avatar: customer?.avatar,
        })
      }

      const result = await sql.query`
        SELECT
          u.user_id AS account_id,
          u.username,
          r.role_code AS role,
          e.employee_id,
          e.full_name AS employee_full_name,
          e.gender AS employee_gender,
          e.phone AS employee_phone,
          e.email AS employee_email,
          e.position AS employee_position,
          e.dob AS employee_dob,
          e.address AS employee_address,
          e.avatar_url AS employee_avatar,
          c.customer_id,
          c.full_name AS customer_full_name,
          c.gender AS customer_gender,
          c.phone AS customer_phone,
          c.email AS customer_email,
          c.dob AS customer_dob,
          c.address AS customer_address,
          c.avatar_url AS customer_avatar
        FROM dbo.Users u
        JOIN dbo.Roles r ON r.role_id = u.role_id
        LEFT JOIN dbo.Employees e ON e.user_id = u.user_id AND e.status <> 'Deleted'
        LEFT JOIN dbo.Customers c ON c.user_id = u.user_id AND c.status <> 'Deleted'
        WHERE u.user_id = ${accountId}
      `
      const row = result.recordset[0]
      if (!row) return null
      return this.normalize(row)
    } catch (err) {
      throw new Error('UserDao.findById: ' + err.message)
    }
  }

  async updateProfile(accountId, profile) {
    try {
      const user = await this.findById(accountId)
      if (!user) return null

      const { full_name, phone, address, dob } = profile

      if (!isDbConnected()) {
        const target = user.type === 'Customer'
          ? mockData.customers.find((item) => item.account_id === Number(accountId))
          : mockData.employees.find((item) => item.account_id === Number(accountId))

        if (!target) return null
        target.full_name = full_name
        target.phone = phone
        target.address = address
        target.dob = dob
        return this.findById(accountId)
      }

      if (user.type === 'Customer') {
        await sql.query`
          UPDATE dbo.Customers
          SET full_name = ${full_name}, phone = ${phone}, address = ${address}, dob = ${dob}, updated_at = SYSUTCDATETIME()
          WHERE user_id = ${accountId}
        `
      } else {
        await sql.query`
          UPDATE dbo.Employees
          SET full_name = ${full_name}, phone = ${phone}, address = ${address}, dob = ${dob}, updated_at = SYSUTCDATETIME()
          WHERE user_id = ${accountId}
        `
      }

      return this.findById(accountId)
    } catch (err) {
      throw new Error('UserDao.updateProfile: ' + err.message)
    }
  }

  normalize(row) {
    const isCustomer = row.customer_id != null || String(row.role).toLowerCase() === 'customer'
    return {
      account_id: row.account_id,
      username: row.username,
      role: row.role,
      type: isCustomer ? 'Customer' : 'Employee',
      profile: {
        full_name: isCustomer ? row.customer_full_name : row.employee_full_name,
        gender: isCustomer ? row.customer_gender : row.employee_gender,
        phone: isCustomer ? row.customer_phone : row.employee_phone,
        email: isCustomer ? row.customer_email : row.employee_email,
        dob: isCustomer ? row.customer_dob : row.employee_dob,
        address: isCustomer ? row.customer_address : row.employee_address,
        avatar: isCustomer ? row.customer_avatar : row.employee_avatar,
      },
    }
  }
}

export default new UserDao()
