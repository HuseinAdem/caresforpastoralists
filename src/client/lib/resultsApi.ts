import type { ImpactResult } from '@/types'
import { apiFetch } from './api'

export async function fetchImpactResults(): Promise<ImpactResult[]> {
  return apiFetch<ImpactResult[]>('/results')
}
