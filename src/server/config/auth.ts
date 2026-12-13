import './env.js'
import jwt from 'jsonwebtoken'
import type { SignOptions } from 'jsonwebtoken'

const isProduction = process.env.NODE_ENV === 'production'

// Never silently fall back to a known secret in production — a missing
// JWT_SECRET there is a deployment error, not a dev convenience.
if (isProduction && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is required in production.')
}

const jwtSecret = process.env.JWT_SECRET || 'dev-secret-key-change-in-production'
const jwtSecretKey: string = jwtSecret

const jwtExpiresIn: SignOptions['expiresIn'] =
  (process.env.JWT_EXPIRES_IN as SignOptions['expiresIn'] | undefined) ?? '8h'

// Pin HS256 on both sign and verify — prevents algorithm-confusion attacks
// where an attacker forges tokens using a different algorithm.
const JWT_ALGORITHM = 'HS256' as const

export type AdminJwtPayload = {
  sub: string
  email: string
  role: 'admin'
}

export function signAdminToken(payload: AdminJwtPayload): string {
  return jwt.sign(payload, jwtSecretKey, { expiresIn: jwtExpiresIn, algorithm: JWT_ALGORITHM })
}

export function verifyAdminToken(token: string): AdminJwtPayload {
  const decoded = jwt.verify(token, jwtSecretKey, { algorithms: [JWT_ALGORITHM] })
  if (typeof decoded !== 'object' || decoded === null) {
    throw new Error('Invalid token payload.')
  }

  const payload = decoded as Partial<AdminJwtPayload>
  if (!payload.sub || !payload.email || payload.role !== 'admin') {
    throw new Error('Invalid token payload.')
  }

  return {
    sub: payload.sub,
    email: payload.email,
    role: 'admin',
  }
}
