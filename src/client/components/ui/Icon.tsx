import type { IconName } from '@/types'

const paths: Record<IconName, JSX.Element> = {
  livelihoods: (
    <>
      <path d="M4 20h16" />
      <path d="M7 20V11l5-4 5 4v9" />
      <path d="M10 20v-5h4v5" />
    </>
  ),
  nature: (
    <>
      <path d="M12 3c3 3 5 6 5 9a5 5 0 0 1-10 0c0-3 2-6 5-9Z" />
      <path d="M12 21v-6" />
    </>
  ),
  health: (
    <>
      <path d="M4 12h4l2-5 4 10 2-5h4" />
    </>
  ),
  education: (
    <>
      <path d="M3 8l9-4 9 4-9 4-9-4Z" />
      <path d="M7 10.5V15c0 1.5 2.5 3 5 3s5-1.5 5-3v-4.5" />
    </>
  ),
  water: (
    <>
      <path d="M12 3c3 4 6 8 6 11.5A6 6 0 0 1 6 14.5C6 11 9 7 12 3Z" />
    </>
  ),
  peace: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 3.5V12l6 3" />
    </>
  ),
  governance: (
    <>
      <path d="M4 9l8-4 8 4" />
      <path d="M6 10v7" />
      <path d="M10 10v7" />
      <path d="M14 10v7" />
      <path d="M18 10v7" />
      <path d="M4 19h16" />
    </>
  ),
  leadership: (
    <>
      <circle cx="12" cy="8" r="3" />
      <path d="M6 20c0-3.2 2.7-5.5 6-5.5s6 2.3 6 5.5" />
    </>
  ),
  operations: (
    <>
      <circle cx="12" cy="12" r="3.5" />
      <path d="M12 3v3" />
      <path d="M12 18v3" />
      <path d="M3 12h3" />
      <path d="M18 12h3" />
      <path d="M5.6 5.6l2.1 2.1" />
      <path d="M16.3 16.3l2.1 2.1" />
      <path d="M18.4 5.6l-2.1 2.1" />
      <path d="M7.7 16.3l-2.1 2.1" />
    </>
  ),
  community: (
    <>
      <circle cx="8" cy="9" r="2.3" />
      <circle cx="16" cy="9" r="2.3" />
      <path d="M4.5 18c0-2.1 1.7-3.8 3.8-3.8h.2c2.1 0 3.8 1.7 3.8 3.8" />
      <path d="M11.5 18c0-2.1 1.7-3.8 3.8-3.8h.2c2.1 0 3.8 1.7 3.8 3.8" />
    </>
  ),
}

export function Icon({ name, className = 'w-6 h-6' }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  )
}
