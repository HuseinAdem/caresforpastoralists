import { site } from '@/config/site'

type SocialKey = keyof typeof site.social

const socialIcons: Record<SocialKey, JSX.Element> = {
  whatsapp: (
    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.79.47 3.47 1.29 4.93L2 22l5.29-1.38a9.9 9.9 0 0 0 4.75 1.21h.01c5.46 0 9.9-4.45 9.9-9.92C21.96 6.45 17.5 2 12.04 2Zm5.8 14.03c-.24.68-1.38 1.32-1.9 1.36-.5.05-1 .27-3.4-.71-2.87-1.18-4.7-4.05-4.85-4.24-.14-.19-1.16-1.55-1.16-2.95 0-1.4.73-2.09 1-2.38.24-.26.53-.32.7-.32.18 0 .35 0 .5.01.17.01.38-.06.6.46.24.57.8 1.98.87 2.12.07.15.12.32.02.51-.1.19-.15.31-.29.48-.15.17-.31.38-.44.5-.15.15-.3.31-.13.6.17.3.76 1.25 1.63 2.02 1.12 1 2.06 1.31 2.36 1.46.3.15.47.13.65-.08.17-.2.73-.85.93-1.14.19-.29.38-.24.64-.15.26.1 1.66.79 1.94.93.29.15.48.22.55.34.07.13.07.75-.17 1.43Z" fill="currentColor" stroke="none" />
  ),
  facebook: (
    <path d="M13.5 21v-7.5h2.5l.5-3H13.5V8.5c0-.9.25-1.5 1.55-1.5H16.5V4.3c-.27-.04-1.2-.12-2.28-.12-2.25 0-3.8 1.37-3.8 3.9V10.5H8v3h2.42V21h3.08Z" />
  ),
  twitter: (
    <path d="M18.9 4.5h2.7l-5.9 6.75L22.6 19.5h-5.44l-4.26-5.57-4.87 5.57H5.32l6.31-7.22L4.4 4.5h5.58l3.85 5.1 5.07-5.1Zm-.95 13.4h1.5L8.13 6.02H6.52L17.95 17.9Z" />
  ),
  instagram: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="4.5" />
      <circle cx="12" cy="12" r="3.6" />
      <circle cx="16.9" cy="7.1" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  linkedin: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="2.5" />
      <path d="M8.2 10.2v6M8.2 7.9v.02M11.6 16.2v-3.4c0-1.2.7-2 1.9-2s1.8.8 1.8 2v3.4" />
    </>
  ),
  youtube: (
    <>
      <rect x="3.5" y="6.5" width="17" height="11" rx="3" />
      <path d="M10.3 9.8v4.4l4-2.2-4-2.2Z" fill="currentColor" stroke="none" />
    </>
  ),
}

const labels: Record<SocialKey, string> = {
  whatsapp: 'WhatsApp',
  facebook: 'Facebook',
  twitter: 'X (Twitter)',
  instagram: 'Instagram',
  linkedin: 'LinkedIn',
  youtube: 'YouTube',
}

type SocialLinksProps = {
  className?: string
  iconClassName?: string
  variant?: 'dark' | 'light'
}

const variantClasses = {
  dark: 'border-mist-50/20 text-mist-100/75 hover:text-navy-950 hover:bg-amber-400 hover:border-amber-400',
  light: 'border-slate-900/12 text-slate-500 hover:text-white hover:bg-forest-600 hover:border-forest-600',
}

export function SocialLinks({ className = '', iconClassName = 'w-4 h-4', variant = 'dark' }: SocialLinksProps) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {(Object.keys(site.social) as SocialKey[]).map((key) => (
        (() => {
          const href = site.social[key]
          const isDirectLink = href.startsWith('tel:') || href.startsWith('mailto:')

          return (
        <a
          key={key}
          href={href}
          target={isDirectLink ? undefined : '_blank'}
          rel={isDirectLink ? undefined : 'noopener noreferrer'}
          aria-label={labels[key]}
          className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all duration-200 ease-smooth ${variantClasses[variant]}`}
        >
          <svg
            viewBox="0 0 24 24"
            className={iconClassName}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {socialIcons[key]}
          </svg>
        </a>
          )
        })()
      ))}
    </div>
  )
}
