import type { Stat } from '@/types'
import { apiFetch } from './api'

export async function fetchStats(): Promise<Stat[]> {
  return apiFetch<Stat[]>('/stats')
}
