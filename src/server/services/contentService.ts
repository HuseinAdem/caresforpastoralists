import type { RowDataPacket } from 'mysql2/promise'
import { pool } from '../config/db.js'
import { isDatabaseUnavailable } from '../config/localStore.js'
import { logger } from '../middleware/logger.js'

type ProgramRow = RowDataPacket & {
  slug: string
  title: string
  short_title: string
  summary: string
  description: string
  icon: string
  stats: unknown
  image_url: string | null
}

type StatRow = RowDataPacket & {
  value: string
  label: string
  sort_order: number
}

type ResultRow = RowDataPacket & {
  title: string
  summary: string
  result_value: string
  result_label: string
  sort_order: number
}

export interface Program {
  slug: string
  title: string
  shortTitle: string
  summary: string
  description: string
  icon: string
  stats: { label: string; value: string }[]
  image: string | null
}

export interface ImpactStat {
  value: string
  label: string
}

export interface ImpactResult {
  title: string
  summary: string
  resultValue: string
  resultLabel: string
}

function parseStats(raw: unknown): { label: string; value: string }[] {
  if (raw == null) return []
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter(
        (s): s is { label: string; value: string } =>
          typeof s === 'object' && s !== null &&
          typeof (s as { label?: unknown }).label === 'string' &&
          typeof (s as { value?: unknown }).value === 'string',
      )
      .map((s) => ({ label: s.label, value: s.value }))
  } catch {
    return []
  }
}

function mapProgram(row: ProgramRow): Program {
  return {
    slug: row.slug,
    title: row.title,
    shortTitle: row.short_title,
    summary: row.summary,
    description: row.description,
    icon: row.icon,
    stats: parseStats(row.stats),
    image: row.image_url,
  }
}

export class ContentService {
  async getPrograms(): Promise<Program[]> {
    try {
      const [rows] = await pool.execute<ProgramRow[]>(
        `SELECT slug, title, short_title, summary, description, icon, stats, image_url
         FROM programs
         ORDER BY slug`,
      )
      return rows.map(mapProgram)
    } catch (error) {
      if (isDatabaseUnavailable(error)) {
        logger.warn('Database unavailable, returning empty programs list', {
          method: 'GET',
          path: '/api/programs',
        })
        return []
      }
      throw error
    }
  }

  async getProgramBySlug(slug: string): Promise<Program | null> {
    try {
      const [rows] = await pool.execute<ProgramRow[]>(
        `SELECT slug, title, short_title, summary, description, icon, stats, image_url
         FROM programs
         WHERE slug = ?
         LIMIT 1`,
        [slug],
      )
      const row = rows[0]
      return row ? mapProgram(row) : null
    } catch (error) {
      if (isDatabaseUnavailable(error)) return null
      throw error
    }
  }

  async getImpactStats(): Promise<ImpactStat[]> {
    try {
      const [rows] = await pool.execute<StatRow[]>(
        `SELECT value, label FROM impact_stats ORDER BY sort_order, id`,
      )
      return rows.map((row) => ({ value: row.value, label: row.label }))
    } catch (error) {
      if (isDatabaseUnavailable(error)) return []
      throw error
    }
  }

  async getImpactResults(): Promise<ImpactResult[]> {
    try {
      const [rows] = await pool.execute<ResultRow[]>(
        `SELECT title, summary, result_value, result_label
         FROM impact_results
         ORDER BY sort_order, id`,
      )
      return rows.map((row) => ({
        title: row.title,
        summary: row.summary,
        resultValue: row.result_value,
        resultLabel: row.result_label,
      }))
    } catch (error) {
      if (isDatabaseUnavailable(error)) return []
      throw error
    }
  }
}

export const contentService = new ContentService()
