import { Link } from 'react-router-dom'
import type { EventItem } from '@/types'
import { FadeImage } from './FadeImage'
import { CardShine } from './CardShine'

export function EventCard({ event }: { event: EventItem }) {
  return (
    <Link
      to={`/events/${event.slug}`}
      className="group flex flex-col md:flex-row gap-5 border-b border-slate-900/10 py-6 first:pt-0"
    >
      <div className="relative w-full md:w-56 aspect-[4/3] md:aspect-square shrink-0 overflow-hidden rounded-xl">
        <FadeImage
          src={event.image}
          loading="lazy"
          containerClassName="w-full h-full"
          className="w-full h-full object-cover transition-transform duration-[1200ms] ease-smooth group-hover:scale-110"
        />
        <CardShine />
      </div>
      <div className="flex flex-col gap-2 py-1">
        <span className="text-xs font-mono uppercase tracking-wide text-forest-600">{event.date} &middot; {event.time}</span>
        <h3 className="text-[1.35rem] font-display font-bold tracking-tight leading-snug text-slate-900 group-hover:text-forest-600 transition-colors">
          {event.title}
        </h3>
        <p className="text-sm text-slate-500">{event.locationDetail}</p>
      </div>
    </Link>
  )
}
