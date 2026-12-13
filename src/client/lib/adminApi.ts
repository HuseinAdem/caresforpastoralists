import { API_BASE_URL, apiFetch, formatDateSafe, resolveImageUrl } from './api'
import { clearAdminToken, getAdminToken } from './adminAuth'
import type {
  AdminSummary,
  AdminUser,
  ContactMessage,
  EventItem,
  GalleryItem,
  NewsletterSubscriber,
  Post,
  Stat,
} from '@/types'

export async function uploadImage(file: File): Promise<string> {
  const token = getAdminToken()
  if (!token) {
    throw new Error('Admin token missing. Please sign in again.')
  }

  const form = new FormData()
  form.append('image', file)

  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}/admin/upload`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: form,
    })
  } catch {
    throw new Error('API server is unreachable. Unable to upload image.')
  }

  if (!response.ok) {
    if (response.status === 401) {
      clearAdminToken()
    }
    const payload = await response.json().catch(() => null)
    throw new Error(payload?.message || payload?.error?.message || 'Failed to upload image')
  }

  const data = (await response.json()) as { url: string }
  // Store relative /uploads/... path in DB so assets stay portable across ports/origins
  return data.url
}

function authHeaders(): Record<string, string> {
  const headers: Record<string, string> = {}
  const token = getAdminToken()
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }
  return headers
}

function buildInit(extra?: RequestInit): RequestInit {
  return {
    ...extra,
    headers: {
      ...((extra?.headers as Record<string, string> | undefined) ?? {}),
      ...authHeaders(),
    },
  }
}

type ApiPost = {
  slug: string
  title: string
  body: string
  category: string
  author: string
  image: string | null
  date: string
}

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

type ApiGalleryItem = {
  slug: string
  title: string
  caption: string
  category: string
  image: string
  createdAt: string
}

function toPost(apiPost: ApiPost): Post {
  return {
    slug: apiPost.slug,
    title: apiPost.title,
    body: apiPost.body
      .split(/\n{2,}/)
      .map((part) => part.trim())
      .filter(Boolean),
    category: apiPost.category,
    author: apiPost.author,
    date: apiPost.date,
    image: resolveImageUrl(apiPost.image),
    rawImage: apiPost.image,
  }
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

function toGalleryItem(item: ApiGalleryItem): GalleryItem {
  return {
    slug: item.slug,
    title: item.title,
    caption: item.caption,
    category: item.category,
    image: resolveImageUrl(item.image),
    rawImage: item.image,
    createdAt: item.createdAt,
  }
}

export async function verifyAdminSession(): Promise<{ admin: { id: string; email: string } }> {
  return apiFetch('/auth/me', buildInit())
}

export async function fetchAdminSummary(): Promise<AdminSummary> {
  return apiFetch<AdminSummary>('/admin/summary', buildInit())
}

export async function fetchAdminPosts(): Promise<Post[]> {
  const result = await apiFetch<ApiPost[]>('/admin/posts', buildInit())
  return result.map(toPost)
}

export async function createAdminPost(data: {
  title: string
  body: string
  category: string
  author: string
  imageUrl?: string | null
}): Promise<{ message: string; post: Post }> {
  const res = await apiFetch<{ message: string; post: ApiPost }>('/admin/posts', buildInit({
    method: 'POST',
    body: JSON.stringify(data),
  }))
  return { message: res.message, post: toPost(res.post) }
}

export async function updateAdminPost(slug: string, data: {
  title?: string
  body?: string
  category?: string
  author?: string
  imageUrl?: string | null
}): Promise<{ message: string; post: Post }> {
  const res = await apiFetch<{ message: string; post: ApiPost }>(`/admin/posts/${encodeURIComponent(slug)}`, buildInit({
    method: 'PUT',
    body: JSON.stringify(data),
  }))
  return { message: res.message, post: toPost(res.post) }
}

export async function deleteAdminPost(slug: string) {
  return apiFetch<{ message: string }>(`/admin/posts/${encodeURIComponent(slug)}`, buildInit({ method: 'DELETE' }))
}

export async function fetchAdminEvents(): Promise<EventItem[]> {
  const result = await apiFetch<ApiEvent[]>('/admin/events', buildInit())
  return result.map(toEvent)
}

export async function createAdminEvent(data: {
  title: string
  eventDate: string
  eventTime: string
  location: string
  locationDetail: string
  description: string
  imageUrl?: string | null
}): Promise<{ message: string; event: EventItem }> {
  const res = await apiFetch<{ message: string; event: ApiEvent }>('/admin/events', buildInit({
    method: 'POST',
    body: JSON.stringify(data),
  }))
  return { message: res.message, event: toEvent(res.event) }
}

export async function updateAdminEvent(slug: string, data: {
  title?: string
  eventDate?: string
  eventTime?: string
  location?: string
  locationDetail?: string
  description?: string
  imageUrl?: string | null
}): Promise<{ message: string; event: EventItem }> {
  const res = await apiFetch<{ message: string; event: ApiEvent }>(`/admin/events/${encodeURIComponent(slug)}`, buildInit({
    method: 'PUT',
    body: JSON.stringify(data),
  }))
  return { message: res.message, event: toEvent(res.event) }
}

export async function deleteAdminEvent(slug: string) {
  return apiFetch<{ message: string }>(`/admin/events/${encodeURIComponent(slug)}`, buildInit({ method: 'DELETE' }))
}

export async function fetchAdminGallery(): Promise<GalleryItem[]> {
  const result = await apiFetch<ApiGalleryItem[]>('/admin/gallery', buildInit())
  return result.map(toGalleryItem)
}

export async function createAdminGallery(data: {
  title: string
  caption: string
  category?: string
  imageUrl: string
}): Promise<{ message: string; gallery: GalleryItem }> {
  const res = await apiFetch<{ message: string; gallery: ApiGalleryItem }>('/admin/gallery', buildInit({
    method: 'POST',
    body: JSON.stringify(data),
  }))
  return { message: res.message, gallery: toGalleryItem(res.gallery) }
}

export async function updateAdminGallery(slug: string, data: {
  title?: string
  caption?: string
  category?: string
  imageUrl?: string
}): Promise<{ message: string; gallery: GalleryItem }> {
  const res = await apiFetch<{ message: string; gallery: ApiGalleryItem }>(`/admin/gallery/${encodeURIComponent(slug)}`, buildInit({
    method: 'PUT',
    body: JSON.stringify(data),
  }))
  return { message: res.message, gallery: toGalleryItem(res.gallery) }
}

export async function deleteAdminGallery(slug: string) {
  return apiFetch<{ message: string }>(`/admin/gallery/${encodeURIComponent(slug)}`, buildInit({ method: 'DELETE' }))
}

export async function fetchAdminMessages(): Promise<ContactMessage[]> {
  return apiFetch<ContactMessage[]>('/admin/messages', buildInit())
}

export async function deleteAdminMessage(id: string) {
  return apiFetch<{ message: string }>(`/admin/messages/${encodeURIComponent(id)}`, buildInit({ method: 'DELETE' }))
}

export async function fetchAdminSubscribers(): Promise<NewsletterSubscriber[]> {
  return apiFetch<NewsletterSubscriber[]>('/admin/subscribers', buildInit())
}

export async function deleteAdminSubscriber(id: string) {
  return apiFetch<{ message: string }>(`/admin/subscribers/${encodeURIComponent(id)}`, buildInit({ method: 'DELETE' }))
}

export async function fetchAdminUsers(): Promise<AdminUser[]> {
  return apiFetch<AdminUser[]>('/admin/users', buildInit())
}

export async function createAdminUser(data: {
  email: string
  fullName: string
  password: string
  isActive?: boolean
}): Promise<{ message: string; user: AdminUser }> {
  const res = await apiFetch<{ message: string; user: AdminUser }>('/admin/users', buildInit({
    method: 'POST',
    body: JSON.stringify(data),
  }))
  return res
}

export async function updateAdminUser(
  id: string,
  data: {
    email?: string
    fullName?: string
    password?: string
    isActive?: boolean
  },
): Promise<{ message: string; user: AdminUser }> {
  const res = await apiFetch<{ message: string; user: AdminUser }>(`/admin/users/${encodeURIComponent(id)}`, buildInit({
    method: 'PUT',
    body: JSON.stringify(data),
  }))
  return res
}

export async function deleteAdminUser(id: string) {
  return apiFetch<{ message: string }>(`/admin/users/${encodeURIComponent(id)}`, buildInit({ method: 'DELETE' }))
}

export async function fetchAdminStats(): Promise<Stat[]> {
  return apiFetch<Stat[]>('/admin/stats', buildInit())
}

export async function updateAdminStats(stats: Array<{ value: string; label: string }>): Promise<{ message: string; stats: Stat[] }> {
  return apiFetch<{ message: string; stats: Stat[] }>('/admin/stats', buildInit({
    method: 'PUT',
    body: JSON.stringify({ stats }),
  }))
}
