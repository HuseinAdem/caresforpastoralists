import type { AnchorHTMLAttributes, ButtonHTMLAttributes, PropsWithChildren } from 'react'
import { Link } from 'react-router-dom'

type Variant = 'primary' | 'secondary' | 'ghost' | 'navy'

const variantClasses: Record<Variant, string> = {
  primary: 'bg-amber-500 text-slate-900 hover:bg-amber-400 shadow-sm hover:shadow-card',
  navy: 'bg-navy-950 text-mist-50 hover:bg-navy-800 shadow-sm hover:shadow-card',
  secondary: 'bg-transparent border border-mist-100/70 text-mist-50 hover:bg-mist-50 hover:text-slate-900',
  ghost: 'bg-transparent text-forest-600 hover:text-forest-700 px-0',
}

const base =
  'inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3 font-body font-semibold text-sm tracking-wide transition-all duration-200 ease-smooth active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none'

type LinkProps = PropsWithChildren<{
  to: string
  variant?: Variant
  className?: string
}>

export function ButtonLink({ to, variant = 'primary', className = '', children }: LinkProps) {
  return (
    <Link to={to} className={`${base} ${variantClasses[variant]} ${className}`}>
      {children}
    </Link>
  )
}

export function ExternalButtonLink({
  href,
  variant = 'primary',
  className = '',
  children,
  ...rest
}: PropsWithChildren<{ href: string; variant?: Variant; className?: string }> &
  AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a href={href} className={`${base} ${variantClasses[variant]} ${className}`} {...rest}>
      {children}
    </a>
  )
}

export function Button({
  variant = 'primary',
  className = '',
  children,
  ...rest
}: PropsWithChildren<{ variant?: Variant; className?: string }> & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={`${base} ${variantClasses[variant]} ${className}`} {...rest}>
      {children}
    </button>
  )
}
