import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-[#CFCBCA]">
        <span className="spinner text-[#b58290]" style={{ width: '2rem', height: '2rem' }} />
        <span className="eyebrow">Loading</span>
      </div>
    )
  }
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role?.slug)) return <Navigate to="/" replace />

  return children
}
