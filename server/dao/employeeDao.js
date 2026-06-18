import { sql, isDbConnected } from '../config/db.js'
import { mockData, getNextId } from '../data/mockData.js'

function employeeCode() {
  return `EMP${Date.now()}`.slice(0, 30)
}

class EmployeeDao {
  async list(search = '') {
    const keyword = `%${search}%`
    if (!isDbConnected()) {
      return mockData.employees
        .filter((e) => !search || [e.full_name, e.phone, e.email, e.position].some((v) => String(v || '').toLowerCase().includes(search.toLowerCase())))
        .sort((a, b) => Number(b.employee_id) - Number(a.employee_id))
    }
    const result = await sql.query`
      SELECT employee_id, user_id AS account_id, full_name, gender, phone, email, position, department, shift_name, dob, address, avatar_url AS avatar, status
      FROM dbo.Employees
      WHERE status <> 'Deleted'
        AND (${search} = '' OR full_name LIKE ${keyword} OR phone LIKE ${keyword} OR email LIKE ${keyword} OR position LIKE ${keyword})
      ORDER BY employee_id DESC
    `
    return result.recordset
  }

  async create(payload) {
    const { full_name, gender = '', phone, email, position, dob = null, address = '' } = payload
    if (!full_name || !phone || !position) throw new Error('Họ tên, số điện thoại và chức vụ là bắt buộc.')
    if (!isDbConnected()) {
      const employee = { employee_id: getNextId(mockData.employees, 'employee_id'), full_name, gender, phone, email, position, dob, address, account_id: null, avatar: '' }
      mockData.employees.push(employee)
      return employee
    }
    const result = await sql.query`
      INSERT INTO dbo.Employees (employee_code, full_name, gender, phone, email, position, dob, address, status)
      OUTPUT INSERTED.employee_id, INSERTED.user_id AS account_id, INSERTED.full_name, INSERTED.gender, INSERTED.phone, INSERTED.email, INSERTED.position, INSERTED.dob, INSERTED.address
      VALUES (${employeeCode()}, ${full_name}, ${gender || null}, ${phone}, ${email || null}, ${position}, ${dob || null}, ${address || null}, 'Active')
    `
    return result.recordset[0]
  }

  async update(id, payload) {
    const { full_name, gender = '', phone, email, position, dob = null, address = '' } = payload
    if (!full_name || !phone || !position) throw new Error('Họ tên, số điện thoại và chức vụ là bắt buộc.')
    if (!isDbConnected()) {
      const employee = mockData.employees.find((e) => Number(e.employee_id) === Number(id))
      if (!employee) return null
      Object.assign(employee, { full_name, gender, phone, email, position, dob, address })
      return employee
    }
    await sql.query`
      UPDATE dbo.Employees
      SET full_name = ${full_name}, gender = ${gender || null}, phone = ${phone}, email = ${email || null}, position = ${position}, dob = ${dob || null}, address = ${address || null}, updated_at = SYSUTCDATETIME()
      WHERE employee_id = ${id}
    `
    const rows = await this.list('')
    return rows.find((e) => Number(e.employee_id) === Number(id)) || null
  }

  async remove(id) {
    if (!isDbConnected()) {
      const index = mockData.employees.findIndex((e) => Number(e.employee_id) === Number(id))
      if (index < 0) return false
      mockData.employees.splice(index, 1)
      return true
    }
    const result = await sql.query`UPDATE dbo.Employees SET status = 'Deleted', updated_at = SYSUTCDATETIME() WHERE employee_id = ${id}`
    return result.rowsAffected?.[0] > 0
  }
}

export default new EmployeeDao()
