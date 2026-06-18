import sql from 'mssql'
import dotenv from 'dotenv'

dotenv.config()

const dbName = process.env.DB_DATABASE || process.env.DB_NAME || 'hotel_management'

const config = {
  user: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD || '123456',
  server: process.env.DB_SERVER || 'localhost',
  database: dbName,
  port: Number(process.env.DB_PORT || 1433),
  options: {
    encrypt: process.env.DB_ENCRYPT === 'true',
    trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE !== 'false',
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },
  connectionTimeout: 10000,
  requestTimeout: 30000,
}

let connected = false
let pool = null

export async function connectDB() {
  if (process.env.USE_MOCK_DB === 'true') {
    connected = false
    pool = null
    console.log('Đang chạy bằng dữ liệu mẫu vì USE_MOCK_DB=true.')
    return null
  }

  try {
    pool = await sql.connect(config)
    connected = true
    console.log(`Đã kết nối SQL Server database: ${config.database}`)
    return pool
  } catch (err) {
    connected = false
    pool = null
    console.warn('Không kết nối được SQL Server:', err.message)
    console.warn('Server vẫn chạy bằng dữ liệu mẫu để frontend có thể hoạt động.')
    return null
  }
}

export function isDbConnected() {
  return connected
}

export function getPool() {
  return pool
}

export { sql }
