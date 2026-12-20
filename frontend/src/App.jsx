import { Navigate, Route, Routes } from 'react-router-dom'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Browse from './pages/Browse.jsx'
import ReportItem from './pages/ReportItem.jsx'
import ItemDetail from './pages/ItemDetail.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/items" element={<ProtectedRoute><Browse /></ProtectedRoute>} />
      <Route path="/my-items" element={<ProtectedRoute><Browse mine /></ProtectedRoute>} />
      <Route path="/items/:id" element={<ProtectedRoute><ItemDetail /></ProtectedRoute>} />
      <Route path="/report" element={<ProtectedRoute><ReportItem /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default App