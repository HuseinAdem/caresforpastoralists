import { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { getAdminToken } from '@/lib/adminAuth'

export function PublicRoute({ children }: { children: ReactNode }) {
  if (getAdminToken()) {
    return <Navigate to="/admin/dashboard" replace />
  }
  return <>{children}</>
}
