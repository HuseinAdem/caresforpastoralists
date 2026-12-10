import { Router } from 'express'
import { healthRouter } from './health.js'
import { blogRouter } from './blog.js'
import { eventsRouter } from './events.js'
import { galleryRouter } from './gallery.js'
import { authRouter } from './auth.js'
import { adminRouter } from './admin.js'
import { contactRouter, newsletterRouter } from './stubs.js'
import { programsRouter } from './programs.js'
import { statsRouter } from './stats.js'
import { resultsRouter } from './results.js'

export const apiRouter = Router()

apiRouter.use('/health', healthRouter)
apiRouter.use('/auth', authRouter)
apiRouter.use('/admin', adminRouter)
apiRouter.use('/contact', contactRouter)
apiRouter.use('/newsletter', newsletterRouter)
apiRouter.use('/blog', blogRouter)
apiRouter.use('/programs', programsRouter)
apiRouter.use('/stats', statsRouter)
apiRouter.use('/results', resultsRouter)
apiRouter.use('/events', eventsRouter)
apiRouter.use('/gallery', galleryRouter)
