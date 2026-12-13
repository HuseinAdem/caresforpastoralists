import { useEffect, useState } from 'react'
import { Container } from '@/components/ui/Container'
import { PageHero } from '@/components/ui/PageHero'
import { StatsBar } from '@/components/ui/StatsBar'
import { EventCard } from '@/components/ui/EventCard'
import { Reveal } from '@/components/ui/Reveal'
import type { EventItem } from '@/types'
import { fetchEvents } from '@/lib/eventsApi'

export function Events() {
  const [events, setEvents] = useState<EventItem[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    async function loadEvents() {
      try {
        const rows = await fetchEvents()
        if (isMounted) setEvents(rows)
      } catch {
        if (isMounted) setEvents([])
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    void loadEvents()

    return () => {
      isMounted = false
    }
  }, [])

  const eventStats = [
    { value: String(events.length), label: 'Upcoming events' },
    { value: 'Open', label: 'To all community members' },
    { value: '2024', label: 'Licensed in Ethiopia' },
    { value: '12', label: 'Thematic program areas' },
  ]

  return (
    <>
      <PageHero
        eyebrow="Events & Workshops"
        title="Upcoming Events"
        description="Training workshops, community mobilization meetings, and partner convenings across Ethiopia."
      />
      <StatsBar stats={eventStats} />
      <Container className="py-16">
        {isLoading ? (
          <p className="text-slate-600">Loading events...</p>
        ) : events.length === 0 ? (
          <p className="text-slate-600">No upcoming events. Check back soon.</p>
        ) : (
          <div className="flex flex-col max-w-3xl">
            {events.map((event, i) => (
              <Reveal key={event.slug} delay={i * 0.06}>
                <EventCard event={event} />
              </Reveal>
            ))}
          </div>
        )}
      </Container>
    </>
  )
}
