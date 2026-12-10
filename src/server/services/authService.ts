import '../config/env.js'
import bcrypt from 'bcryptjs'
import type { RowDataPacket } from 'mysql2/promise'
import { pool } from '../config/db.js'
import { signAdminToken, verifyAdminToken, type AdminJwtPayload } from '../config/auth.js'
import { isDatabaseUnavailable } from '../config/localStore.js'
import { logger } from '../middleware/logger.js'
import { AppError } from '../middleware/errorHandler.js'

type AdminRow = RowDataPacket & {
  id: string
  email: string
  password_hash: string
  is_active: number
}

export interface AdminUser {
  id: string
  email: string
}

export interface AuthResult {
  token: string
  admin: AdminUser
  mode?: 'demo'
}

const demoAuthEnabled = (process.env.DEMO_LOGIN_ENABLED ?? 'true').toLowerCase() === 'true'
const demoAdminEmail = String(process.env.ADMIN_EMAIL ?? '').trim().toLowerCase()
const demoAdminPasswordHash = process.env.ADMIN_PASSWORD
  ? bcrypt.hashSync(process.env.ADMIN_PASSWORD, 12)
  : ''

// Compared against when no admin row exists, so unknown-email logins pay the
// same bcrypt cost as real ones — prevents account-enumeration via timing.
const DUMMY_PASSWORD_HASH = bcrypt.hashSync('timing-equalizer-not-a-real-password', 12)

export class AuthService {
  async login(email: string, password: string): Promise<AuthResult> {
    const normalizedEmail = email.trim().toLowerCase()
    const genericFailureMessage = 'Invalid credentials.'

    if (!normalizedEmail || !password) {
      throw new AppError(400, 'Email and password are required.')
    }

    try {
      const [rows] = await pool.execute<AdminRow[]>(
        'SELECT id, email, password_hash, is_active FROM admin_users WHERE email = ? LIMIT 1',
        [normalizedEmail],
      )

      const admin = rows[0]
      const passwordMatch = await bcrypt.compare(
        password,
        admin && admin.is_active === 1 ? admin.password_hash : DUMMY_PASSWORD_HASH,
      )

      if (!admin || admin.is_active !== 1 || !passwordMatch) {
        throw new AppError(401, genericFailureMessage)
      }

      const token = signAdminToken({
        sub: admin.id,
        email: admin.email,
        role: 'admin',
      })

      logger.info('Admin login successful', {
        method: 'POST',
        path: '/api/auth/login',
        message: `Admin ${admin.email} logged in`,
      })

      return {
        token,
        admin: {
          id: admin.id,
          email: admin.email,
        },
      }
    } catch (error) {
      if (isDatabaseUnavailable(error) && demoAuthEnabled && demoAdminEmail && demoAdminPasswordHash) {
        const matchesDemoEmail = normalizedEmail === demoAdminEmail
        const matchesDemoPassword = await bcrypt.compare(password, demoAdminPasswordHash)

        if (matchesDemoEmail && matchesDemoPassword) {
          const token = signAdminToken({
            sub: 'demo-admin',
            email: demoAdminEmail,
            role: 'admin',
          })

          logger.info('Demo admin login successful', {
            method: 'POST',
            path: '/api/auth/login',
            message: 'Demo admin logged in',
          })

          return {
            token,
            admin: {
              id: 'demo-admin',
              email: demoAdminEmail,
            },
            mode: 'demo',
          }
        }

        throw new AppError(401, genericFailureMessage)
      }

      if (error instanceof AppError) {
        if (error.statusCode === 401) {
          logger.warn('Failed login attempt', {
            method: 'POST',
            path: '/api/auth/login',
            message: `Failed login attempt for ${normalizedEmail}`,
          })
        }
        throw error
      }

      logger.error('Login failed', {
        method: 'POST',
        path: '/api/auth/login',
        message: (error as Error).message,
      })
      throw new AppError(500, 'Login failed. Please try again later.')
    }
  }

  verifyToken(token: string): AdminJwtPayload {
    try {
      return verifyAdminToken(token)
    } catch (error) {
      logger.error('Token verification failed', {
        method: 'AUTH',
        path: '/api/auth/verify',
        message: (error as Error).message,
      })
      throw new AppError(401, 'Invalid or expired token.')
    }
  }

  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 12)
  }

  async comparePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash)
  }
}

export const authService = new AuthService()
