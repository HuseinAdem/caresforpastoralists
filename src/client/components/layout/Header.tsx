import { useEffect, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { primaryNav, site } from '@/config/site'
import { ButtonLink } from '@/components/ui/Button'
import { useLoginModal } from '@/components/admin/LoginModalContext'
import { getAdminToken } from '@/lib/adminAuth'

const EDGE_DWELL_MS = 200
const RETRACT_GRACE_MS = 280

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openMenu, setOpenMenu] = useState<string | null>(null)
  const [loginRevealed, setLoginRevealed] = useState(false)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const dwellTimer = useRef<number | null>(null)
  const retractTimer = useRef<number | null>(null)
  const reduceMotion = useReducedMotion()
  const { openLogin } = useLoginModal()
  const isLoggedIn = Boolean(getAdminToken())

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpenMenu(null)
        setMobileOpen(false)
        setLoginRevealed(false)
      }
      // Intentional keyboard shortcut (Alt + Shift + L) for authorized staff
      if (e.altKey && e.shiftKey && e.key.toLowerCase() === 'l') {
        e.preventDefault()
        if (!isLoggedIn) {
          openLogin()
        } else {
          setLoginRevealed(true)
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isLoggedIn, openLogin])

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileOpen])

  useEffect(() => {
    return () => {
      if (dwellTimer.current !== null) window.clearTimeout(dwellTimer.current)
      if (retractTimer.current !== null) window.clearTimeout(retractTimer.current)
    }
  }, [])

  function openWithDelay(label: string) {
    if (closeTimer.current) clearTimeout(closeTimer.current)
    setOpenMenu(label)
  }

  function closeWithDelay() {
    closeTimer.current = setTimeout(() => setOpenMenu(null), 120)
  }

  function handleEdgeEnter() {
    if (retractTimer.current !== null) {
      window.clearTimeout(retractTimer.current)
      retractTimer.current = null
    }
    if (loginRevealed || dwellTimer.current !== null) return
    dwellTimer.current = window.setTimeout(() => {
      dwellTimer.current = null
      setLoginRevealed(true)
    }, EDGE_DWELL_MS)
  }

  function handleEdgeLeave() {
    if (dwellTimer.current !== null) {
      window.clearTimeout(dwellTimer.current)
      dwellTimer.current = null
    }
  }

  function handleDockEnter() {
    if (retractTimer.current !== null) {
      window.clearTimeout(retractTimer.current)
      retractTimer.current = null
    }
  }

  function handleDockLeave() {
    handleEdgeLeave()
    if (!loginRevealed) return
    retractTimer.current = window.setTimeout(() => {
      retractTimer.current = null
      setLoginRevealed(false)
    }, RETRACT_GRACE_MS)
  }

  return (
    <header className="sticky top-0 z-40 bg-navy-950/95 backdrop-blur border-b border-mist-50/10 overflow-x-clip">
      <div className="relative mx-auto w-full max-w-content px-6 md:px-10 flex items-center justify-between h-20">
        <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
          <svg viewBox="0 0 32 32" className="w-8 h-8 transition-transform duration-300 group-hover:scale-105" aria-hidden="true">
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
          <span className="font-display text-lg text-mist-50 leading-tight">{site.shortName}</span>
        </Link>

        <nav aria-label="Primary" className="hidden xl:flex items-center gap-0.5">
          {primaryNav.map((item) => (
            <div
              key={item.label}
              className="relative"
              onMouseEnter={() => item.children && openWithDelay(item.label)}
              onMouseLeave={() => item.children && closeWithDelay()}
            >
              {item.href ? (
                <NavLink
                  to={item.href}
                  end={item.href === '/'}
                  className={({ isActive }) =>
                    `relative px-3.5 py-2 text-sm tracking-wide transition-colors duration-200 group ${
                      isActive ? 'text-amber-400' : 'text-mist-50/85 hover:text-amber-400'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {item.label}
                      <span
                        className={`absolute left-3.5 right-3.5 -bottom-0.5 h-px bg-amber-400 origin-left transition-transform duration-300 ${
                          isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                        }`}
                      />
                    </>
                  )}
                </NavLink>
              ) : (
                <button
                  type="button"
                  className="px-3.5 py-2 text-sm tracking-wide text-mist-50/85 hover:text-amber-400 transition-colors duration-200"
                  aria-haspopup="true"
                  aria-expanded={openMenu === item.label}
                  onClick={() => setOpenMenu(openMenu === item.label ? null : item.label)}
                >
                  {item.label}
                </button>
              )}

              <AnimatePresence>
                {item.children && openMenu === item.label && (
                  <motion.div
                    className="absolute left-0 top-full pt-2 w-72"
                    initial={{ opacity: 0, y: reduceMotion ? 0 : -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: reduceMotion ? 0 : -6 }}
                    transition={{ duration: 0.16, ease: 'easeOut' }}
                  >
                    <div className="bg-navy-900 border border-mist-50/10 rounded-lg shadow-card py-2">
                      {item.children.map((child) => (
                        <Link
                          key={child.href}
                          to={child.href}
                          onClick={() => setOpenMenu(null)}
                          className="block px-4 py-2.5 text-sm text-mist-50/85 hover:text-amber-400 hover:bg-mist-50/5 transition-colors duration-150"
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </nav>

        <div className="hidden xl:flex items-center gap-4 pr-28 2xl:pr-4">
          <ButtonLink to="/get-involved/donate" variant="primary">
            Donate
          </ButtonLink>
        </div>

        <button
          type="button"
          className="xl:hidden text-mist-50 p-2 -mr-2"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
        >
          <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <motion.g
              initial={{ opacity: 1, scale: 1 }}
              animate={mobileOpen ? { opacity: 0, scale: 0.5 } : { opacity: 1, scale: 1 }}
              transition={{ duration: reduceMotion ? 0.1 : 0.18 }}
              style={{ transformOrigin: '12px 12px' }}
            >
              <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
            </motion.g>
            <motion.g
              initial={{ opacity: 0, scale: 0.5 }}
              animate={mobileOpen ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.5 }}
              transition={{ duration: reduceMotion ? 0.1 : 0.18 }}
              style={{ transformOrigin: '12px 12px' }}
            >
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </motion.g>
          </svg>
        </button>
      </div>

      {/* Stealth right-edge Login portal: only a 12px edge sensor is active when
          idle (zero overlap near Donate). Requires intentional dwell (200ms) on
          the far-right hairline, keyboard focus, or Alt+Shift+L to glide out
          from right to left. */}
      <div
        className="pointer-events-none hidden xl:flex items-center justify-end absolute right-0 top-1/2 -translate-y-1/2 z-50 h-12"
        onMouseEnter={handleDockEnter}
        onMouseLeave={handleDockLeave}
      >
        <div
          data-revealed={loginRevealed ? 'true' : 'false'}
          className="cfpo-login-dock relative flex items-center justify-end"
        >
          {/* Minimal 12px edge sensor at the extreme right border */}
          <div
            onMouseEnter={handleEdgeEnter}
            onMouseLeave={handleEdgeLeave}
            onClick={() => setLoginRevealed(true)}
            className="pointer-events-auto absolute right-0 top-1/2 -translate-y-1/2 h-11 w-3 z-20 flex items-center justify-end pr-0.5 cursor-pointer"
            aria-hidden="true"
          >
            <span
              className={`block h-4 w-[2px] rounded-full transition-all duration-300 ${
                loginRevealed ? 'bg-amber-400 h-5' : 'bg-mist-50/15 hover:bg-amber-400/50'
              }`}
            />
          </div>

          {/* Horizontal line drawing right-to-left on reveal */}
          <span
            className="cfpo-login-line mr-1.5 rounded-full pointer-events-none"
            aria-hidden="true"
          />

          {isLoggedIn ? (
            <Link
              to="/admin/dashboard"
              aria-label="Dashboard"
              onFocus={() => setLoginRevealed(true)}
              onBlur={() => setLoginRevealed(false)}
              className={`cfpo-login-trigger inline-flex items-center gap-2 rounded-l-full border border-r-0 border-amber-400/35 bg-navy-900/95 py-2 pl-3 pr-4 text-xs font-semibold tracking-wide text-mist-50 shadow-[0_8px_24px_-6px_rgba(244,163,0,0.28)] backdrop-blur-md hover:border-amber-400/70 hover:bg-navy-800 hover:text-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                loginRevealed ? 'pointer-events-auto' : 'pointer-events-none focus-visible:pointer-events-auto'
              }`}
            >
              <span className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500/15 text-amber-400 ring-1 ring-amber-400/35">
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3Z" />
                  <path d="m9.5 12 1.8 1.8 3.5-3.8" />
                </svg>
                <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-forest-500 ring-2 ring-navy-900" aria-hidden="true" />
              </span>
              <span className="whitespace-nowrap">Dashboard</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => {
                setLoginRevealed(false)
                openLogin()
              }}
              onFocus={() => setLoginRevealed(true)}
              onBlur={() => setLoginRevealed(false)}
              aria-label="Login"
              className={`cfpo-login-trigger inline-flex items-center gap-2 rounded-l-full border border-r-0 border-mist-50/20 bg-navy-900/95 py-2 pl-2.5 pr-4 text-xs font-semibold tracking-wide text-mist-50 shadow-[0_8px_24px_-6px_rgba(10,25,48,0.65)] backdrop-blur-md hover:border-amber-400/60 hover:bg-navy-800 hover:text-amber-400 hover:shadow-[0_10px_28px_-6px_rgba(244,163,0,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                loginRevealed ? 'pointer-events-auto' : 'pointer-events-none focus-visible:pointer-events-auto'
              }`}
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500/15 text-amber-400 ring-1 ring-amber-400/30">
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="4.5" y="10.5" width="15" height="9.5" rx="2.5" />
                  <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
                </svg>
              </span>
              <span className="whitespace-nowrap">Login</span>
              <span className="h-3.5 w-[2px] rounded-full bg-amber-400/70" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="xl:hidden border-t border-mist-50/10 bg-navy-950 overflow-y-auto"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduceMotion ? 0.15 : 0.28, ease: [0.22, 1, 0.36, 1] }}
            style={{ maxHeight: '75vh' }}
          >
            <div className="px-6 py-4 flex flex-col gap-1">
              {primaryNav.map((item) => (
                <div key={item.label} className="py-1">
                  {item.href ? (
                    <Link
                      to={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="block py-2.5 text-mist-50 text-base active:text-amber-400 transition-colors"
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <span className="block py-2 text-mist-50/60 text-xs uppercase tracking-wide font-mono">
                      {item.label}
                    </span>
                  )}
                  {item.children && (
                    <div className="pl-3 flex flex-col gap-0.5 border-l border-mist-50/15 ml-1">
                      {item.children.map((child) => (
                        <Link
                          key={child.href}
                          to={child.href}
                          onClick={() => setMobileOpen(false)}
                          className="py-2 text-sm text-mist-50/75 active:text-amber-400 transition-colors"
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <ButtonLink to="/get-involved/donate" variant="primary" className="mt-3 w-full">
                Donate
              </ButtonLink>
              {isLoggedIn ? (
                <Link
                  to="/admin/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3 font-body font-semibold text-sm tracking-wide transition-colors duration-200 bg-navy-900 border border-amber-400/40 text-amber-400 hover:bg-navy-800"
                >
                  Dashboard
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => { setMobileOpen(false); openLogin() }}
                  className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3 font-body font-semibold text-sm tracking-wide transition-colors duration-200 bg-transparent border border-mist-50/25 text-mist-50 hover:bg-mist-50/10"
                >
                  Login
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
