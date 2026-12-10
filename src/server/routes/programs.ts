import { Router, Request, Response } from 'express'
import { contentService } from '../services/contentService.js'
import { asyncHandler } from '../middleware/errorHandler.js'

export const programsRouter = Router()

programsRouter.get('/', asyncHandler(async (_req: Request, res: Response) => {
  res.json(await contentService.getPrograms())
}))

programsRouter.get('/:slug', asyncHandler(async (req: Request, res: Response) => {
  const slug = String(req.params.slug ?? '')
  const program = await contentService.getProgramBySlug(slug)

  if (!program) {
    res.status(404).json({ message: 'Program not found.' })
    return
  }

  res.json(program)
}))
