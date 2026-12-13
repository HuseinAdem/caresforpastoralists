import { Router } from 'express'
import type { RowDataPacket } from 'mysql2/promise'
import { pool } from '../config/db.js'
import { isDatabaseUnavailable, listGalleryItems } from '../config/localStore.js'
import { asyncHandler, AppError } from '../middleware/errorHandler.js'

type GalleryRow = RowDataPacket & {
  slug: string
  title: string
  caption: string
  category: string
  image_url: string
  created_at: string | Date
}

function mapGallery(row: GalleryRow) {
  return {
    slug: row.slug,
    title: row.title,
    caption: row.caption,
    category: row.category,
    image: row.image_url,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
  }
}

export const galleryRouter = Router()

galleryRouter.get('/', asyncHandler(async (_req, res) => {
  try {
    const [rows] = await pool.execute<GalleryRow[]>(
      `SELECT slug, title, caption, category, image_url, created_at
       FROM gallery_items
       ORDER BY created_at DESC`,
    )

    res.json(rows.map(mapGallery))
  } catch (error) {
    if (isDatabaseUnavailable(error)) {
      res.json(
        listGalleryItems().map((row) => ({
          slug: row.slug,
          title: row.title,
          caption: row.caption,
          category: row.category,
          image: row.image_url,
          createdAt: row.created_at,
        })),
      )
      return
    }

    throw new AppError(500, 'Failed to load gallery items.')
  }
}))
