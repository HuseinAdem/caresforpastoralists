import { Request, Response, NextFunction } from 'express'

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public isOperational = true
  ) {
    super(message)
    Object.setPrototypeOf(this, AppError.prototype)
  }
}

// During an outage every request produces the same error. Throttle identical
// 5xx dumps to one per window, reporting the suppressed repeat count.
const recentServerErrors = new Map<string, { count: number; last: number }>()
const ERROR_LOG_WINDOW_MS = 60_000

function shouldLogServerError(key: string): { suppressed: boolean; repeats: number } {
  const now = Date.now()
  const entry = recentServerErrors.get(key)
  if (entry && now - entry.last < ERROR_LOG_WINDOW_MS) {
    entry.count += 1
    entry.last = now
    return { suppressed: true, repeats: entry.count }
  }
  recentServerErrors.set(key, { count: 0, last: now })
  return { suppressed: false, repeats: 0 }
}

export const errorHandler = (
  err: Error | AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  const statusCode = err instanceof AppError ? err.statusCode : 500
  const message = err.message || 'Internal Server Error'

  // Expected client errors (4xx) are routine — log one line, no stack.
  // Only unexpected 5xx errors get the full diagnostic dump, throttled.
  if (statusCode >= 500) {
    const key = `${err.name}:${message}`
    const { suppressed, repeats } = shouldLogServerError(key)
    if (!suppressed) {
      console.error('Error:', {
        name: err.name,
        message: err.message,
        stack: err.stack,
      })
    } else if (repeats === 10 || repeats % 50 === 0) {
      console.error(`Error: '${message}' repeated ${repeats} times in the last minute (suppressed)`)
    }
  } else {
    console.warn(`Client error ${statusCode}: ${message}`)
  }

  res.status(statusCode).json({
    success: false,
    message,
    error: {
      message,
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    },
  })
}

export const notFoundHandler = (req: Request, res: Response) => {
  const message = `Route ${req.originalUrl} not found`
  res.status(404).json({
    success: false,
    message,
    error: {
      message,
    },
  })
}

type AsyncRequestHandler = (req: Request, res: Response, next: NextFunction) => unknown

export const asyncHandler =
  (fn: AsyncRequestHandler) =>
  (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next)
  }
