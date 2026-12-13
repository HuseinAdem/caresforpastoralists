import { useEffect, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { Container } from '@/components/ui/Container'
import { ButtonLink } from '@/components/ui/Button'
import { PageHero } from '@/components/ui/PageHero'
import { StatsBar } from '@/components/ui/StatsBar'
import { RiftDivider } from '@/components/ui/RiftDivider'
import { FadeImage } from '@/components/ui/FadeImage'
import { Reveal } from '@/components/ui/Reveal'
import type { EventItem } from '@/types'
import { fetchEventBySlug } from '@/lib/eventsApi'
import { IMPACT_STATS } from '@/lib/pageStats'

export function EventDetail() {
  const { slug = '' } = useParams()
  const [event, setEvent] = useState<EventItem | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    async function loadEvent() {
      if (!slug) return
      setIsLoading(true)

      try {
        const row = await fetchEventBySlug(slug)
        if (isMounted) {
          setEvent(row)
        }
      } catch {
        if (isMounted) {
          setEvent(null)
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    void loadEvent()

    return () => {
      isMounted = false
    }
  }, [slug])

  if (isLoading) {
    return (
      <Container className="py-20">
        <p className="text-slate-600">Loading event...</p>
      </Container>
    )
  }

  if (!event) return <Navigate to="/events" replace />

  return (
    <>
      <PageHero eyebrow="Event" title={event.title} description={`${event.date} · ${event.time} · ${event.location}`} />
      <StatsBar stats={IMPACT_STATS} />
      <Container className="py-16">
        <FadeImage
          key={event.slug}
          src={event.image}
          alt=""
          containerClassName="aspect-[21/9] sm:aspect-[21/8] rounded-2xl overflow-hidden shadow-card mb-12"
          className="w-full h-full object-cover"
        />
        <div className="grid lg:grid-cols-[1.6fr_1fr] gap-14">
        <Reveal key={event.slug}>
          <div>
            <RiftDivider className="w-14 h-4 mb-8" />
            <div className="flex flex-col gap-5 max-w-2xl">
              {event.description.map((p: string, i: number) => (
                <p key={i} className="text-slate-700 leading-relaxed text-[17px]">
                  {p}
                </p>
              ))}
            </div>
            <ButtonLink to="/events" variant="ghost" className="mt-10">
              ← Back to all events
            </ButtonLink>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <aside className="bg-mist-100 rounded-xl p-7 h-fit flex flex-col gap-5">
            <div>
              <p className="text-xs font-mono uppercase tracking-wide text-forest-600 mb-1">Date</p>
              <p className="text-slate-900">{event.date}</p>
            </div>
            <div>
              <p className="text-xs font-mono uppercase tracking-wide text-forest-600 mb-1">Time</p>
              <p className="text-slate-900">{event.time}</p>
            </div>
            <div>
              <p className="text-xs font-mono uppercase tracking-wide text-forest-600 mb-1">Location</p>
              <p className="text-slate-900">{event.location}</p>
              <p className="text-sm text-slate-500">{event.locationDetail}</p>
            </div>
          </aside>
        </Reveal>
        </div>
      </Container>
    </>
  )
}
