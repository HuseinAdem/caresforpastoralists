import { useState, type FormEvent } from 'react'
import { Button } from './Button'
import { apiFetch } from '@/lib/api'

export function Newsletter() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'submitting' | 'submitted' | 'error'>('idle')
  const [error, setError] = useState('')

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!email) return
    setStatus('submitting')
    setError('')

    try {
      await apiFetch('/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email }),
      })
      setStatus('submitted')
      setEmail('')
    } catch (err) {
      setStatus('error')
      setError((err as Error).message)
    }
  }

  return (
    <div className="flex flex-col gap-2 w-full max-w-md">
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 w-full">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          type="email"
          required
          autoComplete="email"
          placeholder="Your email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="flex-1 bg-transparent border border-mist-100/40 rounded-xl px-4 py-3 text-sm text-mist-50 placeholder:text-mist-100/50 focus:border-amber-400"
        />
        <Button type="submit" variant="primary" disabled={status === 'submitting'}>
          {status === 'submitting' ? 'Subscribing...' : 'Subscribe'}
        </Button>
      </form>
      {status === 'submitted' && (
        <p className="text-xs text-amber-400" role="status">
          Thanks — you're on the list.
        </p>
      )}
      {status === 'error' && (
        <p className="text-xs text-amber-300" role="alert">
          {error || 'Subscription failed. Please try again.'}
        </p>
      )}
    </div>
  )
}
