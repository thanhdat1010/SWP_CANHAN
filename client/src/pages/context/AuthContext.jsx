import { createContext, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = window.localStorage.getItem('user')
      return stored ? JSON.parse(stored) : null
    } catch {
      return null
    }
  })

  const login = (userData) => {
    try {
      window.localStorage.setItem('user', JSON.stringify(userData))
    } catch {
      // ignore localStorage error
    }
    setUser(userData)
  }

  const logout = () => {
    try {
      window.localStorage.removeItem('user')
      window.localStorage.removeItem('token')
    } catch {
      // ignore localStorage error
    }
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export default AuthContext
