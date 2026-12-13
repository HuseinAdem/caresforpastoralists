type RiftDividerProps = {
  className?: string
  color?: string
  orientation?: 'horizontal' | 'vertical'
}

/**
 * The rift line is this site's signature device: a jagged fault-line stroke
 * that stands in for the ordinary <hr>, echoing the organization's namesake
 * geological feature. Reused as a section divider, a stat separator, and a
 * hover underline so it reads as structural rather than decorative.
 */
export function RiftDivider({ className = '', color = '#0B6E4F', orientation = 'horizontal' }: RiftDividerProps) {
  if (orientation === 'vertical') {
    return (
      <svg viewBox="0 0 24 120" className={className} preserveAspectRatio="none" aria-hidden="true">
        <path
          d="M12 0 L18 20 L6 40 L18 60 L6 80 L18 100 L12 120"
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 400 24" className={className} preserveAspectRatio="none" aria-hidden="true">
      <path
        d="M0 12 L60 12 L76 4 L96 20 L114 12 L160 12 L176 4 L196 20 L214 12 L260 12 L276 4 L296 20 L314 12 L400 12"
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
