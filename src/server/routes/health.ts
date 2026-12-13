import { Router } from 'express'
import { checkDbConnection } from '../config/db.js'

export const healthRouter = Router()

healthRouter.get('/', async (_req, res) => {
  const dbConnected = await checkDbConnection()
  res.json({
    status: 'ok',
    dbConnected,
    timestamp: new Date().toISOString(),
  })
})
