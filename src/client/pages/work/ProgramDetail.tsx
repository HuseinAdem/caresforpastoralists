import { useEffect, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { Container } from '@/components/ui/Container'
import { PageHero } from '@/components/ui/PageHero'
import { StatsBar } from '@/components/ui/StatsBar'
import { ButtonLink } from '@/components/ui/Button'
import { RiftDivider } from '@/components/ui/RiftDivider'
import { Reveal } from '@/components/ui/Reveal'
import { PhotoCard } from '@/components/ui/PhotoCard'
import { ProgramCard } from '@/components/ui/ProgramCard'
import { fetchProgramBySlug, fetchPrograms } from '@/lib/programsApi'
import { IMPACT_STATS } from '@/lib/pageStats'
import type { Program } from '@/types'

// Field photo set shown on every program detail page — CFPO's own imagery (1–6).
const PROGRAM_PHOTOS: ReadonlyArray<{ src: string; caption: string }> = [
  { src: '/uploads/1.jpg', caption: 'Community-led programs across pastoralist Ethiopia' },
  { src: '/uploads/2.jpg', caption: 'Women & youth empowerment initiatives' },
  { src: '/uploads/3.jpg', caption: 'Female student support & encouragement' },
  { src: '/uploads/4.jpg', caption: 'Health, WASH & life-skills education' },
  { src: '/uploads/5.jpg', caption: 'Peacebuilding & civic engagement' },
  { src: '/uploads/6.jpg', caption: 'Disability support & inclusion' },
]

export function ProgramDetail() {
  const { slug = '' } = useParams()
  const [program, setProgram] = useState<Program | null>(null)
  const [programs, setPrograms] = useState<Program[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    async function loadProgram() {
      if (!slug) return
      setIsLoading(true)
      try {
        const [apiProgram, apiPrograms] = await Promise.all([
          fetchProgramBySlug(slug),
          fetchPrograms(),
        ])
        if (isMounted) {
          setProgram(apiProgram)
          setPrograms(apiPrograms)
        }
      } catch {
        if (isMounted) setProgram(null)
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    void loadProgram()

    return () => {
      isMounted = false
    }
  }, [slug])

  if (isLoading) {
    return (
      <Container className="py-20">
        <p className="text-slate-600">Loading program...</p>
      </Container>
    )
  }

  if (!program) return <Navigate to="/our-work" replace />

  const related = programs.filter((p) => p.slug !== program.slug).slice(0, 3)

  return (
    <>
      <PageHero eyebrow="Our Work" title={program.title} description={program.summary} />
      <StatsBar stats={program.stats.length > 0 ? program.stats : IMPACT_STATS} />

      <Container className="py-16 grid lg:grid-cols-[1.6fr_1fr] gap-14">
        <Reveal>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-10">
            {PROGRAM_PHOTOS.map((photo, i) => (
              <Reveal key={photo.src} index={i}>
                <PhotoCard src={photo.src} caption={photo.caption} index={i + 1} />
              </Reveal>
            ))}
          </div>
          <div className="flex flex-col gap-5 max-w-2xl">
            {program.description.map((p: string, i: number) => (
              <p key={i} className="text-slate-700 leading-relaxed">
                {p}
              </p>
            ))}
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <aside className="flex flex-col gap-8">
            {program.stats.length > 0 && (
              <div className="bg-navy-950 rounded-xl p-7 text-mist-50">
                <span className="eyebrow text-amber-500">Program impact</span>
                <RiftDivider className="w-12 h-4 my-4" color="#F4A300" />
                <div className="flex flex-col gap-5">
                  {program.stats.map((stat: { label: string; value: string }) => (
                    <div key={stat.label}>
                      <p className="font-mono text-2xl text-amber-400">{stat.value}</p>
                      <p className="text-sm text-mist-100/75">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="bg-forest-100 rounded-xl p-7">
              <h3 className="font-display text-lg font-semibold text-forest-700 mb-2">Support this program</h3>
              <p className="text-sm text-slate-700 mb-5 leading-relaxed">
                Gifts to this program go directly toward field costs and community training.
              </p>
              <ButtonLink to="/get-involved/donate" variant="primary" className="w-full">
                Donate Now
              </ButtonLink>
            </div>
          </aside>
        </Reveal>
      </Container>

      {related.length > 0 && (
        <section className="py-20 bg-mist-100">
          <Container>
            <h2 className="text-2xl font-display font-bold mb-8">Other programs</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((p, i) => (
                <Reveal key={p.slug} index={i}>
                  <ProgramCard program={p} />
                </Reveal>
              ))}
            </div>
          </Container>
        </section>
      )}
    </>
  )
}
