import { FadeImage } from './FadeImage'
import { CardShine } from './CardShine'

type PhotoCardProps = {
  src: string
  caption: string
  /** 1-based index shown as the glass badge (01, 02, …) */
  index?: number
}

/**
 * Signature CFPO photo card — cinematic zoom, shine sweep, glass index badge,
 * and a slide-up caption scrim. Shared by the Gallery and Blog pages.
 */
export function PhotoCard({ src, caption, index }: PhotoCardProps) {
  return (
    <figure className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-navy-900 shadow-card transition-shadow duration-500 hover:shadow-xl">
      <FadeImage
        src={src}
        alt={caption}
        loading="lazy"
        containerClassName="w-full h-full"
        className="w-full h-full object-cover transition-transform duration-[1200ms] ease-smooth group-hover:scale-110"
      />
      <CardShine />
      {index !== undefined && (
        <span className="absolute left-4 top-4 rounded-full bg-navy-950/60 px-3 py-1 font-mono text-[11px] font-medium tracking-[0.2em] text-amber-400 backdrop-blur-sm">
          {String(index).padStart(2, '0')}
        </span>
      )}
      <figcaption className="absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-navy-950/85 via-navy-950/40 to-transparent px-5 pb-4 pt-12 text-sm text-mist-50 opacity-0 transition-all duration-500 ease-smooth group-hover:translate-y-0 group-hover:opacity-100">
        {caption}
      </figcaption>
    </figure>
  )
}
