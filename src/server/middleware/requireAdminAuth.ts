import type { NextFunction, Request, Response } from 'express'
import { verifyAdminToken } from '../config/auth.js'

declare global {
  namespace Express {
    interface Request {
      admin?: {
        id: string
        email: string
      }
    }
  }
}

export function requireAdminAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization
  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ message: 'Missing or invalid authorization header.' })
    return
  }

  const token = authHeader.slice('Bearer '.length).trim()

  try {
    const payload = verifyAdminToken(token)
    if (payload.role !== 'admin') {
      res.status(403).json({ message: 'Forbidden.' })
      return
    }
    req.admin = { id: payload.sub, email: payload.email }
    next()
  } catch {
    res.status(401).json({ message: 'Invalid or expired token.' })
  }
}
