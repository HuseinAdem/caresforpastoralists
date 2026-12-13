import type { IconName, Program } from '@/types'
import { apiFetch, resolveImageUrl } from './api'

type ApiProgram = {
  slug: string
  title: string
  shortTitle: string
  summary: string
  description: string
  icon: string
  stats: { label: string; value: string }[] | null
  image: string | null
}

const ICON_NAMES: readonly IconName[] = [
  'livelihoods', 'nature', 'health', 'education', 'water', 'peace',
  'governance', 'leadership', 'operations', 'community',
]

function toIconName(icon: string): IconName {
  return (ICON_NAMES as readonly string[]).includes(icon) ? (icon as IconName) : 'community'
}

function toProgram(apiProgram: ApiProgram): Program {
  return {
    slug: apiProgram.slug,
    title: apiProgram.title,
    shortTitle: apiProgram.shortTitle,
    summary: apiProgram.summary,
    description: apiProgram.description
      .split(/\n{2,}/)
      .map((part) => part.trim())
      .filter(Boolean),
    icon: toIconName(apiProgram.icon),
    stats: Array.isArray(apiProgram.stats) ? apiProgram.stats : [],
    image: resolveImageUrl(apiProgram.image),
  }
}

export async function fetchPrograms(): Promise<Program[]> {
  const result = await apiFetch<ApiProgram[]>('/programs')
  return result.map(toProgram)
}

export async function fetchProgramBySlug(slug: string): Promise<Program> {
  const result = await apiFetch<ApiProgram>(`/programs/${slug}`)
  return toProgram(result)
}
