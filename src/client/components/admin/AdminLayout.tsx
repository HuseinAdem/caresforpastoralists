import { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { clearAdminToken } from '@/lib/adminAuth'
import { site } from '@/config/site'
import { Button } from '@/components/ui/Button'
import { useRouteSEO } from '@/lib/seo'

export function AdminLayout({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  useRouteSEO()

  function handleLogout() {
    clearAdminToken()
    navigate('/', { replace: true })
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="mx-auto w-full max-w-content px-6 md:px-10 flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2.5">
            <svg viewBox="0 0 32 32" className="w-7 h-7" aria-hidden="true">
              <rect width="32" height="32" rx="7" fill="#F4A300" />
              <path
                d="M4 18 L10 18 L13 11 L17 22 L20 15 L23 18 L28 18"
                stroke="#102542"
                strokeWidth="2.2"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="font-display text-base font-bold text-slate-900">{site.shortName} Admin</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            >
              View Website
            </Link>
            <Button type="button" variant="ghost" onClick={handleLogout} className="text-slate-600 hover:text-slate-900">
              Logout
            </Button>
          </div>
        </div>
      </header>
      <main className="py-8">
        {children}
      </main>
    </div>
  )
}
