import { Navigate, Outlet } from 'react-router'
import { getToken } from '../data/api/authStorage'

export function RequireAuth() {
  if (!getToken()) return <Navigate to="/login" replace />
  return <Outlet />
}
