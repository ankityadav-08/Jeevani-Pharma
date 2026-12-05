import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { supabaseReady } from '../../lib/supabase.js'
import SetupNotice from '../ui/SetupNotice.jsx'

export default function RequireAdmin({ children }) {
  const { session, isAdmin, loading } = useAuth()
  const loc = useLocation()

  if (!supabaseReady) return <div className="mx-auto max-w-xl p-6"><SetupNotice /></div>
  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center">
        <span className="h-8 w-8 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" aria-label="Loading" />
      </div>
    )
  }
  if (!session || !isAdmin) return <Navigate to="/admin/login" replace state={{ from: loc.pathname }} />
  return children
}
