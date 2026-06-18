import { sql, isDbConnected } from '../config/db.js'
import { mockData, getNextId } from '../data/mockData.js'

function normalizeRole(role) {
  const value = String(role || 'Customer')
  const map = {
    admin: 'Admin',
    manager: 'Manager',
    employee: 'Receptionist',
    receptionist: 'Receptionist',
    customer: 'Customer',
    kitchen: 'Kitchen',
    housekeeping: 'Housekeeping',
  }
  return map[value.toLowerCase()] || 'Customer'
}

class AuthDao {
  async findAccountByUsername(username) {
    try {
      if (!isDbConnected()) {
        return mockData.accounts.find(
          (account) => account.username.toLowerCase() === String(username).toLowerCase(),
        )
      }

      const result = await sql.query`
        SELECT TOP 1
          u.user_id AS account_id,
          u.username,
          u.password_hash AS password,
          u.email,
          r.role_code AS role,
          u.status
        FROM dbo.Users u
        JOIN dbo.Roles r ON r.role_id = u.role_id
        WHERE u.username = ${username}
          AND u.status IN ('Active','Locked')
      `
      return result.recordset[0]
    } catch (err) {
      throw new Error('Lỗi truy vấn tài khoản: ' + err.message)
    }
  }

  async createAccount({ fullName, username, email, password, role = 'Customer' }) {
    const normalizedRole = normalizeRole(role)
    try {
      if (!isDbConnected()) {
        const account = {
          account_id: getNextId(mockData.accounts, 'account_id'),
          username,
          password,
          role: normalizedRole,
          email,
        }
        mockData.accounts.push(account)
        mockData.customers.push({
          customer_id: getNextId(mockData.customers, 'customer_id'),
          account_id: account.account_id,
          full_name: fullName,
          identity_card: `MOCK${Date.now()}`.slice(0, 20),
          phone: '0000000000',
          email,
          gender: '',
          dob: '',
          address: '',
          avatar: '',
        })
        return account
      }

      const roleResult = await sql.query`
        SELECT TOP 1 role_id, role_code
        FROM dbo.Roles
        WHERE role_code = ${normalizedRole} AND is_active = 1
      `
      const roleRow = roleResult.recordset[0]
      if (!roleRow) throw new Error('Role không hợp lệ.')

      const userResult = await sql.query`
        INSERT INTO dbo.Users (username, email, password_hash, role_id, status, created_at)
        OUTPUT INSERTED.user_id AS account_id, INSERTED.username, INSERTED.email
        VALUES (${username}, ${email}, ${password}, ${roleRow.role_id}, 'Active', SYSUTCDATETIME())
      `

      const account = { ...userResult.recordset[0], role: roleRow.role_code }

      if (roleRow.role_code === 'Customer') {
        await sql.query`
          INSERT INTO dbo.Customers (user_id, customer_code, full_name, identity_card, phone, email, gender, status)
          VALUES (${account.account_id}, ${`CUS${Date.now()}`.slice(0, 30)}, ${fullName}, ${`REG${Date.now()}`.slice(0, 30)}, ${'0000000000'}, ${email}, N'', 'Active')
        `
      } else {
        await sql.query`
          INSERT INTO dbo.Employees (user_id, employee_code, full_name, gender, phone, email, position, department, status)
          VALUES (${account.account_id}, ${`EMP${Date.now()}`.slice(0, 30)}, ${fullName}, N'', ${'0000000000'}, ${email}, ${roleRow.role_code}, N'Operations', 'Active')
        `
      }

      return account
    } catch (err) {
      throw new Error('Lỗi tạo tài khoản: ' + err.message)
    }
  }
}

export default new AuthDao()
