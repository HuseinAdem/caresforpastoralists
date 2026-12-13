export type Program = {
  slug: string
  title: string
  shortTitle: string
  summary: string
  description: string[]
  icon: IconName
  stats: { label: string; value: string }[]
  image: string
}

export type Post = {
  slug: string
  title: string
  body: string[]
  category: string
  author: string
  date: string
  image: string
  rawImage?: string | null
}

export type EventItem = {
  slug: string
  title: string
  date: string
  eventDate: string
  time: string
  location: string
  locationDetail: string
  description: string[]
  image: string
  rawImage?: string | null
}

export type GalleryItem = {
  slug: string
  title: string
  caption: string
  category: string
  image: string
  rawImage?: string | null
  createdAt: string
}

export type ContactMessage = {
  id: string
  name: string
  email: string
  subject: string
  message: string
  createdAt: string
}

export type NewsletterSubscriber = {
  id: string
  email: string
  subscribedAt: string
}

export type AdminUser = {
  id: string
  email: string
  fullName: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export type AdminSummary = {
  dbConnected: boolean
  counts: {
    posts: number
    events: number
    gallery: number
    programs: number
    messages: number
    subscribers: number
    users: number
  }
}

export type TeamMember = {
  name: string
  role: string
  bio: string
}

export type Stat = {
  id?: number
  value: string
  label: string
  sortOrder?: number
}

export type ImpactResult = {
  title: string
  summary: string
  resultValue: string
  resultLabel: string
}

export type IconName =
  | 'livelihoods'
  | 'nature'
  | 'health'
  | 'education'
  | 'water'
  | 'peace'
  | 'governance'
  | 'leadership'
  | 'operations'
  | 'community'
