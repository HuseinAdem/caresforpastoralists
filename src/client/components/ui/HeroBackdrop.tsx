import { useEffect, useState, type CSSProperties } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

// Slow mirrored pan presets — one per slide so each photo drifts differently.
const HERO_PAN_PRESETS = [
  { panX: ['-1.5%', '1.5%'], panY: ['0%', '-1.5%'] },
  { panX: ['1.8%', '-1.2%'], panY: ['-1%', '1%'] },
  { panX: ['-1.2%', '1.6%'], panY: ['1%', '-1%'] },
  { panX: ['1.5%', '-1.5%'], panY: ['0%', '-1.2%'] },
  { panX: ['-1.6%', '1.4%'], panY: ['-1.2%', '0.8%'] },
  { panX: ['1.2%', '-1.6%'], panY: ['0.8%', '-1%'] },
  { panX: ['-1.4%', '1.8%'], panY: ['-0.8%', '1.2%'] },
  { panX: ['1.6%', '-1.4%'], panY: ['-1.2%', '0.6%'] },
  { panX: ['-1.8%', '1.2%'], panY: ['1.2%', '-0.8%'] },
  { panX: ['1.4%', '-1.8%'], panY: ['-1%', '1.4%'] },
] as const

const HERO_SLIDES = HERO_PAN_PRESETS.map((pan, i) => ({
  src: `/uploads/${i + 1}.jpg`,
  ...pan,
}))

const HERO_SLIDE_MS = 11500

/**
 * Shared hero backdrop: crossfading slideshow of the ten CFPO field photos
 * with a slow mirrored pan, glassmorphic prev/next + progress-dot controls,
 * and a WCAG 2.2.2 pause toggle. Respects prefers-reduced-motion.
 */
export function HeroBackdrop() {
  const reduceMotion = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  const autoPlayActive = !reduceMotion && !paused

  useEffect(() => {
    if (!autoPlayActive) return
    const timer = window.setInterval(() => {
      setIndex((i) => (i + 1) % HERO_SLIDES.length)
    }, HERO_SLIDE_MS)
    return () => window.clearInterval(timer)
  }, [index, autoPlayActive])

  function goToSlide(nextIndex: number) {
    setIndex((nextIndex + HERO_SLIDES.length) % HERO_SLIDES.length)
  }

  return (
    <>
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        {HERO_SLIDES.map((slide, i) => {
          const isActive = i === index
          return (
            <motion.div
              key={slide.src}
              className="absolute inset-0 will-change-[opacity,transform]"
              initial={false}
              animate={{
                opacity: isActive ? 1 : 0,
                scale: reduceMotion ? 1.02 : isActive ? 1.09 : 1.02,
              }}
              transition={{
                opacity: { duration: reduceMotion ? 0.35 : 2.2, ease: [0.22, 1, 0.36, 1] },
                scale: { duration: reduceMotion ? 0.35 : 13, ease: [0.25, 0.46, 0.45, 0.94] },
              }}
            >
              <motion.img
                src={slide.src}
                alt=""
                loading={i === 0 ? 'eager' : 'lazy'}
                decoding="async"
                fetchPriority={i === 0 ? 'high' : 'auto'}
                className="h-full w-full object-cover object-center"
                initial={false}
                animate={
                  reduceMotion || paused
                    ? { x: '0%', y: '0%' }
                    : { x: [...slide.panX], y: [...slide.panY] }
                }
                transition={{
                  x: { duration: 18, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' },
                  y: { duration: 22, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' },
                }}
                style={{ scale: 1.06 }}
              />
            </motion.div>
          )
        })}
      </div>

      {/* Bottom glassmorphic slide controller + WCAG 2.2.2 pause toggle */}
      <div className="absolute inset-x-0 bottom-4 md:bottom-5 z-20 flex justify-center px-4">
        <div className="inline-flex items-center gap-2.5 rounded-full border border-mist-50/15 bg-navy-950/65 px-3 py-1.5 backdrop-blur-md shadow-card">
          <button
            type="button"
            onClick={() => goToSlide(index - 1)}
            aria-label="Previous hero image"
            className="inline-flex h-6 w-6 items-center justify-center rounded-full text-mist-100/75 hover:bg-mist-50/10 hover:text-amber-400 transition-colors"
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>

          <div className="flex items-center gap-1.5" role="group" aria-label="Hero image slides">
            {HERO_SLIDES.map((slide, i) => {
              const isActive = i === index
              return (
                <button
                  key={slide.src}
                  type="button"
                  aria-label={`Show image ${i + 1} of ${HERO_SLIDES.length}`}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={() => goToSlide(i)}
                  className={`relative h-2 overflow-hidden rounded-full transition-all duration-500 ease-smooth ${
                    isActive
                      ? 'w-10 bg-mist-50/25'
                      : 'w-2 bg-mist-50/35 hover:bg-mist-50/65'
                  }`}
                >
                  {isActive && (
                    <span
                      key={`${index}-${autoPlayActive ? 'run' : 'stop'}`}
                      data-running={autoPlayActive ? 'true' : 'false'}
                      style={{ '--slide-duration': `${HERO_SLIDE_MS}ms` } as CSSProperties}
                      className={`cfpo-hero-progress-bar absolute inset-0 rounded-full bg-amber-400 ${
                        autoPlayActive ? '' : 'w-full'
                      }`}
                    />
                  )}
                </button>
              )
            })}
          </div>

          <span className="font-mono text-[11px] tracking-wider text-mist-100/80 pl-1 tabular-nums" aria-hidden="true">
            {String(index + 1).padStart(2, '0')}/{String(HERO_SLIDES.length).padStart(2, '0')}
          </span>

          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Play hero slideshow' : 'Pause hero slideshow'}
            className="inline-flex h-6 w-6 items-center justify-center rounded-full text-mist-100/80 hover:bg-mist-50/10 hover:text-amber-400 transition-colors"
          >
            {paused ? (
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
                <path d="M8 5.5v13l11-6.5-11-6.5Z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
                <rect x="6.5" y="5.5" width="3.5" height="13" rx="1" />
                <rect x="14" y="5.5" width="3.5" height="13" rx="1" />
              </svg>
            )}
          </button>

          <button
            type="button"
            onClick={() => goToSlide(index + 1)}
            aria-label="Next hero image"
            className="inline-flex h-6 w-6 items-center justify-center rounded-full text-mist-100/75 hover:bg-mist-50/10 hover:text-amber-400 transition-colors"
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </div>
      </div>
    </>
  )
}
