import { Link } from 'react-router-dom'
import type { Post } from '@/types'
import { FadeImage } from './FadeImage'
import { CardShine } from './CardShine'
import { formatDateSafe } from '@/lib/api'

export function PostCard({ post }: { post: Post }) {
  return (
    <Link to={`/blog/${post.slug}`} className="group flex flex-col gap-4">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
        <FadeImage
          src={post.image}
          loading="lazy"
          containerClassName="w-full h-full"
          className="w-full h-full object-cover transition-transform duration-[1200ms] ease-smooth group-hover:scale-110"
        />
        <CardShine />
      </div>
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3 text-xs font-mono uppercase tracking-wide text-forest-600">
          <span>{formatDateSafe(post.date)}</span>
          <span aria-hidden="true">·</span>
          <span>{post.category}</span>
        </div>
        <h3 className="text-[1.2rem] font-display font-bold tracking-tight leading-snug text-slate-900 group-hover:text-forest-600 transition-colors">
          {post.title}
        </h3>
      </div>
    </Link>
  )
}
