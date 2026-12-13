import { Link } from 'react-router-dom'
import type { Post } from '@/types'
import { FadeImage } from './FadeImage'
import { CardShine } from './CardShine'
import { formatDateSafe } from '@/lib/api'

/**
 * Compact news card for the homepage "From the field" strip — image-forward
 * with the same hover language as PhotoCard (cinematic zoom, shine sweep,
 * slide-up scrim). Date stays visible at rest; the title reveals on hover.
 */
export function NewsCard({ post }: { post: Post }) {
  return (
    <Link
      to={`/blog/${post.slug}`}
      aria-label={post.title}
      className="group relative block aspect-[4/3] overflow-hidden rounded-2xl bg-navy-900 shadow-card transition-shadow duration-500 hover:shadow-xl"
    >
      <FadeImage
        src={post.image}
        alt={post.title}
        loading="lazy"
        containerClassName="w-full h-full"
        className="w-full h-full object-cover transition-transform duration-[1200ms] ease-smooth group-hover:scale-110"
      />
      <CardShine />
      <span className="absolute left-4 top-4 max-w-[calc(100%-2rem)] truncate rounded-full bg-navy-950/60 px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-amber-400 backdrop-blur-sm">
        {post.category}
      </span>
      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950/85 via-navy-950/30 to-transparent px-5 pb-4 pt-10">
        <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-mist-100/80">
          {formatDateSafe(post.date)}
        </span>
        <span className="mt-1 block line-clamp-2 translate-y-2 text-sm font-display font-bold leading-snug text-mist-50 opacity-0 transition-all duration-500 ease-smooth group-hover:translate-y-0 group-hover:opacity-100">
          {post.title}
        </span>
      </span>
    </Link>
  )
}
