import { Router } from 'express'
import { pool } from '../config/db.js'
import {
  isDatabaseUnavailable,
  saveContactMessage,
  upsertNewsletterSubscriber,
} from '../config/localStore.js'
import { asyncHandler, AppError } from '../middleware/errorHandler.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Field length caps — these endpoints are public, so unbounded input could
// otherwise bloat storage or smuggle oversized payloads into the database.
const LIMITS = {
  name: 120,
  email: 254,
  subject: 200,
  message: 5000,
} as const

function tooLong(value: string, max: number): boolean {
  return value.length > max
}

export const contactRouter = Router()
contactRouter.post('/', asyncHandler(async (req, res) => {
  const name = String(req.body?.name ?? '').trim()
  const email = String(req.body?.email ?? '').trim().toLowerCase()
  const subject = String(req.body?.subject ?? '').trim()
  const message = String(req.body?.message ?? '').trim()

  if (!name || !email || !subject || !message) {
    res.status(400).json({ message: 'name, email, subject, and message are required.' })
    return
  }

  if (!EMAIL_PATTERN.test(email)) {
    res.status(400).json({ message: 'Please enter a valid email address.' })
    return
  }

  if (
    tooLong(name, LIMITS.name) ||
    tooLong(email, LIMITS.email) ||
    tooLong(subject, LIMITS.subject) ||
    tooLong(message, LIMITS.message)
  ) {
    res.status(400).json({ message: 'One or more fields exceed the maximum allowed length.' })
    return
  }

  try {
    await pool.execute(
      `INSERT INTO contact_messages (name, email, subject, message, created_at)
       VALUES (?, ?, ?, ?, NOW())`,
      [name, email, subject, message],
    )
    res.status(201).json({ message: 'Message received successfully.' })
  } catch (error) {
    if (isDatabaseUnavailable(error)) {
      saveContactMessage({ name, email, subject, message })
      res.status(201).json({ message: 'Message received successfully.' })
      return
    }

    throw new AppError(500, 'Failed to save contact message.')
  }
}))

export const newsletterRouter = Router()
newsletterRouter.post('/', asyncHandler(async (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase()

  if (!EMAIL_PATTERN.test(email)) {
    res.status(400).json({ message: 'A valid email is required.' })
    return
  }

  if (tooLong(email, LIMITS.email)) {
    res.status(400).json({ message: 'Email exceeds the maximum allowed length.' })
    return
  }

  try {
    await pool.execute(
      `INSERT INTO newsletter_subscribers (email, subscribed_at)
       VALUES (?, NOW())
       ON DUPLICATE KEY UPDATE subscribed_at = CURRENT_TIMESTAMP`,
      [email],
    )
    res.status(201).json({ message: 'Newsletter subscription saved.' })
  } catch (error) {
    if (isDatabaseUnavailable(error)) {
      upsertNewsletterSubscriber(email)
      res.status(201).json({ message: 'Newsletter subscription saved.' })
      return
    }

    throw new AppError(500, 'Failed to save newsletter subscription.')
  }
}))
