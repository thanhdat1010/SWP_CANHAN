import { Navigate } from 'react-router-dom'
import { useContext } from 'react'
import AuthContext from '../context/AuthContext'

export default function ProtectedRoute({ children }) {
  const { user } = useContext(AuthContext)
  const token = window.localStorage.getItem('token')
  const storedUser = window.localStorage.getItem('user')

  if (!user && (!token || !storedUser)) {
    return <Navigate to="/login" replace />
  }

  return children
}
