import { Router, Request, Response } from 'express'
import { authService } from '../services/authService.js'
import { authRateLimiter } from '../middleware/security.js'
import { asyncHandler } from '../middleware/errorHandler.js'
import { requireAdminAuth } from '../middleware/requireAdminAuth.js'

export const authRouter = Router()

authRouter.post('/login', authRateLimiter, asyncHandler(async (req: Request, res: Response) => {
  const email = String(req.body?.email ?? '')
  const password = String(req.body?.password ?? '')

  if (!email || !password) {
    res.status(400).json({ message: 'Email and password are required.' })
    return
  }

  const result = await authService.login(email, password)
  res.json(result)
}))

authRouter.get('/me', requireAdminAuth, (req: Request, res: Response) => {
  res.json({ admin: req.admin })
})
