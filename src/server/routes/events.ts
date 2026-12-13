import { Router } from 'express'
import type { RowDataPacket } from 'mysql2/promise'
import { pool } from '../config/db.js'
import { getEvent, isDatabaseUnavailable, listEvents } from '../config/localStore.js'
import { asyncHandler, AppError } from '../middleware/errorHandler.js'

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

function mapEvent(row: EventRow) {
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

export const eventsRouter = Router()

eventsRouter.get('/', asyncHandler(async (_req, res) => {
  try {
    const [rows] = await pool.execute<EventRow[]>(
      `SELECT slug, title, DATE_FORMAT(event_date, '%Y-%m-%d') AS event_date,
              event_time, location, location_detail, description, image_url
       FROM events
       ORDER BY event_date DESC, title ASC`,
    )

    res.json(rows.map(mapEvent))
  } catch (error) {
    if (isDatabaseUnavailable(error)) {
      res.json(
        listEvents().map((row) => ({
          slug: row.slug,
          title: row.title,
          eventDate: row.event_date,
          eventTime: row.event_time,
          location: row.location,
          locationDetail: row.location_detail,
          description: row.description,
          image: row.image_url,
        })),
      )
      return
    }

    throw new AppError(500, 'Failed to load events.')
  }
}))

eventsRouter.get('/:slug', asyncHandler(async (req, res) => {
  const slug = String(req.params.slug ?? '').trim()

  try {
    const [rows] = await pool.execute<EventRow[]>(
      `SELECT slug, title, DATE_FORMAT(event_date, '%Y-%m-%d') AS event_date,
              event_time, location, location_detail, description, image_url
       FROM events
       WHERE slug = ?
       LIMIT 1`,
      [slug],
    )

    const event = rows[0]
    if (!event) {
      res.status(404).json({ message: 'Event not found.' })
      return
    }

    res.json(mapEvent(event))
  } catch (error) {
    if (isDatabaseUnavailable(error)) {
      const event = getEvent(slug)
      if (!event) {
        res.status(404).json({ message: 'Event not found.' })
        return
      }

      res.json({
        slug: event.slug,
        title: event.title,
        eventDate: event.event_date,
        eventTime: event.event_time,
        location: event.location,
        locationDetail: event.location_detail,
        description: event.description,
        image: event.image_url,
      })
      return
    }

    throw new AppError(500, 'Failed to load event.')
  }
}))
