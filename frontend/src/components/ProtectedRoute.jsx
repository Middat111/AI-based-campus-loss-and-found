import { Navigate } from 'react-router-dom'
import { getToken } from '../lib/api.js'

// Only lets logged-in users see the page, others go to /login.
export default function ProtectedRoute({ children }) {
  return getToken() ? children : <Navigate to="/login" replace />
}