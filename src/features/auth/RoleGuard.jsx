import { Navigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { DASHBOARD_PATHS } from '@/utils/constants'

export function RoleGuard({ children, allowedRoles = [] }) {
  const { user } = useAuth()

  if (!user) return <Navigate to="/login" replace />

  if (allowedRoles.length && !allowedRoles.includes(user.role)) {
    return <Navigate to={DASHBOARD_PATHS[user.role] || '/'} replace />
  }

  return children
}
