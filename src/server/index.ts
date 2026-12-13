import './config/env.js'
import express from 'express'
import cors from 'cors'
import path from 'path'
import { apiRouter } from './routes/index.js'
import { distDir, ensureUploadsDir } from './config/paths.js'
import { securityHeaders, rateLimiter } from './middleware/security.js'
import { requestLogger, logger } from './middleware/logger.js'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'

const app = express()
const isProduction = process.env.NODE_ENV === 'production'

// Don't advertise the framework; trust one proxy hop so rate limiting sees
// real client IPs when deployed behind a reverse proxy / load balancer.
app.disable('x-powered-by')
app.set('trust proxy', 1)
const uploadsDir = ensureUploadsDir()

// Last-resort crash handlers: log clearly, then exit so the dev orchestrator
// (or a process manager) can restart us in a known-clean state.
process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled promise rejection', {
    message: reason instanceof Error ? reason.message : String(reason),
  })
})
process.on('uncaughtException', (err) => {
  logger.error('Uncaught exception', { message: err.message })
  console.error(err.stack)
  process.exit(1)
})

const apiPort = Number(process.env.API_PORT ?? 4000) // Internal API port for development
const unifiedPort = process.env.PORT ? Number(process.env.PORT) : 3000

// Security middleware
app.use(securityHeaders)
app.use(rateLimiter)

// CORS configuration: allow localhost/127.0.0.1 in dev, or explicit CLIENT_ORIGIN
// (plus same-host unified port) in production.
const localhostOrigin = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || origin === process.env.CLIENT_ORIGIN) {
      return callback(null, true)
    }
    if (!isProduction && localhostOrigin.test(origin)) {
      return callback(null, true)
    }
    if (isProduction && origin === `http://localhost:${unifiedPort}`) {
      return callback(null, true)
    }
    callback(new Error('Not allowed by CORS'))
  },
  credentials: true,
}))

// Body parsing middleware
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// Request logging
app.use(requestLogger)

// API routes & uploaded media
app.use('/api', apiRouter)
app.use('/uploads', express.static(uploadsDir))

// Keep unmatched /api/* routes returning JSON 404 even in production SPA mode
app.all('/api/*', notFoundHandler)

if (isProduction) {
  app.use(express.static(distDir))

  // SPA fallback - serve index.html for all non-API routes
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'))
  })

  app.listen(unifiedPort, () => {
    console.log(`Server listening on http://localhost:${unifiedPort}`)
    if (process.env.VERBOSE === 'true') {
      logger.info('Unified server started', {
        method: 'SERVER',
        path: '/',
        message: `Server listening on http://localhost:${unifiedPort}`,
      })
    }
  })
} else {
  // Development mode - API only on internal port
  app.get('/', (_req, res) => {
    res.json({
      name: 'CFPO API',
      status: 'running',
      environment: 'development',
      note: 'Frontend is served by the Vite dev server with API proxy',
    })
  })

  app.listen(apiPort, () => {
    console.log(`API server listening on http://localhost:${apiPort}`)
    if (process.env.VERBOSE === 'true') {
      logger.info('API server started', {
        method: 'SERVER',
        path: '/',
        message: `API server listening on http://localhost:${apiPort}`,
      })
    }
  })
}

// Error handling middleware (must be registered after all routes)
app.use(notFoundHandler)
app.use(errorHandler)
