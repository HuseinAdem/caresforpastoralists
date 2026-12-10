import type { RowDataPacket } from 'mysql2/promise'
import { pool } from '../config/db.js'
import { getPost, isDatabaseUnavailable, listPosts } from '../config/localStore.js'
import { logger } from '../middleware/logger.js'

type BlogRow = RowDataPacket & {
  slug: string
  title: string
  body: string
  category: string
  author: string
  image_url: string | null
  published_at: string | Date
}

export interface BlogPost {
  slug: string
  title: string
  body: string
  category: string
  author: string
  image: string | null
  date: string
}

// Posts without an uploaded image get a deterministic CFPO field photo
// (hashed from the slug) instead of a generic stock placeholder — every post
// shows a different real photo, stable across list/detail/local-store paths.
const FALLBACK_POST_IMAGES = [
  '/uploads/1.jpg',
  '/uploads/2.jpg',
  '/uploads/3.jpg',
  '/uploads/4.jpg',
  '/uploads/5.jpg',
] as const

function fallbackPostImage(slug: string): string {
  let hash = 0
  for (const ch of slug) {
    hash = (hash * 31 + ch.charCodeAt(0)) >>> 0
  }
  return FALLBACK_POST_IMAGES[hash % FALLBACK_POST_IMAGES.length] ?? '/uploads/1.jpg'
}

function mapPost(row: BlogRow): BlogPost {
  return {
    slug: row.slug,
    title: row.title,
    body: row.body,
    category: row.category,
    author: row.author,
    image: row.image_url ?? fallbackPostImage(row.slug),
    date: row.published_at instanceof Date ? row.published_at.toISOString() : row.published_at,
  }
}

export class BlogService {
  async getAllPosts(): Promise<BlogPost[]> {
    try {
      const [rows] = await pool.execute<BlogRow[]>(
        `SELECT slug, title, body, category, author, image_url, published_at
         FROM posts
         ORDER BY published_at DESC`,
      )

      logger.info('Posts retrieved successfully', {
        method: 'GET',
        path: '/api/blog',
      })

      return rows.map(mapPost)
    } catch (error) {
      if (isDatabaseUnavailable(error)) {
        logger.warn('Database unavailable, using local store', {
          method: 'GET',
          path: '/api/blog',
        })
        return listPosts().map((row) => ({
          slug: row.slug,
          title: row.title,
          body: row.body,
          category: row.category,
          author: row.author,
          image: row.image_url ?? fallbackPostImage(row.slug),
          date: row.published_at,
        }))
      }

      logger.error('Failed to load posts', {
        method: 'GET',
        path: '/api/blog',
        message: (error as Error).message,
      })
      throw new Error('Failed to load posts')
    }
  }

  async getPostBySlug(slug: string): Promise<BlogPost | null> {
    try {
      const [rows] = await pool.execute<BlogRow[]>(
        `SELECT slug, title, body, category, author, image_url, published_at
         FROM posts
         WHERE slug = ?
         LIMIT 1`,
        [slug],
      )

      const post = rows[0]
      if (!post) {
        return null
      }

      logger.info('Post retrieved successfully', {
        method: 'GET',
        path: `/api/blog/${slug}`,
      })

      return mapPost(post)
    } catch (error) {
      if (isDatabaseUnavailable(error)) {
        const post = getPost(slug)
        if (!post) {
          return null
        }

        logger.warn('Database unavailable, using local store', {
          method: 'GET',
          path: `/api/blog/${slug}`,
        })

        return {
          slug: post.slug,
          title: post.title,
          body: post.body,
          category: post.category,
          author: post.author,
          image: post.image_url ?? fallbackPostImage(post.slug),
          date: post.published_at,
        }
      }

      logger.error('Failed to load post', {
        method: 'GET',
        path: `/api/blog/${slug}`,
        message: (error as Error).message,
      })
      throw new Error('Failed to load post')
    }
  }

  async createPost(data: {
    slug: string
    title: string
    body: string
    category: string
    author: string
    image_url?: string
  }): Promise<BlogPost> {
    try {
      await pool.execute(
        `INSERT INTO posts (slug, title, body, category, author, image_url, published_at)
         VALUES (?, ?, ?, ?, ?, ?, NOW())`,
        [data.slug, data.title, data.body, data.category, data.author, data.image_url || null],
      )

      logger.info('Post created successfully', {
        method: 'POST',
        path: '/api/admin/posts',
      })

      return {
        slug: data.slug,
        title: data.title,
        body: data.body,
        category: data.category,
        author: data.author,
        image: data.image_url || null,
        date: new Date().toISOString(),
      }
    } catch (error) {
      logger.error('Failed to create post', {
        method: 'POST',
        path: '/api/admin/posts',
        message: (error as Error).message,
      })
      throw new Error('Failed to create post')
    }
  }
}

export const blogService = new BlogService()
