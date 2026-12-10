import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

type ContactRecord = {
  id: string
  name: string
  email: string
  subject: string
  message: string
  created_at: string
}

type NewsletterRecord = {
  id: string
  email: string
  subscribed_at: string
}

type PostRecord = {
  slug: string
  title: string
  body: string
  category: string
  author: string
  image_url: string | null
  published_at: string
}

type EventRecord = {
  slug: string
  title: string
  event_date: string
  event_time: string
  location: string
  location_detail: string
  description: string
  image_url: string | null
}

type GalleryRecord = {
  slug: string
  title: string
  caption: string
  category: string
  image_url: string
  created_at: string
}

type StoreData = {
  contact_messages: ContactRecord[]
  newsletter_subscribers: NewsletterRecord[]
  posts: PostRecord[]
  events: EventRecord[]
  gallery_items: GalleryRecord[]
}

const storePath = path.join(process.cwd(), 'db', 'local-store.json')

function defaultData(): StoreData {
  return {
    contact_messages: [],
    newsletter_subscribers: [],
    posts: [],
    events: [],
    gallery_items: [],
  }
}

function ensureStoreFile() {
  const dir = path.dirname(storePath)
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true })
  }
  if (!existsSync(storePath)) {
    writeFileSync(storePath, JSON.stringify(defaultData(), null, 2), 'utf-8')
  }
}

function readStore(): StoreData {
  ensureStoreFile()
  try {
    const raw = readFileSync(storePath, 'utf-8')
    return { ...defaultData(), ...(JSON.parse(raw) as Partial<StoreData>) }
  } catch {
    return defaultData()
  }
}

function writeStore(data: StoreData) {
  ensureStoreFile()
  writeFileSync(storePath, JSON.stringify(data, null, 2), 'utf-8')
}

export function isDatabaseUnavailable(error: unknown): boolean {
  const err = error as { code?: string; message?: string; errors?: Array<{ code?: string; message?: string }> }
  const knownCodes = new Set([
    'ECONNREFUSED',
    'ECONNRESET',
    'ETIMEDOUT',
    'EAI_AGAIN',
    'EPIPE',
    'PROTOCOL_CONNECTION_LOST',
    'PROTOCOL_ENQUEUE_AFTER_FATAL_ERROR',
    'ER_ACCESS_DENIED_ERROR',
    'ER_BAD_DB_ERROR',
    'ER_NO_SUCH_TABLE',
    'ER_NOT_SUPPORTED_AUTH_MODE',
    'ER_CON_COUNT_ERROR',
  ])

  if (err?.code && knownCodes.has(err.code)) {
    return true
  }

  if (Array.isArray(err?.errors) && err.errors.some((nested) => (nested.code && knownCodes.has(nested.code)) || isUnavailableMessage(nested.message))) {
    return true
  }

  return isUnavailableMessage(err?.message)
}

// Message-level detection for driver errors that carry no useful `code`
// (e.g. mysql2's caching_sha2_password RSA-key refusal).
function isUnavailableMessage(message: unknown): boolean {
  const msg = String(message ?? '')
  return [
    'ECONNREFUSED',
    'ECONNRESET',
    'ETIMEDOUT',
    'EAI_AGAIN',
    'PROTOCOL_CONNECTION_LOST',
    'caching_sha2_password',
    'allowPublicKeyRetrieval',
    'serverPublicKey',
  ].some((pattern) => msg.includes(pattern))
}

export function saveContactMessage(contact: Omit<ContactRecord, 'id' | 'created_at'>) {
  const data = readStore()
  data.contact_messages.unshift({
    id: crypto.randomUUID(),
    ...contact,
    created_at: new Date().toISOString(),
  })
  writeStore(data)
}

export function upsertNewsletterSubscriber(email: string) {
  const data = readStore()
  const existing = data.newsletter_subscribers.find((item) => item.email === email)
  if (existing) {
    existing.subscribed_at = new Date().toISOString()
  } else {
    data.newsletter_subscribers.unshift({
      id: crypto.randomUUID(),
      email,
      subscribed_at: new Date().toISOString(),
    })
  }
  writeStore(data)
}

export function savePost(post: PostRecord) {
  const data = readStore()
  data.posts.unshift(post)
  writeStore(data)
}

export function listPosts(): PostRecord[] {
  return readStore().posts
}

export function getPost(slug: string): PostRecord | undefined {
  return readStore().posts.find((item) => item.slug === slug)
}

export function saveEvent(event: EventRecord) {
  const data = readStore()
  data.events.unshift(event)
  writeStore(data)
}

export function listEvents(): EventRecord[] {
  return readStore().events
}

export function getEvent(slug: string): EventRecord | undefined {
  return readStore().events.find((item) => item.slug === slug)
}

export function saveGalleryItem(item: GalleryRecord) {
  const data = readStore()
  data.gallery_items.unshift(item)
  writeStore(data)
}

export function listGalleryItems(): GalleryRecord[] {
  return readStore().gallery_items
}

export function getGalleryItem(slug: string): GalleryRecord | undefined {
  return readStore().gallery_items.find((item) => item.slug === slug)
}

export function updateGalleryItem(slug: string, patch: Partial<GalleryRecord>) {
  const data = readStore()
  const index = data.gallery_items.findIndex((item) => item.slug === slug)
  if (index >= 0) {
    const existing = data.gallery_items[index]!
    data.gallery_items[index] = {
      slug: patch.slug ?? existing.slug,
      title: patch.title ?? existing.title,
      caption: patch.caption ?? existing.caption,
      category: patch.category ?? existing.category,
      image_url: patch.image_url ?? existing.image_url,
      created_at: patch.created_at ?? existing.created_at,
    }
    writeStore(data)
  }
}

export function deleteGalleryItem(slug: string) {
  const data = readStore()
  data.gallery_items = data.gallery_items.filter((item) => item.slug !== slug)
  writeStore(data)
}

export function updatePost(slug: string, patch: Partial<PostRecord>) {
  const data = readStore()
  const index = data.posts.findIndex((item) => item.slug === slug)
  if (index >= 0) {
    const existing = data.posts[index]!
    data.posts[index] = {
      slug: patch.slug ?? existing.slug,
      title: patch.title ?? existing.title,
      body: patch.body ?? existing.body,
      category: patch.category ?? existing.category,
      author: patch.author ?? existing.author,
      image_url: patch.image_url ?? existing.image_url,
      published_at: patch.published_at ?? existing.published_at,
    }
    writeStore(data)
  }
}

export function deletePost(slug: string) {
  const data = readStore()
  data.posts = data.posts.filter((item) => item.slug !== slug)
  writeStore(data)
}

export function updateEvent(slug: string, patch: Partial<EventRecord>) {
  const data = readStore()
  const index = data.events.findIndex((item) => item.slug === slug)
  if (index >= 0) {
    const existing = data.events[index]!
    data.events[index] = {
      slug: patch.slug ?? existing.slug,
      title: patch.title ?? existing.title,
      event_date: patch.event_date ?? existing.event_date,
      event_time: patch.event_time ?? existing.event_time,
      location: patch.location ?? existing.location,
      location_detail: patch.location_detail ?? existing.location_detail,
      description: patch.description ?? existing.description,
      image_url: patch.image_url ?? existing.image_url,
    }
    writeStore(data)
  }
}

export function deleteEvent(slug: string) {
  const data = readStore()
  data.events = data.events.filter((item) => item.slug !== slug)
  writeStore(data)
}
