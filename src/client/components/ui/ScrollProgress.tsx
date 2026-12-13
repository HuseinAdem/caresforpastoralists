import { motion, useScroll, useSpring } from 'framer-motion'

/**
 * A minimal hairline scroll indicator pinned above the header, filling smoothly
 * as the visitor moves down the page.
 */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 32, restDelta: 0.001 })

  return (
    <motion.div
      className="fixed top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-forest-500 via-amber-400 to-amber-500 origin-left z-50"
      style={{ scaleX }}
      aria-hidden="true"
    />
  )
}
