import { Router, Request, Response } from 'express'
import { blogService } from '../services/blogService.js'
import { asyncHandler } from '../middleware/errorHandler.js'

export const blogRouter = Router()

blogRouter.get('/', asyncHandler(async (_req: Request, res: Response) => {
  const posts = await blogService.getAllPosts()
  res.json(posts)
}))

blogRouter.get('/:slug', asyncHandler(async (req: Request, res: Response) => {
  const slug = String(req.params.slug ?? '')
  const post = await blogService.getPostBySlug(slug)

  if (!post) {
    res.status(404).json({ message: 'Post not found.' })
    return
  }

  res.json(post)
}))
