import { Navigate, useLocation } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
export const Spinner = () => <div className="flex justify-center py-20"><Loader2 className="animate-spin text-royal" /></div>
export function RequireAuth({ children }: { children: JSX.Element }) {
  const { user, loading } = useAuth(); const loc = useLocation()
  if (loading) return <Spinner />
  if (!user) return <Navigate to="/signin" state={{ from: loc.pathname }} replace />
  return children
}
// UI convenience only. Real protection is enforced by database Row Level Security.
export function RequireAdmin({ children }: { children: JSX.Element }) {
  const { isAdmin, loading } = useAuth()
  if (loading) return <Spinner />
  return isAdmin ? children : <Navigate to="/dashboard" replace />
}
