import { useEffect, useMemo, useState } from 'react'
import { Container } from '@/components/ui/Container'
import { PageHero } from '@/components/ui/PageHero'
import { StatsBar } from '@/components/ui/StatsBar'
import { OUR_WORK_STATS } from '@/lib/pageStats'
import { ProgramCard } from '@/components/ui/ProgramCard'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { ButtonLink } from '@/components/ui/Button'
import { Reveal } from '@/components/ui/Reveal'
import { fetchPrograms } from '@/lib/programsApi'
import {
  mealApproach,
  technicalProgrammaticCapacity,
  type CapacitySector,
} from '@/data/organizationProfile'
import type { Program } from '@/types'

const CATEGORY_ORDER: CapacitySector['category'][] = [
  'Humanitarian & Resilience',
  'Health & Basic Services',
  'Empowerment & Cohesion',
]

export function OurWork() {
  const [programs, setPrograms] = useState<Program[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    async function loadPrograms() {
      try {
        const rows = await fetchPrograms()
        if (isMounted) setPrograms(rows)
      } catch {
        if (isMounted) setPrograms([])
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    void loadPrograms()

    return () => {
      isMounted = false
    }
  }, [])

  const sectorsByCategory = useMemo(
    () =>
      CATEGORY_ORDER.map((category) => ({
        category,
        items: technicalProgrammaticCapacity.sectors.filter((s) => s.category === category),
      })),
    [],
  )

  return (
    <>
      <PageHero
        eyebrow="Our Work"
        title="Technical & Programmatic Capacity"
        description={technicalProgrammaticCapacity.intro}
      />
      <StatsBar stats={OUR_WORK_STATS} />

      <Container className="py-16 space-y-16">
        {/* Multi-sector Thematic Matrix */}
        <section aria-label="Thematic sectors" className="space-y-8">
          <Reveal>
            <SectionHeading
              eyebrow="Thematic Sectors"
              title="Integrated humanitarian, recovery, resilience, and development programs"
              description={technicalProgrammaticCapacity.methodology}
            />
          </Reveal>

          <div className="grid md:grid-cols-3 gap-6">
            {sectorsByCategory.map((group, i) => (
              <Reveal
                key={group.category}
                index={i}
                className="rounded-2xl border border-slate-900/10 bg-white p-6 shadow-card"
              >
                <h3 className="text-base font-display font-bold text-slate-900 pb-3 border-b border-slate-100">
                  {group.category}
                </h3>
                <ul className="mt-4 space-y-2.5 pl-0 text-sm text-slate-700 leading-relaxed">
                  {group.items.map((sector) => (
                    <li key={sector.title} className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-forest-600" aria-hidden="true" />
                      <span>{sector.title}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Core Database-Backed Program Profiles */}
        <section aria-label="Core community programs" className="space-y-8">
          <Reveal>
            <SectionHeading
              eyebrow="Field Implementation"
              title="Core community programs"
              description="Explore detailed impact snapshots and field methodologies across our active program areas."
            />
          </Reveal>

          {isLoading ? (
            <p className="text-slate-600">Loading programs...</p>
          ) : programs.length === 0 ? (
            <p className="text-slate-600">Programs are being updated. Please check back soon.</p>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {programs.map((program, i) => (
                <Reveal key={program.slug} index={i}>
                  <ProgramCard program={program} />
                </Reveal>
              ))}
            </div>
          )}
        </section>

        {/* MEAL & Accountability Callout */}
        <Reveal className="rounded-2xl bg-navy-950 text-mist-50 p-8 md:p-10">
          <div className="grid lg:grid-cols-[1.4fr_1fr] gap-8 items-center">
            <div className="space-y-3">
              <span className="eyebrow text-amber-400">Quality &amp; Learning</span>
              <h2 className="text-2xl font-display font-bold text-mist-50">{mealApproach.heading}</h2>
              <p className="text-sm text-mist-100/85 leading-relaxed">{mealApproach.summary}</p>
              <p className="text-sm text-mist-100/80 leading-relaxed">{mealApproach.accountability}</p>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5 pl-0">
              {mealApproach.pillars.map((pillar) => (
                <li
                  key={pillar}
                  className="rounded-xl border border-mist-50/15 bg-navy-900/70 px-4 py-2.5 text-sm text-mist-100"
                >
                  {pillar}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <Reveal className="flex flex-col sm:flex-row items-center justify-between gap-6 bg-mist-100 rounded-xl p-8">
          <>
            <p className="text-slate-700 max-w-md">
              See our programs in action — browse field photography from recent community initiatives and events.
            </p>
            <ButtonLink to="/gallery" variant="primary" className="bg-forest-600 text-mist-50 hover:bg-forest-700 shrink-0">
              View Photo Gallery
            </ButtonLink>
          </>
        </Reveal>
      </Container>
    </>
  )
}
