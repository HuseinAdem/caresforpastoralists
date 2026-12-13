import { motion, useReducedMotion } from 'framer-motion'
import { site } from '@/config/site'

export function FloatingWhatsApp() {
  const reduceMotion = useReducedMotion()

  return (
    <motion.a
      href={`https://wa.me/${site.whatsapp}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: reduceMotion ? 0.15 : 0.4, delay: 0.6 }}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.96 }}
      className="fixed bottom-6 left-6 z-40 w-12 h-12 rounded-full bg-[#25D366] text-white shadow-card flex items-center justify-center"
    >
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill="currentColor" aria-hidden="true">
        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.79.47 3.47 1.29 4.93L2 22l5.29-1.38a9.9 9.9 0 0 0 4.75 1.21h.01c5.46 0 9.9-4.45 9.9-9.92C21.96 6.45 17.5 2 12.04 2Zm5.8 14.03c-.24.68-1.38 1.32-1.9 1.36-.5.05-1 .27-3.4-.71-2.87-1.18-4.7-4.05-4.85-4.24-.14-.19-1.16-1.55-1.16-2.95 0-1.4.73-2.09 1-2.38.24-.26.53-.32.7-.32.18 0 .35 0 .5.01.17.01.38-.06.6.46.24.57.8 1.98.87 2.12.07.15.12.32.02.51-.1.19-.15.31-.29.48-.15.17-.31.38-.44.5-.15.15-.3.31-.13.6.17.3.76 1.25 1.63 2.02 1.12 1 2.06 1.31 2.36 1.46.3.15.47.13.65-.08.17-.2.73-.85.93-1.14.19-.29.38-.24.64-.15.26.1 1.66.79 1.94.93.29.15.48.22.55.34.07.13.07.75-.17 1.43Z" />
      </svg>
    </motion.a>
  )
}
