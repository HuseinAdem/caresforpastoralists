import { Router, Request, Response } from 'express'
import { contentService } from '../services/contentService.js'
import { asyncHandler } from '../middleware/errorHandler.js'

export const resultsRouter = Router()

resultsRouter.get('/', asyncHandler(async (_req: Request, res: Response) => {
  res.json(await contentService.getImpactResults())
}))
