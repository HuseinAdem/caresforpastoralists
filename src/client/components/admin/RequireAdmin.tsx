import { useEffect, useState, type ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { clearAdminToken, getAdminToken } from '@/lib/adminAuth'
import { verifyAdminSession } from '@/lib/adminApi'

export function RequireAdmin({ children }: { children: ReactNode }) {
  const token = getAdminToken()
  const [status, setStatus] = useState<'checking' | 'valid' | 'invalid'>(
    token ? 'checking' : 'invalid',
  )

  useEffect(() => {
    let active = true
    if (!token) {
      setStatus('invalid')
      return
    }

    verifyAdminSession()
      .then(() => {
        if (active) setStatus('valid')
      })
      .catch((err: Error & { status?: number }) => {
        if (!active) return
        if (err.status === 401 || err.status === 403) {
          clearAdminToken()
          setStatus('invalid')
        } else {
          // Transient network error: keep token so dashboard can show an honest API error
          setStatus('valid')
        }
      })

    return () => {
      active = false
    }
  }, [token])

  if (status === 'invalid') {
    return <Navigate to="/admin/login" replace />
  }

  if (status === 'checking') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-sm text-slate-600 font-medium">Verifying admin session...</p>
      </div>
    )
  }

  return <>{children}</>
}
