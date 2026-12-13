import './env.js'
import { createPool, type Pool, type PoolOptions } from 'mysql2/promise'
import { logger } from '../middleware/logger.js'

const allowPublicKeyRetrieval =
  (process.env.MYSQL_ALLOW_PUBLIC_KEY_RETRIEVAL ?? 'true') === 'true'

function parseDatabaseUrl(rawUrl: string): PoolOptions | null {
  // Handle passwords that contain unencoded '@' by splitting on the last '@'.
  const match = /^mysql:\/\/([^/]+)\/([^?]+)(?:\?(.*))?$/.exec(rawUrl.trim())
  if (!match) return null

  const authority = match[1] ?? ''
  const database = match[2] ?? ''
  const atIndex = authority.lastIndexOf('@')
  if (atIndex === -1) return null

  const userInfo = authority.slice(0, atIndex)
  const hostPort = authority.slice(atIndex + 1)
  const colonUser = userInfo.indexOf(':')
  const user = decodeURIComponent(colonUser >= 0 ? userInfo.slice(0, colonUser) : userInfo)
  const password = decodeURIComponent(colonUser >= 0 ? userInfo.slice(colonUser + 1) : '')

  const colonHost = hostPort.lastIndexOf(':')
  const host = colonHost >= 0 ? hostPort.slice(0, colonHost) : hostPort
  const port = colonHost >= 0 ? Number(hostPort.slice(colonHost + 1)) : 3306

  return {
    host,
    port: Number.isFinite(port) && port > 0 ? port : 3306,
    user,
    password,
    database,
  }
}

const databaseUrl = process.env.DATABASE_URL?.trim()
const parsedFromUrl = databaseUrl ? parseDatabaseUrl(databaseUrl) : null

const resolvedHost = parsedFromUrl?.host ?? process.env.MYSQL_HOST ?? 'localhost'
const isLocalHost = resolvedHost === 'localhost' || resolvedHost === '127.0.0.1'
const useSsl = process.env.MYSQL_SSL === 'true' || !isLocalHost

const poolConfig: PoolOptions = {
  host: resolvedHost,
  port: parsedFromUrl?.port ?? Number(process.env.MYSQL_PORT ?? 3306),
  user: parsedFromUrl?.user ?? process.env.MYSQL_USER ?? 'root',
  password: parsedFromUrl?.password ?? process.env.MYSQL_PASSWORD ?? '',
  database: parsedFromUrl?.database ?? process.env.MYSQL_DATABASE ?? 'cfpo',
  waitForConnections: true,
  connectionLimit: 10,
  multipleStatements: true,
  enableKeepAlive: true,
  allowPublicKeyRetrieval,
  ...(useSsl
    ? {
        ssl: {
          minVersion: 'TLSv1.2',
          rejectUnauthorized: true,
        },
      }
    : {}),
  // Return MySQL DATE columns (e.g. event_date) as exact 'YYYY-MM-DD' strings
  // so local timezone offsets never shift a calendar date by a day.
  dateStrings: ['DATE'],
}

const pool: Pool = createPool(poolConfig)

// mysql2 pools emit 'error' for idle-client failures. Without a listener,
// Node treats it as an unhandled 'error' event and crashes the process.
;(pool as unknown as NodeJS.EventEmitter).on('error', (err: Error) => {
  logger.warn('MySQL pool idle-client error', { message: err.message })
})

export { pool }

export async function checkDbConnection(): Promise<boolean> {
  try {
    await pool.query('SELECT 1')
    return true
  } catch (err) {
    console.error('Database connection check failed:', (err as Error).message)
    return false
  }
}
