import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { connectDB, isDbConnected } from './config/db.js'
import authRoutes from './routes/authRoutes.js'
import roomRoutes from './routes/roomRoutes.js'
import profileRoutes from './routes/profileRoutes.js'
import reservationRoutes from './routes/reservationRoutes.js'
import serviceRoutes from './routes/serviceRoutes.js'
import invoiceRoutes from './routes/invoiceRoutes.js'
import reportRoutes from './routes/reportRoutes.js'
import customerRoutes from './routes/customerRoutes.js'
import employeeRoutes from './routes/employeeRoutes.js'
import auditRoutes from './routes/auditRoutes.js'
import { rateLimit, sanitizeBody, securityHeaders } from './middlewares/securityMiddleware.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true,
}))
app.use(securityHeaders)
app.use(rateLimit({ windowMs: 60_000, max: 240 }))
app.use(express.json({ limit: '2mb' }))
app.use(sanitizeBody)

await connectDB()

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'HSRM API đang hoạt động.', databaseConnected: isDbConnected() })
})

app.use('/api/auth', authRoutes)
app.use('/api/profile', profileRoutes)
app.use('/api/rooms', roomRoutes)
app.use('/api/reservations', reservationRoutes)
app.use('/api/services', serviceRoutes)
app.use('/api/invoices', invoiceRoutes)
app.use('/api/reports', reportRoutes)
app.use('/api/customers', customerRoutes)
app.use('/api/employees', employeeRoutes)
app.use('/api/audit-logs', auditRoutes)

app.get('/', (req, res) => {
  res.send('HSRM Hotel Reservation API is running.')
})

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Không tìm thấy API.' })
})

app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ success: false, message: 'Lỗi hệ thống. Vui lòng thử lại.' })
})

app.listen(PORT, () => {
  console.log('==================================================')
  console.log(`HSRM Server: http://localhost:${PORT}`)
  console.log(`Database: ${isDbConnected() ? 'SQL Server connected' : 'mock data mode'}`)
  console.log('==================================================')
})
