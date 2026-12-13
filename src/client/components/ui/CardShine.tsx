type CardShineProps = {
  /** 'photo' = bright sheen for imagery, 'card' = subtle forest tint for white cards */
  tone?: 'photo' | 'card'
}

/**
 * Diagonal shine sweep shared by every card on the site. Requires an ancestor
 * with `group` (hover trigger) and `relative overflow-hidden` (clipping).
 */
export function CardShine({ tone = 'photo' }: CardShineProps) {
  const sheen = tone === 'photo' ? 'via-white/25' : 'via-forest-600/[0.09]'
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent ${sheen} to-transparent -translate-x-[150%] transition-transform duration-700 ease-smooth group-hover:translate-x-[450%]`}
    />
  )
}
