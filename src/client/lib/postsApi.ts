import type { Post } from '@/types'
import { apiFetch, resolveImageUrl } from './api'

type ApiPost = {
  slug: string
  title: string
  body: string
  category: string
  author: string
  image: string | null
  date: string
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

export async function fetchPosts(): Promise<Post[]> {
  const result = await apiFetch<ApiPost[]>('/blog')
  return result.map(toPost)
}

export async function fetchPostBySlug(slug: string): Promise<Post> {
  const result = await apiFetch<ApiPost>(`/blog/${encodeURIComponent(slug)}`)
  return toPost(result)
}
