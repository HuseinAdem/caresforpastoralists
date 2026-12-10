import { clearAdminToken } from './adminAuth'

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api'
export const API_BASE_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '')

export function resolveImageUrl(image: string | null | undefined): string {
  if (!image) {
    return 'https://picsum.photos/seed/default-image/1200/700'
  }
  const localUploadMatch = /^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?(\/uploads\/.+)$/i.exec(image)
  if (localUploadMatch?.[1]) {
    return `${API_BASE_ORIGIN}${localUploadMatch[1]}`
  }
  if (image.startsWith('http://') || image.startsWith('https://')) {
    return image
  }
  if (image.startsWith('/')) {
    return `${API_BASE_ORIGIN}${image}`
  }
  return `${API_BASE_ORIGIN}/${image}`
}

// Idempotent requests retry through transient network failures — covers the
// window where the API child is still booting (tsx compile + MySQL connect)
// or a connection blip occurs. Writes are never retried (no double-submit).
const NETWORK_RETRY_DELAYS_MS = [500, 1000, 2000]

function isIdempotent(init?: RequestInit): boolean {
  const method = (init?.method ?? 'GET').toUpperCase()
  return method === 'GET' || method === 'HEAD'
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const maxAttempts = isIdempotent(init) ? NETWORK_RETRY_DELAYS_MS.length + 1 : 1
  const isFormData = typeof FormData !== 'undefined' && init?.body instanceof FormData
  let response: Response | undefined

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      response = await fetch(`${API_BASE_URL}${path}`, {
        ...init,
        headers: {
          ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
          ...(init?.headers ?? {}),
        },
      })
      break
    } catch {
      if (attempt === maxAttempts - 1) {
        throw new Error(
          'API server is unreachable. It may still be starting up — try again in a moment.',
        )
      }
      await new Promise((resolve) =>
        setTimeout(resolve, NETWORK_RETRY_DELAYS_MS[attempt] ?? 2000),
      )
    }
  }

  if (!response) {
    throw new Error('API server is unreachable. It may still be starting up — try again in a moment.')
  }

  if (!response.ok) {
    const payload = await response.json().catch(() => null)
    const message =
      payload?.message ||
      payload?.error?.message ||
      `Request failed with status ${response.status}`
    // An expired/invalid admin token should not linger in storage — clear it
    // so RequireAdmin redirects to the login modal on the next navigation.
    if (response.status === 401 && (path.startsWith('/admin') || path === '/auth/me')) {
      clearAdminToken()
    }
    const error = new Error(message) as Error & { status?: number }
    error.status = response.status
    throw error
  }

  return response.json() as Promise<T>
}

// 'YYYY-MM-DD' strings parse as UTC midnight in `new Date()`, which renders
// as the previous day in negative-UTC-offset timezones. Parse date-only
// values as local dates instead.
export function parseDateOnly(value: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  if (match) {
    return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  }
  return new Date(value)
}

const defaultDateFormatter = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
})

export function formatDateSafe(value: string, dateOnly = false): string {
  const dt = dateOnly ? parseDateOnly(value) : new Date(value)
  if (Number.isNaN(dt.getTime())) return value
  return defaultDateFormatter.format(dt)
}

export async function checkApiHealth(): Promise<{ status: string; dbConnected: boolean; timestamp: string }> {
  return apiFetch('/health')
}
