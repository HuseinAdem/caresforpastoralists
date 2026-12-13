import { useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { useLoginModal } from './LoginModalContext'

/**
 * Deep-link handler for /admin/login: opens the login modal over the current
 * page, then redirects to home so the site stays mounted behind the popup.
 */
export function LoginRedirect() {
  const { openLogin } = useLoginModal()

  useEffect(() => {
    openLogin()
  }, [openLogin])

  return <Navigate to="/" replace />
}
