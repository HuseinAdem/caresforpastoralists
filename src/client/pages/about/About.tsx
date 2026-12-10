import { Link, Navigate, useParams } from 'react-router-dom'
import { Container } from '@/components/ui/Container'
import { PageHero } from '@/components/ui/PageHero'
import { StatsBar } from '@/components/ui/StatsBar'
import { Reveal } from '@/components/ui/Reveal'
import { OrganizationChart } from '@/components/about/OrganizationChart'
import { aboutSections, getAboutSection } from '@/data/about'
import {
  donorCommitment,
  institutionalOperationalCapacity,
  mealApproach,
  organizationalCapacityStatement,
  technicalProgrammaticCapacity,
} from '@/data/organizationProfile'
import { ABOUT_STATS } from '@/lib/pageStats'

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      className="mt-1 h-4 w-4 shrink-0 text-forest-600"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4.5 10.5 8 14l7.5-8" />
    </svg>
  )
}

export function About() {
  const { slug = '' } = useParams()
  const section = getAboutSection(slug)

  if (!section) return <Navigate to="/about/our-story" replace />

  const objectiveIndex = section.content.findIndex((item) => item.trim().startsWith('Objective:'))
  const isStorySection = section.slug === 'our-story'
  const isCoreValuesSection = section.slug === 'core-values-objective'
  const isThematicAreas = section.slug === 'approach-strategy'
  const isGovernanceSection = section.slug === 'governance-leadership'
  const isFinancialsSection = section.slug === 'financials-transparency'

  const contentBeforeObjective =
    isCoreValuesSection && objectiveIndex > -1 ? section.content.slice(0, objectiveIndex) : section.content

  const objectiveText = isCoreValuesSection && objectiveIndex > -1 ? section.content[objectiveIndex] : ''

  const renderWithBoldLabel = (text: string) => {
    const colonIndex = text.indexOf(':')

    if (colonIndex <= 0) {
      return text
    }

    const label = text.slice(0, colonIndex + 1)
    const remainder = text.slice(colonIndex + 1).trimStart()

    return (
      <>
        <strong className="font-semibold text-slate-900">{label}</strong>{' '}
        {remainder}
      </>
    )
  }

  return (
    <>
      <PageHero eyebrow="About Us" title={section.title} />
      <StatsBar stats={ABOUT_STATS} />
      <Container className="py-16 grid md:grid-cols-[220px_1fr] gap-12">
        <nav aria-label="About Us sections" className="flex md:flex-col gap-1 overflow-x-auto md:overflow-visible pb-2 md:pb-0 -mx-1 md:mx-0">
          {aboutSections.map((s) => (
            <Link
              key={s.slug}
              to={`/about/${s.slug}`}
              aria-current={s.slug === section.slug ? 'page' : undefined}
              className={`whitespace-nowrap px-3 py-2 text-sm rounded-xl transition-colors duration-200 ${
                s.slug === section.slug
                  ? 'bg-forest-100 text-forest-700 font-medium'
                  : 'text-slate-700 hover:bg-mist-100'
              }`}
            >
              {s.navLabel}
            </Link>
          ))}
        </nav>

        <Reveal key={section.slug} className={`${isGovernanceSection ? 'max-w-none' : 'max-w-3xl'} flex flex-col gap-5`}>
          <>
            <span className="eyebrow">{section.eyebrow}</span>

            <div className="rounded-2xl border border-slate-900/10 bg-white p-5 md:p-7 shadow-sm">
              {isStorySection && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 pb-4">
                    <span className="rounded-full bg-forest-100 px-3 py-1 font-mono text-[11px] font-semibold text-forest-700">
                      Youth-Led Ethiopian CSO
                    </span>
                    <span className="rounded-full bg-amber-100 px-3 py-1 font-mono text-[11px] font-semibold text-amber-800">
                      Cert. No. 7238 · Feb 26, 2024
                    </span>
                    <span className="rounded-full bg-mist-100 px-3 py-1 font-mono text-[11px] font-semibold text-slate-700">
                      Proclamation No. 1113/2019
                    </span>
                  </div>

                  <div className="space-y-4 text-slate-700 leading-relaxed">
                    <p>{organizationalCapacityStatement.registrationSummary}</p>
                    <p>{organizationalCapacityStatement.solutionsSummary}</p>
                    <p>{organizationalCapacityStatement.comparativeAdvantage}</p>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4 pt-2">
                    <div className="rounded-xl border border-forest-600/15 bg-forest-100/40 p-4">
                      <h2 className="text-sm font-display font-bold text-forest-700">Comparative Advantage</h2>
                      <p className="mt-1.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                        Deep-rooted presence within pastoralist communities and proven reach into remote, underserved areas.
                      </p>
                    </div>
                    <div className="rounded-xl border border-amber-500/25 bg-amber-100/35 p-4">
                      <h2 className="text-sm font-display font-bold text-slate-900">Participatory &amp; Rights-Based</h2>
                      <p className="mt-1.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                        Communities lead planning, implementation, monitoring, and decision-making for lasting ownership.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {!isStorySection && !isThematicAreas && !isCoreValuesSection &&
                section.content.map((paragraph, i) => (
                  <p key={i} className={i === 0 ? 'text-slate-700 leading-relaxed' : 'mt-3.5 text-slate-700 leading-relaxed'}>
                    {renderWithBoldLabel(paragraph)}
                  </p>
                ))}

              {isCoreValuesSection && (
                <>
                  <div className="rounded-xl border border-slate-900/10 bg-mist-100/55 p-5">
                    <h2 className="text-base font-display font-semibold text-slate-900">Core Values</h2>
                    <ul className="mt-3 space-y-2 pl-0 text-slate-700 leading-relaxed">
                      {contentBeforeObjective.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <CheckIcon />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {objectiveText && (
                    <div className="mt-4 rounded-xl border border-amber-500/25 bg-amber-100/35 p-5">
                      <h2 className="text-base font-display font-semibold text-slate-900">Organizational Objective</h2>
                      <p className="mt-2 text-slate-700 leading-relaxed">{renderWithBoldLabel(objectiveText)}</p>
                    </div>
                  )}
                </>
              )}

              {isThematicAreas && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-lg font-display font-semibold text-slate-900">
                      {technicalProgrammaticCapacity.heading}
                    </h2>
                    <p className="mt-2 text-slate-700 leading-relaxed">
                      {technicalProgrammaticCapacity.intro}
                    </p>
                    <ul className="mt-4 grid sm:grid-cols-2 gap-2.5 pl-0 text-slate-700 leading-relaxed">
                      {technicalProgrammaticCapacity.sectors.map((sector) => (
                        <li
                          key={sector.title}
                          className="flex items-start gap-2.5 rounded-xl border border-slate-900/8 bg-mist-50 px-3.5 py-2.5 text-sm"
                        >
                          <CheckIcon />
                          <span>{sector.title}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-forest-600/15 bg-forest-100/45 p-5">
                    <h3 className="text-sm font-mono uppercase tracking-wider text-forest-700 font-semibold">
                      Inclusive &amp; Evidence-Based Methodology
                    </h3>
                    <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                      {technicalProgrammaticCapacity.methodology}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-900/10 bg-mist-100/60 p-5">
                    <h2 className="text-lg font-display font-semibold text-slate-900">
                      {mealApproach.heading}
                    </h2>
                    <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                      {mealApproach.summary}
                    </p>
                    <p className="mt-2.5 text-sm text-slate-700 leading-relaxed">
                      {mealApproach.accountability}
                    </p>
                    <ul className="mt-4 flex flex-wrap gap-2 pl-0">
                      {mealApproach.pillars.map((pillar) => (
                        <li
                          key={pillar}
                          className="rounded-full border border-slate-900/10 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700"
                        >
                          {pillar}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {isFinancialsSection && (
                <div className="mt-6 space-y-5 border-t border-slate-200 pt-5">
                  <div>
                    <h2 className="text-base font-display font-semibold text-slate-900">
                      Core Accountability Principles
                    </h2>
                    <ul className="mt-3 flex flex-wrap gap-2 pl-0">
                      {donorCommitment.principles.map((principle) => (
                        <li
                          key={principle}
                          className="rounded-full bg-forest-100 px-3.5 py-1.5 text-xs font-semibold text-forest-700"
                        >
                          {principle}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl border border-slate-900/10 bg-mist-50 p-4">
                    <h3 className="text-sm font-display font-semibold text-slate-900">
                      {mealApproach.heading}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
                      {mealApproach.accountability}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {isGovernanceSection && (
              <div className="flex flex-col gap-8 mt-4">
                <div className="rounded-2xl border border-slate-900/10 bg-white p-6 md:p-7 shadow-sm">
                  <h2 className="text-lg font-display font-semibold text-slate-900">
                    {institutionalOperationalCapacity.strengthsHeading}
                  </h2>
                  <ul className="mt-4 grid sm:grid-cols-2 gap-3 pl-0 text-sm text-slate-700 leading-relaxed">
                    {institutionalOperationalCapacity.strengths.map((strength) => (
                      <li
                        key={strength}
                        className="flex items-start gap-2.5 rounded-xl border border-slate-900/8 bg-mist-50 p-3.5"
                      >
                        <CheckIcon />
                        <span>{strength}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <OrganizationChart />
              </div>
            )}
          </>
        </Reveal>
      </Container>
    </>
  )
}
