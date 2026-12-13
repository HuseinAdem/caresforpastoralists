import { Router, Request, Response } from 'express'
import { contentService } from '../services/contentService.js'
import { asyncHandler } from '../middleware/errorHandler.js'

export const statsRouter = Router()

statsRouter.get('/', asyncHandler(async (_req: Request, res: Response) => {
  res.json(await contentService.getImpactStats())
}))
