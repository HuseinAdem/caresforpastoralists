import type { EventItem } from '@/types'
import { apiFetch, formatDateSafe, resolveImageUrl } from './api'

type ApiEvent = {
  slug: string
  title: string
  eventDate: string
  eventTime: string
  location: string
  locationDetail: string
  description: string
  image: string | null
}

function toEvent(item: ApiEvent): EventItem {
  return {
    slug: item.slug,
    title: item.title,
    date: formatDateSafe(item.eventDate, true),
    eventDate: item.eventDate,
    time: item.eventTime,
    location: item.location,
    locationDetail: item.locationDetail,
    description: item.description
      .split(/\n{2,}/)
      .map((part) => part.trim())
      .filter(Boolean),
    image: resolveImageUrl(item.image),
    rawImage: item.image,
  }
}

export async function fetchEvents(): Promise<EventItem[]> {
  const rows = await apiFetch<ApiEvent[]>('/events')
  return rows.map(toEvent)
}

export async function fetchEventBySlug(slug: string): Promise<EventItem> {
  const row = await apiFetch<ApiEvent>(`/events/${encodeURIComponent(slug)}`)
  return toEvent(row)
}
