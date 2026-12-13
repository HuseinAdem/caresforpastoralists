import { Request, Response, NextFunction } from 'express'

export enum LogLevel {
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
  DEBUG = 'DEBUG',
}

interface LogEntry {
  timestamp: string
  level: LogLevel
  method: string
  path: string
  statusCode?: number
  duration?: number
  ip?: string
  userAgent?: string
  message?: string
}

class Logger {
  private formatLog(entry: LogEntry): string {
    const parts = [
      `[${entry.timestamp}]`,
      `[${entry.level}]`,
      entry.method,
      entry.path,
      entry.statusCode ? `Status: ${entry.statusCode}` : '',
      entry.duration ? `Duration: ${entry.duration}ms` : '',
      entry.message || '',
    ].filter(Boolean)

    return parts.join(' ')
  }

  info(message: string, data?: Partial<LogEntry>) {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level: LogLevel.INFO,
      method: data?.method || 'SYSTEM',
      path: data?.path || 'N/A',
      message,
      ...data,
    }
    console.log(this.formatLog(entry))
  }

  warn(message: string, data?: Partial<LogEntry>) {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level: LogLevel.WARN,
      method: data?.method || 'SYSTEM',
      path: data?.path || 'N/A',
      message,
      ...data,
    }
    console.warn(this.formatLog(entry))
  }

  error(message: string, data?: Partial<LogEntry>) {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level: LogLevel.ERROR,
      method: data?.method || 'SYSTEM',
      path: data?.path || 'N/A',
      message,
      ...data,
    }
    console.error(this.formatLog(entry))
  }

  debug(message: string, data?: Partial<LogEntry>) {
    if (process.env.NODE_ENV === 'development') {
      const entry: LogEntry = {
        timestamp: new Date().toISOString(),
        level: LogLevel.DEBUG,
        method: data?.method || 'SYSTEM',
        path: data?.path || 'N/A',
        message,
        ...data,
      }
      console.debug(this.formatLog(entry))
    }
  }
}

export const logger = new Logger()

export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
  const start = Date.now()

  res.on('finish', () => {
    if (process.env.VERBOSE === 'true') {
      const duration = Date.now() - start

      logger.info('Request completed', {
        method: req.method,
        path: req.path,
        statusCode: res.statusCode,
        duration,
        ip: req.ip,
        userAgent: req.get('user-agent'),
      })
    }
  })

  next()
}
