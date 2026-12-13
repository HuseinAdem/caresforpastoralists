import type { PropsWithChildren } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

type RevealProps = PropsWithChildren<{
  className?: string
  delay?: number
  y?: number
  /** Use for grids where children stagger in one after another. */
  index?: number
}>

/**
 * Fades and lifts content into place as it scrolls into view. Runs once
 * per element and collapses to a simple opacity fade when the visitor
 * has requested reduced motion.
 */
export function Reveal({ children, className = '', delay = 0, y = 20, index }: RevealProps) {
  const reduceMotion = useReducedMotion()
  const computedDelay = delay + (index ? Math.min(index * 0.08, 0.4) : 0)

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: reduceMotion ? 0 : y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: reduceMotion ? 0.2 : 0.6, delay: computedDelay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}
