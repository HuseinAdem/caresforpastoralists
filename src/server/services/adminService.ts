import crypto from 'node:crypto'
import bcrypt from 'bcryptjs'
import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise'
import { checkDbConnection, pool } from '../config/db.js'
import { isDatabaseUnavailable } from '../config/localStore.js'
import { AppError } from '../middleware/errorHandler.js'

type BlogRow = RowDataPacket & {
  slug: string
  title: string
  body: string
  category: string
  author: string
  image_url: string | null
  published_at: string | Date
}

type EventRow = RowDataPacket & {
  slug: string
  title: string
  event_date: string
  event_time: string
  location: string
  location_detail: string
  description: string
  image_url: string | null
}

type GalleryRow = RowDataPacket & {
  slug: string
  title: string
  caption: string
  category: string
  image_url: string
  created_at: string | Date
}

type MessageRow = RowDataPacket & {
  id: string
  name: string
  email: string
  subject: string
  message: string
  created_at: string | Date
}

type SubscriberRow = RowDataPacket & {
  id: string
  email: string
  subscribed_at: string | Date
}

type AdminUserRow = RowDataPacket & {
  id: string
  email: string
  full_name: string
  password_hash?: string
  is_active: number
  created_at: string | Date
  updated_at: string | Date
}

type StatRow = RowDataPacket & {
  id: number
  value: string
  label: string
  sort_order: number
}

type CountRow = RowDataPacket & {
  total: number
}

export type AdminPostRecord = {
  slug: string
  title: string
  body: string
  category: string
  author: string
  image: string | null
  date: string
}

export type AdminEventRecord = {
  slug: string
  title: string
  eventDate: string
  eventTime: string
  location: string
  locationDetail: string
  description: string
  image: string | null
}

export type AdminGalleryRecord = {
  slug: string
  title: string
  caption: string
  category: string
  image: string
  createdAt: string
}

export type AdminMessageRecord = {
  id: string
  name: string
  email: string
  subject: string
  message: string
  createdAt: string
}

export type AdminSubscriberRecord = {
  id: string
  email: string
  subscribedAt: string
}

export type AdminStatRecord = {
  id?: number
  value: string
  label: string
  sortOrder: number
}

export type AdminUserRecord = {
  id: string
  email: string
  fullName: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export type AdminDashboardSummary = {
  dbConnected: boolean
  counts: {
    posts: number
    events: number
    gallery: number
    programs: number
    messages: number
    subscribers: number
    users: number
  }
}

function toIsoString(value: string | Date): string {
  if (value instanceof Date) return value.toISOString()
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? String(value) : parsed.toISOString()
}

function toSlug(input: string, fallback = 'item'): string {
  const cleaned = input
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 110)

  return cleaned || fallback
}

function makeUniqueSlug(title: string, fallback: string): string {
  const base = toSlug(title, fallback)
  const suffix = crypto.randomBytes(3).toString('hex')
  return `${base}-${suffix}`
}

function assertValidImageUrl(url: string | null): string | null {
  if (!url) return null
  const trimmed = url.trim()
  if (!trimmed) return null
  if (trimmed.startsWith('/uploads/')) return trimmed
  if (/^https?:\/\/.+/i.test(trimmed)) return trimmed
  throw new AppError(400, 'Image URL must start with /uploads/, http://, or https://.')
}

function assertValidDateString(dateStr: string): string {
  const trimmed = dateStr.trim()
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    throw new AppError(400, 'eventDate must be a valid date in YYYY-MM-DD format.')
  }
  const [y, m, d] = trimmed.split('-').map(Number)
  const dt = new Date(Date.UTC(y!, m! - 1, d!))
  if (
    dt.getUTCFullYear() !== y ||
    dt.getUTCMonth() !== m! - 1 ||
    dt.getUTCDate() !== d
  ) {
    throw new AppError(400, 'eventDate is not a valid calendar date.')
  }
  return trimmed
}

function mapAdminUser(row: AdminUserRow): AdminUserRecord {
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    isActive: row.is_active === 1,
    createdAt: toIsoString(row.created_at),
    updatedAt: toIsoString(row.updated_at),
  }
}

const ADMIN_USER_SELECT = `SELECT id, email, full_name, is_active, created_at, updated_at
   FROM admin_users`

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

function assertValidAdminEmail(email: string): string {
  const normalized = normalizeEmail(email)
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized) || normalized.length > 255) {
    throw new AppError(400, 'A valid email address is required.')
  }
  return normalized
}

function assertValidAdminPassword(password: string): string {
  if (password.length < 8 || password.length > 128) {
    throw new AppError(400, 'Password must be between 8 and 128 characters.')
  }
  return password
}

function isDuplicateKeyError(error: unknown): boolean {
  return typeof error === 'object' && error !== null && (error as { code?: string }).code === 'ER_DUP_ENTRY'
}

function rethrowDbError(error: unknown, fallbackMessage: string): never {
  if (error instanceof AppError) throw error
  if (isDatabaseUnavailable(error)) {
    throw new AppError(503, 'MySQL database is currently unavailable. Please check the database service and try again.')
  }
  const msg = error instanceof Error ? error.message : fallbackMessage
  console.error(`${fallbackMessage}:`, msg)
  throw new AppError(500, fallbackMessage)
}

function mapPost(row: BlogRow): AdminPostRecord {
  return {
    slug: row.slug,
    title: row.title,
    body: row.body,
    category: row.category,
    author: row.author,
    image: row.image_url,
    date: toIsoString(row.published_at),
  }
}

function mapEvent(row: EventRow): AdminEventRecord {
  return {
    slug: row.slug,
    title: row.title,
    eventDate: row.event_date,
    eventTime: row.event_time,
    location: row.location,
    locationDetail: row.location_detail,
    description: row.description,
    image: row.image_url,
  }
}

function mapGallery(row: GalleryRow): AdminGalleryRecord {
  return {
    slug: row.slug,
    title: row.title,
    caption: row.caption,
    category: row.category,
    image: row.image_url,
    createdAt: toIsoString(row.created_at),
  }
}

export class AdminService {
  async getSummary(): Promise<AdminDashboardSummary> {
    const dbConnected = await checkDbConnection()
    if (!dbConnected) {
      throw new AppError(503, 'MySQL database is currently unavailable.')
    }

    try {
      const [
        [postsRows],
        [eventsRows],
        [galleryRows],
        [programsRows],
        [messagesRows],
        [subscribersRows],
        [usersRows],
      ] = await Promise.all([
        pool.execute<CountRow[]>('SELECT COUNT(*) AS total FROM posts'),
        pool.execute<CountRow[]>('SELECT COUNT(*) AS total FROM events'),
        pool.execute<CountRow[]>('SELECT COUNT(*) AS total FROM gallery_items'),
        pool.execute<CountRow[]>('SELECT COUNT(*) AS total FROM programs'),
        pool.execute<CountRow[]>('SELECT COUNT(*) AS total FROM contact_messages'),
        pool.execute<CountRow[]>('SELECT COUNT(*) AS total FROM newsletter_subscribers'),
        pool.execute<CountRow[]>('SELECT COUNT(*) AS total FROM admin_users'),
      ])

      return {
        dbConnected: true,
        counts: {
          posts: Number(postsRows[0]?.total ?? 0),
          events: Number(eventsRows[0]?.total ?? 0),
          gallery: Number(galleryRows[0]?.total ?? 0),
          programs: Number(programsRows[0]?.total ?? 0),
          messages: Number(messagesRows[0]?.total ?? 0),
          subscribers: Number(subscribersRows[0]?.total ?? 0),
          users: Number(usersRows[0]?.total ?? 0),
        },
      }
    } catch (error) {
      rethrowDbError(error, 'Failed to load dashboard summary.')
    }
  }

  async listPosts(): Promise<AdminPostRecord[]> {
    try {
      const [rows] = await pool.execute<BlogRow[]>(
        `SELECT slug, title, body, category, author, image_url, published_at
         FROM posts
         ORDER BY published_at DESC`,
      )
      return rows.map(mapPost)
    } catch (error) {
      rethrowDbError(error, 'Failed to load posts from database.')
    }
  }

  async createPost(input: {
    title: string
    body: string
    category: string
    author: string
    imageUrl?: string | null
  }): Promise<AdminPostRecord> {
    const title = input.title.trim()
    const body = input.body.trim()
    const category = input.category.trim()
    const author = input.author.trim()
    const imageUrl = assertValidImageUrl(input.imageUrl ?? null)

    if (!title || !body || !category || !author) {
      throw new AppError(400, 'title, body, category, and author are required.')
    }

    const slug = makeUniqueSlug(title, 'post')

    try {
      await pool.execute<ResultSetHeader>(
        `INSERT INTO posts (slug, title, body, category, author, image_url, published_at)
         VALUES (?, ?, ?, ?, ?, ?, NOW())`,
        [slug, title, body, category, author, imageUrl],
      )

      const [rows] = await pool.execute<BlogRow[]>(
        `SELECT slug, title, body, category, author, image_url, published_at
         FROM posts WHERE slug = ? LIMIT 1`,
        [slug],
      )
      const created = rows[0]
      if (!created) {
        throw new AppError(500, 'Post was inserted but could not be read back from database.')
      }
      return mapPost(created)
    } catch (error) {
      rethrowDbError(error, 'Failed to publish post to database.')
    }
  }

  async updatePost(
    slug: string,
    patch: {
      title?: string
      body?: string
      category?: string
      author?: string
      imageUrl?: string | null
    },
  ): Promise<AdminPostRecord> {
    const fields: string[] = []
    const values: (string | null)[] = []

    if (patch.title !== undefined) {
      const val = patch.title.trim()
      if (!val) throw new AppError(400, 'title cannot be empty.')
      fields.push('title = ?')
      values.push(val)
    }
    if (patch.body !== undefined) {
      const val = patch.body.trim()
      if (!val) throw new AppError(400, 'body cannot be empty.')
      fields.push('body = ?')
      values.push(val)
    }
    if (patch.category !== undefined) {
      const val = patch.category.trim()
      if (!val) throw new AppError(400, 'category cannot be empty.')
      fields.push('category = ?')
      values.push(val)
    }
    if (patch.author !== undefined) {
      const val = patch.author.trim()
      if (!val) throw new AppError(400, 'author cannot be empty.')
      fields.push('author = ?')
      values.push(val)
    }
    if (patch.imageUrl !== undefined) {
      fields.push('image_url = ?')
      values.push(assertValidImageUrl(patch.imageUrl))
    }

    if (fields.length === 0) {
      throw new AppError(400, 'No fields provided to update.')
    }

    try {
      values.push(slug)
      // No affectedRows check: MySQL reports 0 for no-op updates, and the
      // read-back below already produces the correct 404 for missing rows.
      await pool.execute<ResultSetHeader>(
        `UPDATE posts SET ${fields.join(', ')} WHERE slug = ?`,
        values,
      )

      const [rows] = await pool.execute<BlogRow[]>(
        `SELECT slug, title, body, category, author, image_url, published_at
         FROM posts WHERE slug = ? LIMIT 1`,
        [slug],
      )
      const updated = rows[0]
      if (!updated) throw new AppError(404, 'Post not found.')
      return mapPost(updated)
    } catch (error) {
      rethrowDbError(error, 'Failed to update post in database.')
    }
  }

  async deletePost(slug: string): Promise<void> {
    try {
      const [result] = await pool.execute<ResultSetHeader>(
        'DELETE FROM posts WHERE slug = ?',
        [slug],
      )
      if (result.affectedRows === 0) {
        throw new AppError(404, 'Post not found.')
      }
    } catch (error) {
      rethrowDbError(error, 'Failed to delete post from database.')
    }
  }

  async listEvents(): Promise<AdminEventRecord[]> {
    try {
      const [rows] = await pool.execute<EventRow[]>(
        `SELECT slug, title, DATE_FORMAT(event_date, '%Y-%m-%d') AS event_date,
                event_time, location, location_detail, description, image_url
         FROM events
         ORDER BY event_date DESC, title ASC`,
      )
      return rows.map(mapEvent)
    } catch (error) {
      rethrowDbError(error, 'Failed to load events from database.')
    }
  }

  async createEvent(input: {
    title: string
    eventDate: string
    eventTime: string
    location: string
    locationDetail: string
    description: string
    imageUrl?: string | null
  }): Promise<AdminEventRecord> {
    const title = input.title.trim()
    const eventTime = input.eventTime.trim()
    const location = input.location.trim()
    const locationDetail = input.locationDetail.trim()
    const description = input.description.trim()
    const imageUrl = assertValidImageUrl(input.imageUrl ?? null)

    if (!title || !input.eventDate || !eventTime || !location || !locationDetail || !description) {
      throw new AppError(400, 'title, eventDate, eventTime, location, locationDetail, and description are required.')
    }

    const eventDate = assertValidDateString(input.eventDate)
    const slug = makeUniqueSlug(title, 'event')

    try {
      await pool.execute<ResultSetHeader>(
        `INSERT INTO events (slug, title, event_date, event_time, location, location_detail, description, image_url)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [slug, title, eventDate, eventTime, location, locationDetail, description, imageUrl],
      )

      const [rows] = await pool.execute<EventRow[]>(
        `SELECT slug, title, DATE_FORMAT(event_date, '%Y-%m-%d') AS event_date,
                event_time, location, location_detail, description, image_url
         FROM events WHERE slug = ? LIMIT 1`,
        [slug],
      )
      const created = rows[0]
      if (!created) {
        throw new AppError(500, 'Event was inserted but could not be read back from database.')
      }
      return mapEvent(created)
    } catch (error) {
      rethrowDbError(error, 'Failed to publish event to database.')
    }
  }

  async updateEvent(
    slug: string,
    patch: {
      title?: string
      eventDate?: string
      eventTime?: string
      location?: string
      locationDetail?: string
      description?: string
      imageUrl?: string | null
    },
  ): Promise<AdminEventRecord> {
    const fields: string[] = []
    const values: (string | null)[] = []

    if (patch.title !== undefined) {
      const val = patch.title.trim()
      if (!val) throw new AppError(400, 'title cannot be empty.')
      fields.push('title = ?')
      values.push(val)
    }
    if (patch.eventDate !== undefined) {
      fields.push('event_date = ?')
      values.push(assertValidDateString(patch.eventDate))
    }
    if (patch.eventTime !== undefined) {
      const val = patch.eventTime.trim()
      if (!val) throw new AppError(400, 'eventTime cannot be empty.')
      fields.push('event_time = ?')
      values.push(val)
    }
    if (patch.location !== undefined) {
      const val = patch.location.trim()
      if (!val) throw new AppError(400, 'location cannot be empty.')
      fields.push('location = ?')
      values.push(val)
    }
    if (patch.locationDetail !== undefined) {
      const val = patch.locationDetail.trim()
      if (!val) throw new AppError(400, 'locationDetail cannot be empty.')
      fields.push('location_detail = ?')
      values.push(val)
    }
    if (patch.description !== undefined) {
      const val = patch.description.trim()
      if (!val) throw new AppError(400, 'description cannot be empty.')
      fields.push('description = ?')
      values.push(val)
    }
    if (patch.imageUrl !== undefined) {
      fields.push('image_url = ?')
      values.push(assertValidImageUrl(patch.imageUrl))
    }

    if (fields.length === 0) {
      throw new AppError(400, 'No fields provided to update.')
    }

    try {
      values.push(slug)
      await pool.execute<ResultSetHeader>(
        `UPDATE events SET ${fields.join(', ')} WHERE slug = ?`,
        values,
      )

      const [rows] = await pool.execute<EventRow[]>(
        `SELECT slug, title, DATE_FORMAT(event_date, '%Y-%m-%d') AS event_date,
                event_time, location, location_detail, description, image_url
         FROM events WHERE slug = ? LIMIT 1`,
        [slug],
      )
      const updated = rows[0]
      if (!updated) throw new AppError(404, 'Event not found.')
      return mapEvent(updated)
    } catch (error) {
      rethrowDbError(error, 'Failed to update event in database.')
    }
  }

  async deleteEvent(slug: string): Promise<void> {
    try {
      const [result] = await pool.execute<ResultSetHeader>(
        'DELETE FROM events WHERE slug = ?',
        [slug],
      )
      if (result.affectedRows === 0) {
        throw new AppError(404, 'Event not found.')
      }
    } catch (error) {
      rethrowDbError(error, 'Failed to delete event from database.')
    }
  }

  async listGallery(): Promise<AdminGalleryRecord[]> {
    try {
      const [rows] = await pool.execute<GalleryRow[]>(
        `SELECT slug, title, caption, category, image_url, created_at
         FROM gallery_items
         ORDER BY created_at DESC`,
      )
      return rows.map(mapGallery)
    } catch (error) {
      rethrowDbError(error, 'Failed to load gallery items from database.')
    }
  }

  async createGalleryItem(input: {
    title: string
    caption: string
    category?: string
    imageUrl: string
  }): Promise<AdminGalleryRecord> {
    const title = input.title.trim()
    const caption = input.caption.trim()
    const category = (input.category ?? '').trim() || 'General'
    const imageUrl = assertValidImageUrl(input.imageUrl)

    if (!title || !caption || !imageUrl) {
      throw new AppError(400, 'title, caption, and imageUrl are required.')
    }

    const slug = makeUniqueSlug(title, 'photo')

    try {
      await pool.execute<ResultSetHeader>(
        `INSERT INTO gallery_items (slug, title, caption, category, image_url, created_at)
         VALUES (?, ?, ?, ?, ?, NOW())`,
        [slug, title, caption, category, imageUrl],
      )

      const [rows] = await pool.execute<GalleryRow[]>(
        `SELECT slug, title, caption, category, image_url, created_at
         FROM gallery_items WHERE slug = ? LIMIT 1`,
        [slug],
      )
      const created = rows[0]
      if (!created) {
        throw new AppError(500, 'Gallery item was inserted but could not be read back from database.')
      }
      return mapGallery(created)
    } catch (error) {
      rethrowDbError(error, 'Failed to publish gallery item to database.')
    }
  }

  async updateGalleryItem(
    slug: string,
    patch: {
      title?: string
      caption?: string
      category?: string
      imageUrl?: string
    },
  ): Promise<AdminGalleryRecord> {
    const fields: string[] = []
    const values: string[] = []

    if (patch.title !== undefined) {
      const val = patch.title.trim()
      if (!val) throw new AppError(400, 'title cannot be empty.')
      fields.push('title = ?')
      values.push(val)
    }
    if (patch.caption !== undefined) {
      const val = patch.caption.trim()
      if (!val) throw new AppError(400, 'caption cannot be empty.')
      fields.push('caption = ?')
      values.push(val)
    }
    if (patch.category !== undefined) {
      fields.push('category = ?')
      values.push(patch.category.trim() || 'General')
    }
    if (patch.imageUrl !== undefined) {
      const validated = assertValidImageUrl(patch.imageUrl)
      if (!validated) throw new AppError(400, 'imageUrl cannot be empty.')
      fields.push('image_url = ?')
      values.push(validated)
    }

    if (fields.length === 0) {
      throw new AppError(400, 'No fields provided to update.')
    }

    try {
      values.push(slug)
      await pool.execute<ResultSetHeader>(
        `UPDATE gallery_items SET ${fields.join(', ')} WHERE slug = ?`,
        values,
      )

      const [rows] = await pool.execute<GalleryRow[]>(
        `SELECT slug, title, caption, category, image_url, created_at
         FROM gallery_items WHERE slug = ? LIMIT 1`,
        [slug],
      )
      const updated = rows[0]
      if (!updated) throw new AppError(404, 'Gallery item not found.')
      return mapGallery(updated)
    } catch (error) {
      rethrowDbError(error, 'Failed to update gallery item in database.')
    }
  }

  async deleteGalleryItem(slug: string): Promise<void> {
    try {
      const [result] = await pool.execute<ResultSetHeader>(
        'DELETE FROM gallery_items WHERE slug = ?',
        [slug],
      )
      if (result.affectedRows === 0) {
        throw new AppError(404, 'Gallery item not found.')
      }
    } catch (error) {
      rethrowDbError(error, 'Failed to delete gallery item from database.')
    }
  }

  async listContactMessages(): Promise<AdminMessageRecord[]> {
    try {
      const [rows] = await pool.execute<MessageRow[]>(
        `SELECT id, name, email, subject, message, created_at
         FROM contact_messages
         ORDER BY created_at DESC`,
      )
      return rows.map((row) => ({
        id: row.id,
        name: row.name,
        email: row.email,
        subject: row.subject,
        message: row.message,
        createdAt: toIsoString(row.created_at),
      }))
    } catch (error) {
      rethrowDbError(error, 'Failed to load contact messages from database.')
    }
  }

  async deleteContactMessage(id: string): Promise<void> {
    try {
      const [result] = await pool.execute<ResultSetHeader>(
        'DELETE FROM contact_messages WHERE id = ?',
        [id],
      )
      if (result.affectedRows === 0) {
        throw new AppError(404, 'Contact message not found.')
      }
    } catch (error) {
      rethrowDbError(error, 'Failed to delete contact message from database.')
    }
  }

  async listNewsletterSubscribers(): Promise<AdminSubscriberRecord[]> {
    try {
      const [rows] = await pool.execute<SubscriberRow[]>(
        `SELECT id, email, subscribed_at
         FROM newsletter_subscribers
         ORDER BY subscribed_at DESC`,
      )
      return rows.map((row) => ({
        id: row.id,
        email: row.email,
        subscribedAt: toIsoString(row.subscribed_at),
      }))
    } catch (error) {
      rethrowDbError(error, 'Failed to load newsletter subscribers from database.')
    }
  }

  async deleteNewsletterSubscriber(id: string): Promise<void> {
    try {
      const [result] = await pool.execute<ResultSetHeader>(
        'DELETE FROM newsletter_subscribers WHERE id = ?',
        [id],
      )
      if (result.affectedRows === 0) {
        throw new AppError(404, 'Subscriber not found.')
      }
    } catch (error) {
      rethrowDbError(error, 'Failed to delete subscriber from database.')
    }
  }

  async listImpactStats(): Promise<AdminStatRecord[]> {
    try {
      const [rows] = await pool.execute<StatRow[]>(
        'SELECT id, value, label, sort_order FROM impact_stats ORDER BY sort_order ASC, id ASC',
      )
      return rows.map((row) => ({
        id: row.id,
        value: row.value,
        label: row.label,
        sortOrder: row.sort_order,
      }))
    } catch (error) {
      rethrowDbError(error, 'Failed to load impact stats from database.')
    }
  }

  async replaceImpactStats(stats: Array<{ value: string; label: string }>): Promise<AdminStatRecord[]> {
    if (!Array.isArray(stats) || stats.length === 0) {
      throw new AppError(400, 'At least one impact stat is required.')
    }

    const sanitized = stats.map((item, idx) => {
      const value = String(item?.value ?? '').trim()
      const label = String(item?.label ?? '').trim()
      if (!value || !label) {
        throw new AppError(400, `Stat #${idx + 1} must have both value and label.`)
      }
      if (value.length > 64 || label.length > 255) {
        throw new AppError(400, `Stat #${idx + 1} exceeds maximum field length.`)
      }
      return { value, label, sortOrder: idx + 1 }
    })

    const connection = await pool.getConnection()
    try {
      await connection.beginTransaction()
      await connection.execute('DELETE FROM impact_stats')
      for (const stat of sanitized) {
        await connection.execute(
          'INSERT INTO impact_stats (value, label, sort_order) VALUES (?, ?, ?)',
          [stat.value, stat.label, stat.sortOrder],
        )
      }
      await connection.commit()
    } catch (error) {
      await connection.rollback()
      rethrowDbError(error, 'Failed to save impact stats to database.')
    } finally {
      connection.release()
    }

    return this.listImpactStats()
  }

  async listUsers(): Promise<AdminUserRecord[]> {
    try {
      const [rows] = await pool.execute<AdminUserRow[]>(
        `${ADMIN_USER_SELECT} ORDER BY created_at DESC`,
      )
      return rows.map(mapAdminUser)
    } catch (error) {
      rethrowDbError(error, 'Failed to load admin users from database.')
    }
  }

  async createUser(input: {
    email: string
    fullName: string
    password: string
    isActive?: boolean
  }): Promise<AdminUserRecord> {
    const email = assertValidAdminEmail(input.email)
    const fullName = input.fullName.trim()
    const passwordHash = await bcrypt.hash(assertValidAdminPassword(input.password), 12)
    const isActive = input.isActive === false ? 0 : 1

    if (!fullName || fullName.length > 255) {
      throw new AppError(400, 'fullName is required and must be 255 characters or fewer.')
    }

    try {
      await pool.execute<ResultSetHeader>(
        `INSERT INTO admin_users (email, full_name, password_hash, is_active)
         VALUES (?, ?, ?, ?)`,
        [email, fullName, passwordHash, isActive],
      )

      const [rows] = await pool.execute<AdminUserRow[]>(
        `${ADMIN_USER_SELECT} WHERE email = ? LIMIT 1`,
        [email],
      )
      const created = rows[0]
      if (!created) {
        throw new AppError(500, 'User was created but could not be read back from database.')
      }
      return mapAdminUser(created)
    } catch (error) {
      if (error instanceof AppError) throw error
      if (isDuplicateKeyError(error)) {
        throw new AppError(409, 'A user with this email already exists.')
      }
      rethrowDbError(error, 'Failed to create admin user in database.')
    }
  }

  async updateUser(
    id: string,
    patch: {
      email?: string
      fullName?: string
      password?: string
      isActive?: boolean
    },
    actorId: string,
  ): Promise<AdminUserRecord> {
    const fields: string[] = []
    const values: (string | number)[] = []

    if (patch.email !== undefined) {
      fields.push('email = ?')
      values.push(assertValidAdminEmail(patch.email))
    }
    if (patch.fullName !== undefined) {
      const fullName = patch.fullName.trim()
      if (!fullName || fullName.length > 255) {
        throw new AppError(400, 'fullName must be 255 characters or fewer.')
      }
      fields.push('full_name = ?')
      values.push(fullName)
    }
    if (patch.password !== undefined && patch.password !== '') {
      fields.push('password_hash = ?')
      values.push(await bcrypt.hash(assertValidAdminPassword(patch.password), 12))
    }
    if (patch.isActive !== undefined) {
      if (patch.isActive === false && id === actorId) {
        throw new AppError(400, 'You cannot deactivate your own account.')
      }
      fields.push('is_active = ?')
      values.push(patch.isActive ? 1 : 0)
    }

    if (fields.length === 0) {
      throw new AppError(400, 'No fields provided to update.')
    }

    try {
      values.push(id)
      await pool.execute<ResultSetHeader>(
        `UPDATE admin_users SET ${fields.join(', ')} WHERE id = ?`,
        values,
      )

      const [rows] = await pool.execute<AdminUserRow[]>(
        `${ADMIN_USER_SELECT} WHERE id = ? LIMIT 1`,
        [id],
      )
      const updated = rows[0]
      if (!updated) throw new AppError(404, 'User not found.')
      return mapAdminUser(updated)
    } catch (error) {
      if (error instanceof AppError) throw error
      if (isDuplicateKeyError(error)) {
        throw new AppError(409, 'A user with this email already exists.')
      }
      rethrowDbError(error, 'Failed to update admin user in database.')
    }
  }

  async deleteUser(id: string, actorId: string): Promise<void> {
    if (id === actorId) {
      throw new AppError(400, 'You cannot delete your own account.')
    }

    const connection = await pool.getConnection()
    try {
      await connection.beginTransaction()

      const [rows] = await connection.execute<AdminUserRow[]>(
        'SELECT id, is_active FROM admin_users WHERE id = ? LIMIT 1 FOR UPDATE',
        [id],
      )
      const target = rows[0]
      if (!target) {
        throw new AppError(404, 'User not found.')
      }

      if (target.is_active === 1) {
        const [activeRows] = await connection.execute<AdminUserRow[]>(
          'SELECT id FROM admin_users WHERE is_active = 1 FOR UPDATE',
        )
        if (activeRows.length <= 1) {
          throw new AppError(400, 'Cannot delete the last active admin account.')
        }
      }

      await connection.execute<ResultSetHeader>(
        'DELETE FROM admin_users WHERE id = ?',
        [id],
      )

      await connection.commit()
    } catch (error) {
      await connection.rollback()
      if (error instanceof AppError) throw error
      rethrowDbError(error, 'Failed to delete admin user from database.')
    } finally {
      connection.release()
    }
  }
}

export const adminService = new AdminService()
