import { ReactNode } from 'react'
import { useRouteSEO } from '@/lib/seo'

export function AdminLayout({ children }: { children: ReactNode }) {
  useRouteSEO()

  return <div className="min-h-screen bg-slate-100">{children}</div>
}
