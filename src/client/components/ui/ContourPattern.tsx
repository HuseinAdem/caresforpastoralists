type ContourPatternProps = {
  className?: string
  stroke?: string
  opacity?: number
}

/**
 * Layered topographic contour lines, evoking the escarpment terrain of the
 * Ethiopian pastoral landscapes. Used as a quiet atmospheric backdrop, never as foreground content.
 */
export function ContourPattern({ className = '', stroke = '#F4A300', opacity = 0.18 }: ContourPatternProps) {
  return (
    <svg
      viewBox="0 0 1200 600"
      className={className}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      style={{ opacity }}
    >
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path
          key={i}
          d={`M-50 ${120 + i * 70} C 200 ${40 + i * 70}, 350 ${200 + i * 70}, 600 ${100 + i * 70} S 1000 ${40 + i * 70}, 1250 ${140 + i * 70}`}
          fill="none"
          stroke={stroke}
          strokeWidth="1.5"
        />
      ))}
    </svg>
  )
}
