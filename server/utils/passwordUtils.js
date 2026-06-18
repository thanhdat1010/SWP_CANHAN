import crypto from 'crypto'

const HASH_PREFIX = 'scrypt'
const KEY_LENGTH = 64

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex')
  const derivedKey = crypto.scryptSync(String(password), salt, KEY_LENGTH).toString('hex')
  return `${HASH_PREFIX}:${salt}:${derivedKey}`
}

export function verifyPassword(password, storedPassword) {
  if (!storedPassword) return false
  const value = String(storedPassword)

  // Backward-compatible mode for old seed/demo accounts.
  // New registered accounts are always saved in scrypt format.
  if (!value.startsWith(`${HASH_PREFIX}:`)) {
    const left = Buffer.from(String(password))
    const right = Buffer.from(value)
    return left.length === right.length && crypto.timingSafeEqual(left, right)
  }

  const [, salt, storedKey] = value.split(':')
  if (!salt || !storedKey) return false
  const derivedKey = crypto.scryptSync(String(password), salt, KEY_LENGTH).toString('hex')
  const left = Buffer.from(storedKey, 'hex')
  const right = Buffer.from(derivedKey, 'hex')
  return left.length === right.length && crypto.timingSafeEqual(left, right)
}
