import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { HeroBackdrop } from './HeroBackdrop'
import { ContourPattern } from './ContourPattern'
import { RiftDivider } from './RiftDivider'
import { Container } from './Container'

type PageHeroProps = {
  eyebrow: string
  title: string
  description?: string
  children?: ReactNode
}

/**
 * Shared page hero — visually identical to the Home hero: the same
 * HeroBackdrop slideshow, navy gradient overlays, contour texture, and
 * staggered motion typography. Used by every top-level page for consistency.
 */
export function PageHero({ eyebrow, title, description, children }: PageHeroProps) {
  const reduceMotion = useReducedMotion()

  return (
    <section className="relative flex items-center bg-navy-950 overflow-hidden min-h-[clamp(410px,calc(100dvh-5rem-5rem),560px)] border-b border-mist-50/10">
      <HeroBackdrop />
      <div className="absolute inset-0 bg-gradient-to-br from-navy-950/90 via-navy-950/60 to-navy-950/35" />
      <div className="absolute inset-0 bg-gradient-to-t from-navy-950/75 via-transparent to-navy-950/20" />
      <div
        className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-amber-500/10 blur-3xl"
        aria-hidden="true"
      />
      <ContourPattern className="absolute inset-0 w-full h-full" opacity={0.14} />

      <Container className="relative z-10 flex flex-col gap-4 md:gap-5 pt-8 pb-16 md:pt-10 md:pb-20 max-w-3xl">
        <motion.span
          className="eyebrow !text-amber-400"
          initial={{ opacity: 0, y: reduceMotion ? 0 : 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {eyebrow}
        </motion.span>
        <motion.h1
          className="text-[clamp(1.85rem,1.25rem+2.5vw,3.35rem)] font-display font-bold text-mist-50 leading-[1.1] tracking-tight"
          initial={{ opacity: 0, y: reduceMotion ? 0 : 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.08 }}
        >
          {title}
        </motion.h1>
        <RiftDivider className="w-16 h-4" color="#F4A300" />
        {description && (
          <motion.p
            className="text-mist-100/85 text-base md:text-[17px] leading-relaxed max-w-xl"
            initial={{ opacity: 0, y: reduceMotion ? 0 : 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.16 }}
          >
            {description}
          </motion.p>
        )}
        {children && (
          <motion.div
            className="flex flex-wrap gap-3.5 pt-1"
            initial={{ opacity: 0, y: reduceMotion ? 0 : 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.24 }}
          >
            {children}
          </motion.div>
        )}
      </Container>
    </section>
  )
}
