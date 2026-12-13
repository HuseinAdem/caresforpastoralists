import { useState } from 'react'
import { useOutlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Header } from './Header'
import { Footer } from './Footer'
import { ScrollProgress } from '@/components/ui/ScrollProgress'
import { BackToTop } from '@/components/ui/BackToTop'
import { FloatingWhatsApp } from '@/components/ui/FloatingWhatsApp'
import { AdminLoginModal } from '@/components/admin/AdminLoginModal'
import { LoginModalContext } from '@/components/admin/LoginModalContext'
import { useRouteSEO } from '@/lib/seo'

export function Layout() {
  const location = useLocation()
  const outlet = useOutlet()
  const reduceMotion = useReducedMotion()
  const [loginOpen, setLoginOpen] = useState(false)
  useRouteSEO()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [location.pathname])

  return (
    <LoginModalContext.Provider value={{ openLogin: () => setLoginOpen(true) }}>
      <div className="flex flex-col min-h-screen">
        <ScrollProgress />
        <Header />
        <main className="relative flex-1">
          {/* popLayout crossfade: the exiting page is popped out of flow so both
              pages overlap during the fade — no blank gap, no height collision,
              and the scroll reset above lands before the new page paints. */}
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{
                opacity: 0,
                transition: {
                  duration: reduceMotion ? 0.08 : 0.26,
                  ease: [0.4, 0, 0.2, 1],
                },
              }}
              transition={{
                duration: reduceMotion ? 0.12 : 0.42,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{ willChange: 'opacity' }}
            >
              {outlet}
            </motion.div>
          </AnimatePresence>
        </main>
        <Footer />
        <BackToTop />
        <FloatingWhatsApp />
        <AdminLoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
      </div>
    </LoginModalContext.Provider>
  )
}
