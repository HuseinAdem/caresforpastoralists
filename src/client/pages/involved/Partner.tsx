import { Container } from '@/components/ui/Container'
import { PageHero } from '@/components/ui/PageHero'
import { StatsBar } from '@/components/ui/StatsBar'
import { PARTNER_STATS } from '@/lib/pageStats'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { ExternalButtonLink } from '@/components/ui/Button'
import { Reveal } from '@/components/ui/Reveal'
import { site } from '@/config/site'
import { donorCommitment, partnershipSustainability } from '@/data/organizationProfile'

const partnerTypes = [
  {
    title: 'Government & Development Partners',
    body: 'Collaborating with federal, regional, and local government institutions as well as institutional donors to align interventions with national development priorities and scale measurable impact.',
  },
  {
    title: 'Civil Society & Community Structures',
    body: 'Working alongside local CSOs, traditional leaders, community volunteers, and grassroots committees so programs are rooted in local leadership and indigenous knowledge.',
  },
  {
    title: 'Private-Sector Actors',
    body: 'Partnering with responsible businesses and market actors to strengthen pastoralist value chains, youth entrepreneurship, and sustainable economic recovery.',
  },
  {
    title: 'Research & Academic Institutions',
    body: 'Generating evidence-based programming insights on climate-smart agriculture, rangeland resilience, community health, and social cohesion.',
  },
]

export function Partner() {
  return (
    <>
      <PageHero
        eyebrow="Get Involved"
        title="Partner With Us"
        description={partnershipSustainability.collaboration}
      />
      <StatsBar stats={PARTNER_STATS} />
      <Container className="py-16 space-y-16">
        <section aria-label="Partnership and sustainability approach" className="grid lg:grid-cols-[1.2fr_1fr] gap-10 items-start">
          <Reveal className="space-y-4">
            <SectionHeading
              eyebrow="Local Ownership"
              title={partnershipSustainability.heading}
            />
            <p className="text-slate-700 leading-relaxed">
              {partnershipSustainability.collaboration}
            </p>
            <p className="text-slate-700 leading-relaxed">
              {partnershipSustainability.sustainability}
            </p>
          </Reveal>

          <Reveal delay={0.1} className="rounded-2xl border border-slate-900/10 bg-mist-100/75 p-6 md:p-7">
            <h3 className="font-display text-lg font-bold text-slate-900">Who We Collaborate With</h3>
            <ul className="mt-4 grid sm:grid-cols-2 lg:grid-cols-1 gap-2.5 pl-0 text-sm text-slate-700">
              {partnershipSustainability.collaborators.map((actor) => (
                <li
                  key={actor}
                  className="flex items-center gap-2.5 rounded-xl border border-slate-900/8 bg-white px-4 py-2.5 font-medium"
                >
                  <span className="h-2 w-2 shrink-0 rounded-full bg-forest-600" aria-hidden="true" />
                  <span>{actor}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </section>

        <section aria-label="Ways to partner">
          <Reveal>
            <SectionHeading eyebrow="Ways to Partner" title="Find the right fit" />
          </Reveal>
          <div className="grid sm:grid-cols-2 gap-6 mt-10">
            {partnerTypes.map((p, i) => (
              <Reveal key={p.title} index={i} className="border border-slate-900/10 rounded-xl p-6 hover-lift bg-white">
                <>
                  <h3 className="font-display text-lg font-bold mb-2 text-slate-900">{p.title}</h3>
                  <p className="text-sm text-slate-700 leading-relaxed">{p.body}</p>
                </>
              </Reveal>
            ))}
          </div>
        </section>

        <Reveal className="rounded-2xl border border-slate-900/10 bg-white p-8 md:p-10 shadow-card space-y-6">
          <SectionHeading
            eyebrow="Accountability & Standards"
            title={donorCommitment.heading}
          />
          <div className="grid md:grid-cols-2 gap-6 text-slate-700 leading-relaxed">
            <p>{donorCommitment.delivery}</p>
            <p>{donorCommitment.principlesIntro}</p>
          </div>
          <ul className="flex flex-wrap gap-2.5 pl-0">
            {donorCommitment.principles.map((principle) => (
              <li
                key={principle}
                className="rounded-full bg-forest-100 px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-forest-700"
              >
                {principle}
              </li>
            ))}
          </ul>
          <p className="text-sm text-slate-700 leading-relaxed border-t border-slate-100 pt-5">
            {donorCommitment.positioning}
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="bg-navy-950 rounded-xl p-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="max-w-lg">
              <h2 className="font-display text-xl text-mist-50 font-bold mb-2">Start a conversation</h2>
              <p className="text-mist-100/80 text-sm leading-relaxed">
                Tell us about your organization and where your priorities align with ours, and our partnerships
                team will follow up within a few business days.
              </p>
            </div>
            <ExternalButtonLink href={`mailto:${site.email}`} variant="primary" className="shrink-0">
              Email Our Partnerships Team
            </ExternalButtonLink>
          </div>
        </Reveal>
      </Container>
    </>
  )
}
