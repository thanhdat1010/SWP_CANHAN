// server/controllers/authController.js
import jwt from 'jsonwebtoken'
import authDao from '../dao/authDao.js'
import userDao from '../dao/userDao.js'
import { hashPassword, verifyPassword } from '../utils/passwordUtils.js'

const JWT_SECRET = process.env.JWT_SECRET || 'hotel_management_secret'

class AuthController {
  async login(req, res) {
    try {
      const { username, password } = req.body

      if (!username || !password) {
        return res.status(400).json({ message: 'Vui lòng nhập đầy đủ tài khoản và mật khẩu.' })
      }

      const account = await authDao.findAccountByUsername(username)
      if (!account || !verifyPassword(password, account.password)) {
        return res.status(401).json({ message: 'Tài khoản hoặc mật khẩu không chính xác.' })
      }

      const user = await userDao.findById(account.account_id)
      const type = user?.type || (String(account.role).toLowerCase() === 'customer' ? 'Customer' : 'Employee')
      const payload = {
        id: account.account_id,
        username: account.username,
        role: account.role,
        type,
      }

      const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '8h' })

      return res.status(200).json({
        message: 'Đăng nhập thành công.',
        token,
        account: {
          id: account.account_id,
          username: account.username,
          role: account.role,
          type,
        },
      })
    } catch (err) {
      return res.status(500).json({ message: err.message })
    }
  }

  async register(req, res) {
    try {
      const { fullName, username, email, password } = req.body

      if (!fullName || !username || !email || !password) {
        return res.status(400).json({ message: 'Vui lòng nhập đầy đủ thông tin đăng ký.' })
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{6,}$/
      if (!emailRegex.test(email)) {
        return res.status(400).json({ message: 'Email không đúng định dạng.' })
      }
      if (!strongPasswordRegex.test(password)) {
        return res.status(400).json({ message: 'Mật khẩu phải có ít nhất 6 ký tự, gồm chữ hoa, chữ thường và số.' })
      }

      const existingAccount = await authDao.findAccountByUsername(username)
      if (existingAccount) {
        return res.status(409).json({ message: 'Tài khoản đã tồn tại. Vui lòng chọn tên khác.' })
      }

      const hashedPassword = hashPassword(password)
      const newAccount = await authDao.createAccount({ fullName, username, email, password: hashedPassword, role: 'Customer' })
      return res.status(201).json({
        message: 'Đăng ký thành công.',
        account: {
          id: newAccount.account_id,
          username: newAccount.username,
          role: newAccount.role,
          email: newAccount.email,
        },
      })
    } catch (err) {
      return res.status(500).json({ message: err.message })
    }
  }
}

export default new AuthController()
