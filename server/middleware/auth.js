import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'hotel_management_secret'

export default function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization || req.headers.Authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized: Missing token' })
  }

  const token = authHeader.split(' ')[1]
  try {
    const decoded = jwt.verify(token, JWT_SECRET)
    req.user = {
      id: decoded.id,
      username: decoded.username,
      role: decoded.role,
      type: decoded.type,
    }
    next()
  } catch (err) {
    return res.status(401).json({ message: 'Unauthorized: Invalid token' })
  }
}
