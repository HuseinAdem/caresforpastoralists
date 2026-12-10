import type { GalleryItem } from '@/types'
import { apiFetch, resolveImageUrl } from './api'

type ApiGalleryItem = {
  slug: string
  title: string
  caption: string
  category: string
  image: string
  createdAt: string
}

export async function fetchGalleryItems(): Promise<GalleryItem[]> {
  const items = await apiFetch<ApiGalleryItem[]>('/gallery')
  return items.map((item) => ({
    ...item,
    image: resolveImageUrl(item.image),
    rawImage: item.image,
  }))
}
