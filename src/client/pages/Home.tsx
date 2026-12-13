import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Container } from '@/components/ui/Container'
import { ButtonLink } from '@/components/ui/Button'
import { RiftDivider } from '@/components/ui/RiftDivider'
import { ContourPattern } from '@/components/ui/ContourPattern'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { StatsBar } from '@/components/ui/StatsBar'
import { CardShine } from '@/components/ui/CardShine'
import { ProgramCard } from '@/components/ui/ProgramCard'
import { PhotoCard } from '@/components/ui/PhotoCard'
import { NewsCard } from '@/components/ui/NewsCard'
import { EventCard } from '@/components/ui/EventCard'
import { Reveal } from '@/components/ui/Reveal'
import { HeroBackdrop } from '@/components/ui/HeroBackdrop'
import type { Post, EventItem, Program, Stat, ImpactResult } from '@/types'
import { fetchPosts } from '@/lib/postsApi'
import { fetchEvents } from '@/lib/eventsApi'
import { fetchPrograms } from '@/lib/programsApi'
import { fetchStats } from '@/lib/statsApi'
import { fetchImpactResults } from '@/lib/resultsApi'
import { site } from '@/config/site'

// About teaser collage — eight equal small cards, each captioned on the image.
const ABOUT_PHOTOS: ReadonlyArray<{ src: string; caption: string }> = [
  { src: '/uploads/2.jpg', caption: "Women's economic empowerment & encouragement" },
  { src: '/uploads/comn.jpg', caption: 'Community engagement & participation' },
  { src: '/uploads/comn2.jpg', caption: 'Community mobilization & dialogue' },
  { src: '/uploads/comn3.jpg', caption: 'Youth economic empowerment & encouragement' },
  { src: '/uploads/educo.jpg', caption: 'Education & life-skills programs' },
  { src: '/uploads/3.jpg', caption: 'Female student support & encouragement' },
  { src: '/uploads/ent.jpg', caption: 'Enterprise & livelihood development' },
  { src: '/uploads/6.jpg', caption: 'Disability support & inclusion' },
]

export function Home() {
  const reduceMotion = useReducedMotion()
  const [posts, setPosts] = useState<Post[]>([])
  const [events, setEvents] = useState<EventItem[]>([])
  const [programs, setPrograms] = useState<Program[]>([])
  const [stats, setStats] = useState<Stat[]>([])
  const [results, setResults] = useState<ImpactResult[]>([])

  useEffect(() => {
    let isMounted = true

    async function loadData() {
      const [apiPosts, apiEvents, apiPrograms, apiStats, apiResults] = await Promise.allSettled([
        fetchPosts(),
        fetchEvents(),
        fetchPrograms(),
        fetchStats(),
        fetchImpactResults(),
      ])
      if (!isMounted) return
      if (apiPosts.status === 'fulfilled') setPosts(apiPosts.value)
      if (apiEvents.status === 'fulfilled') setEvents(apiEvents.value)
      if (apiPrograms.status === 'fulfilled') setPrograms(apiPrograms.value)
      if (apiStats.status === 'fulfilled') setStats(apiStats.value)
      if (apiResults.status === 'fulfilled') setResults(apiResults.value)
    }

    void loadData()

    return () => {
      isMounted = false
    }
  }, [])

  return (
    <>
      {/* Hero — compact viewport-fitted framing so hero + stats bar sit cleanly on screen */}
      <section className="relative flex items-center bg-navy-950 overflow-hidden min-h-[clamp(410px,calc(100dvh-5rem-5rem),560px)]">
        <HeroBackdrop />
        <div className="absolute inset-0 bg-gradient-to-br from-navy-950/90 via-navy-950/60 to-navy-950/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/75 via-transparent to-navy-950/20" />
        <div
          className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-amber-500/10 blur-3xl"
          aria-hidden="true"
        />
        <ContourPattern className="absolute inset-0 w-full h-full" opacity={0.14} />

        <Container className="relative z-10 flex flex-col gap-4 md:gap-5 pt-8 pb-16 md:pt-10 md:pb-20 max-w-3xl">
          <motion.span
            className="eyebrow !text-amber-400"
            initial={{ opacity: 0, y: reduceMotion ? 0 : 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {site.registration}
          </motion.span>
          <motion.h1
            className="text-[clamp(1.85rem,1.25rem+2.5vw,3.35rem)] font-display font-bold text-mist-50 leading-[1.1] tracking-tight"
            initial={{ opacity: 0, y: reduceMotion ? 0 : 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08 }}
          >
            Empowering pastoral and agro pastoral communities in Ethiopia
          </motion.h1>
          <RiftDivider className="w-16 h-4" color="#F4A300" />
          <motion.p
            className="text-mist-100/85 text-base md:text-[17px] leading-relaxed max-w-xl"
            initial={{ opacity: 0, y: reduceMotion ? 0 : 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.16 }}
          >
            A youth-led Ethiopian civil society organization delivering locally led, community-driven
            humanitarian and development solutions — combining local knowledge, community trust, and
            technical expertise across remote pastoralist areas.
          </motion.p>
          <motion.div
            className="flex flex-wrap gap-3.5 pt-1"
            initial={{ opacity: 0, y: reduceMotion ? 0 : 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.24 }}
          >
            <ButtonLink to="/get-involved/donate" variant="primary">
              Donate Now
            </ButtonLink>
            <ButtonLink to="/our-work" variant="secondary">
              See Our Work
            </ButtonLink>
          </motion.div>
        </Container>
      </section>

      {/* Stats bar */}
      <StatsBar stats={stats} />

      {/* About teaser — feature panel above a full-width photo grid */}
      <section className="py-20 md:py-24">
        <Container className="flex flex-col">
          <Reveal>
            <div className="rounded-t-2xl border border-slate-900/10 border-b-0 bg-white px-8 pt-10 pb-10 md:px-12 md:pt-12 md:pb-12 shadow-card">
              <div className="flex flex-col gap-5 max-w-3xl">
                <h2 className="text-3xl md:text-4xl font-bold leading-tight tracking-tight text-slate-900">
                  Building resilient communities since 2024
                </h2>
                <RiftDivider className="w-16 h-4" color="#0B6E4F" />
              </div>
              <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-center">
                <p className="text-base leading-relaxed text-slate-700 max-w-2xl">
                  Through a participatory and rights-based approach, CFPO places communities at the
                  center of planning, implementation, monitoring, and decision-making—building
                  self-reliant, prosperous pastoralist and agro-pastoralist communities.
                </p>
                <div className="flex lg:justify-end">
                  <ButtonLink to="/about/our-story" variant="primary">
                    Read our story →
                  </ButtonLink>
                </div>
              </div>
            </div>
          </Reveal>
          <div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-5">
              {ABOUT_PHOTOS.map((photo, i) => (
                <Reveal key={photo.src} index={i}>
                  <PhotoCard src={photo.src} caption={photo.caption} index={i + 1} showCaption />
                </Reveal>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* Programs */}
      {programs.length > 0 && (
      <section className="py-20 md:py-24 bg-mist-100">
        <Container>
          <Reveal className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-14">
            <>
              <SectionHeading
                eyebrow="Technical & Programmatic Capacity"
                title="Our thematic areas"
                description="CFPO possesses the institutional capacity to design, implement, and manage integrated humanitarian, recovery, resilience, and development programs across multiple thematic sectors."
              />
              <ButtonLink to="/our-work" variant="ghost">
                View thematic focus →
              </ButtonLink>
            </>
          </Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {programs.map((program, i) => (
              <Reveal key={program.slug} index={i}>
                <ProgramCard program={program} />
              </Reveal>
            ))}
          </div>
          <Reveal delay={0.15}>
            <p className="mt-10 max-w-3xl text-sm leading-relaxed text-slate-600 border-l-2 border-amber-500/60 pl-5">
              The organization applies evidence-based programming, community engagement methodologies,
              and inclusive approaches that ensure meaningful participation of women, youth, persons with
              disabilities, internally displaced persons (IDPs), and other marginalized groups.
            </p>
          </Reveal>
        </Container>
      </section>
      )}

      {/* Results achieved */}
      {results.length > 0 && (
      <section className="py-20 md:py-24">
        <Container>
          <Reveal className="mb-14">
            <SectionHeading
              eyebrow="Results Achieved"
              title="Measured impact from the field"
              description="Verified outcomes from our program interventions — each figure reflects activities implemented and results achieved."
            />
          </Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {results.map((result, i) => (
              <Reveal key={result.title} index={i}>
                <article className="group relative flex flex-col gap-3 h-full bg-white border border-slate-900/8 rounded-xl p-6 shadow-card hover-lift overflow-hidden">
                  <CardShine tone="card" />
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-3xl font-medium text-forest-600">{result.resultValue}</span>
                    <span className="text-[11px] font-mono uppercase tracking-wide text-slate-500 leading-snug">{result.resultLabel}</span>
                  </div>
                  <RiftDivider className="w-10 h-1" color="#0B6E4F" />
                  <h3 className="text-lg font-display font-bold leading-snug text-slate-900 group-hover:text-forest-600 transition-colors">
                    {result.title}
                  </h3>
                  <p className="text-sm text-slate-700 leading-relaxed flex-1">{result.summary}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>
      )}

      {/* Events */}
      {events.length > 0 && (
      <section className="py-20 md:py-24">
        <Container className="grid md:grid-cols-[1fr_1.4fr] gap-14">
          <Reveal>
            <SectionHeading
              eyebrow="Events & Workshops"
              title="Learning and collaboration on the ground"
              description="From training workshops to community mobilization meetings, our events are where grassroots work happens in the open."
            />
            <ButtonLink to="/events" variant="ghost" className="mt-6">
              View all events →
            </ButtonLink>
          </Reveal>
          <div className="flex flex-col">
            {events.slice(0, 2).map((event, i) => (
              <Reveal key={event.slug} delay={0.1 + i * 0.08}>
                <EventCard event={event} />
              </Reveal>
            ))}
          </div>
        </Container>
      </section>
      )}

      {/* Donate CTA */}
      <section className="relative bg-forest-600 py-20 overflow-hidden">
        <ContourPattern className="absolute inset-0 w-full h-full" stroke="#DCEEE6" opacity={0.15} />
        <Reveal>
          <Container className="relative flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="max-w-xl">
              <span className="eyebrow text-forest-100">Support our work</span>
              <h2 className="text-3xl md:text-4xl font-display font-bold text-mist-50 mt-3 leading-tight">
                Your gift funds real, community-led change
              </h2>
            </div>
            <ButtonLink to="/get-involved/donate" variant="secondary" className="shrink-0 bg-mist-50 text-forest-700 border-mist-50 hover:bg-mist-100">
              Donate Now
            </ButtonLink>
          </Container>
        </Reveal>
      </section>

      {/* News */}
      {posts.length > 0 && (
      <section className="py-20 md:py-24 bg-mist-100">
        <Container>
          <Reveal className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-14">
            <>
              <SectionHeading eyebrow="Recent News & Updates" title="From the field" />
              <ButtonLink to="/blog" variant="ghost">
                View all news →
              </ButtonLink>
            </>
          </Reveal>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {posts.map((post, i) => (
              <Reveal key={post.slug} index={i}>
                <NewsCard post={post} />
              </Reveal>
            ))}
          </div>
        </Container>
      </section>
      )}
    </>
  )
}
