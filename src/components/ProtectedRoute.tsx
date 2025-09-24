import { Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import type { RootState } from '../store'

export default function ProtectedRoute({ children }: { children: JSX.Element }) {
  const { user, loading } = useSelector((s: RootState) => s.auth)
  if (loading) return <div className="p-6">Loading...</div>
  if (!user) return <Navigate to="/login" replace />
  return children
}

