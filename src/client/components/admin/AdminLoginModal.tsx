import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { apiFetch } from '@/lib/api'
import { setAdminToken } from '@/lib/adminAuth'
import { useDialogLightDismiss } from '@/lib/useDialogLightDismiss'

type LoginResponse = {
  token: string
  admin: {
    id: string
    email: string
  }
}

type AdminLoginModalProps = {
  open: boolean
  onClose: () => void
}

let cachedSupportsDisplayTransition: boolean | undefined

function canTransitionDisplay(): boolean {
  if (cachedSupportsDisplayTransition !== undefined) return cachedSupportsDisplayTransition
  if (typeof window === 'undefined' || !window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false
  }
  const probe = document.createElement('div')
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;'
  document.body.appendChild(probe)
  probe.getBoundingClientRect()
  probe.style.display = 'none'
  cachedSupportsDisplayTransition = getComputedStyle(probe).display === 'block'
  probe.remove()
  return cachedSupportsDisplayTransition
}

function supportsTopLayerExit(): boolean {
  if (typeof window === 'undefined') return false
  return Boolean(window.CSS?.supports?.('overlay', 'auto')) && canTransitionDisplay()
}

export function AdminLoginModal({ open, onClose }: AdminLoginModalProps) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const navigate = useNavigate()

  const requestAnimatedClose = useCallback(async () => {
    const dialog = dialogRef.current
    if (!dialog || !dialog.open) {
      onClose()
      return
    }
    if (!supportsTopLayerExit()) {
      dialog.setAttribute('data-closing', '')
      const animations = dialog.getAnimations({ subtree: true })
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((r) => window.setTimeout(r, 400)),
        ])
      }
      if (!dialog.hasAttribute('data-closing')) return
      dialog.removeAttribute('data-closing')
    }
    dialog.close()
  }, [onClose])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open) {
      dialog.removeAttribute('data-closing')
      if (!dialog.open) {
        dialog.showModal()
      }
    } else if (dialog.open) {
      void requestAnimatedClose()
    }
  }, [open, requestAnimatedClose])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    function handleCancel(e: Event) {
      e.preventDefault()
      void requestAnimatedClose()
    }

    function handleNativeClose() {
      dialog?.removeAttribute('data-closing')
      setError('')
      onClose()
    }

    dialog.addEventListener('cancel', handleCancel)
    dialog.addEventListener('close', handleNativeClose)

    return () => {
      dialog.removeEventListener('cancel', handleCancel)
      dialog.removeEventListener('close', handleNativeClose)
    }
  }, [onClose, requestAnimatedClose])

  useDialogLightDismiss(dialogRef, () => {
    void requestAnimatedClose()
  })

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const email = String(form.get('email') ?? '').trim()
    const password = String(form.get('password') ?? '')

    try {
      const result = await apiFetch<LoginResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })
      setAdminToken(result.token)
      formElement.reset()
      setShowPassword(false)
      dialogRef.current?.close()
      navigate('/admin/dashboard', { replace: true })
    } catch (err) {
      const message = (err as Error).message
      if (message.toLowerCase().includes('failed to fetch')) {
        setError('Unable to reach the API server. Check your connection and try again.')
      } else {
        setError(message)
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="admin-login-title"
      {...({ closedby: 'any' } as Record<string, string>)}
      className="cfpo-dialog w-[min(28rem,calc(100vw-2rem))]"
    >
      <div className="relative w-full">
        <button
          type="button"
          onClick={() => void requestAnimatedClose()}
          aria-label="Close sign in"
          className="absolute -top-3 -right-3 z-10 w-9 h-9 rounded-full bg-white text-slate-600 shadow-card flex items-center justify-center hover:bg-mist-100 hover:text-slate-900 transition-colors"
        >
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <div className="relative rounded-[1.8rem] border border-slate-900/10 bg-white p-6 sm:p-8 shadow-card-hover overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-navy-700 via-amber-500 to-navy-950" aria-hidden="true" />

          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-navy-950 mb-4 shadow-card">
              <svg viewBox="0 0 32 32" className="w-8 h-8" aria-hidden="true">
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
            </div>
            <h1 id="admin-login-title" className="text-2xl font-display font-bold text-slate-900">
              Admin Workspace
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Sign in with your administrator credentials
            </p>
          </div>

          {error && (
            <p className="mb-4 rounded-xl border border-amber-300 bg-amber-100 px-4 py-3 text-sm text-amber-900" role="alert">
              {error}
            </p>
          )}

          <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="text-sm font-semibold text-slate-700">Email</label>
              <div className="relative mt-1.5">
                <svg
                  viewBox="0 0 24 24"
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-slate-400"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="5" width="18" height="14" rx="2.5" />
                  <path d="m4 7 8 6 8-6" />
                </svg>
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  required
                  autoFocus
                  autoComplete="email"
                  placeholder="admin@cfpoethiopia.org"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/80 py-3 pl-11 pr-4 text-sm text-slate-900 placeholder:text-slate-400 hover:border-slate-300 focus:border-forest-600 focus:bg-white focus:ring-4 focus:ring-forest-600/10 outline-none transition-all duration-200"
                />
              </div>
            </div>

            <div>
              <label htmlFor="admin-password" className="text-sm font-semibold text-slate-700">Password</label>
              <div className="relative mt-1.5">
                <svg
                  viewBox="0 0 24 24"
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-slate-400"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
                  <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
                  <circle cx="12" cy="15.5" r="1.2" fill="currentColor" stroke="none" />
                </svg>
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/80 py-3 pl-11 pr-11 text-sm text-slate-900 placeholder:text-slate-400 hover:border-slate-300 focus:border-forest-600 focus:bg-white focus:ring-4 focus:ring-forest-600/10 outline-none transition-all duration-200"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:text-slate-700 transition-colors"
                >
                  {showPassword ? (
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M17.94 17.94A10.9 10.9 0 0 1 12 20c-7 0-10-8-10-8a18.5 18.5 0 0 1 5.06-5.94M9.9 4.24A9.1 9.1 0 0 1 12 4c7 0 10 8 10 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <path d="M1 1l22 22" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <Button type="submit" variant="navy" className="w-full" disabled={busy}>
              {busy ? (
                <span className="inline-flex items-center justify-center gap-2.5">
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4 animate-spin"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M12 3a9 9 0 1 0 9 9" opacity="0.35" />
                    <path d="M21 12a9 9 0 0 0-9-9" />
                  </svg>
                  Signing in...
                </span>
              ) : (
                <span className="inline-flex items-center justify-center gap-2.5">
                  Sign in
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              )}
            </Button>
          </form>
        </div>

        <p className="mt-4 text-center text-xs text-mist-100/80">
          Press <kbd className="px-1.5 py-0.5 rounded bg-white/90 text-slate-800 font-mono text-[10px] border border-slate-300">Esc</kbd> or click outside to close
        </p>
      </div>
    </dialog>
  )
}
