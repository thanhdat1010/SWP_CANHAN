export function securityHeaders(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  next()
}

export function sanitizeBody(req, res, next) {
  const cleanValue = (value) => {
    if (typeof value === 'string') return value.trim()
    if (Array.isArray(value)) return value.map(cleanValue)
    if (value && typeof value === 'object') {
      return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, cleanValue(item)]))
    }
    return value
  }

  if (req.body && typeof req.body === 'object') req.body = cleanValue(req.body)
  next()
}


const requestBuckets = new Map()

export function rateLimit({ windowMs = 60_000, max = 120 } = {}) {
  return (req, res, next) => {
    const key = req.ip || req.headers['x-forwarded-for'] || 'anonymous'
    const now = Date.now()
    const bucket = requestBuckets.get(key) || { start: now, count: 0 }

    if (now - bucket.start > windowMs) {
      bucket.start = now
      bucket.count = 0
    }

    bucket.count += 1
    requestBuckets.set(key, bucket)

    if (bucket.count > max) {
      return res.status(429).json({ success: false, message: 'Bạn thao tác quá nhanh. Vui lòng thử lại sau.' })
    }

    next()
  }
}
