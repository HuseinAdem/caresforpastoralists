import {
  donorCommitment,
  institutionalOperationalCapacity,
  mealApproach,
  organizationalCapacityStatement,
  organizationalObjective,
  partnershipSustainability,
  technicalProgrammaticCapacity,
} from './organizationProfile'

export type AboutSection = {
  slug: string
  navLabel: string
  title: string
  eyebrow: string
  content: string[]
}

export const aboutSections: AboutSection[] = [
  {
    slug: 'our-story',
    navLabel: 'Our Story',
    eyebrow: 'Organizational Capacity Statement',
    title: 'Our Story & Capacity',
    content: [
      organizationalCapacityStatement.registrationSummary,
      organizationalCapacityStatement.solutionsSummary,
      organizationalCapacityStatement.comparativeAdvantage,
    ],
  },
  {
    slug: 'mission-vision',
    navLabel: 'Vision & Mission',
    eyebrow: 'What guides us',
    title: 'Vision & Mission',
    content: [
      'Vision: To see thriving, self-reliant, and resilient pastoralist and agro-pastoralist households and communities across Ethiopia with equitable access to opportunities, services, and sustainable livelihoods by 2030.',
      'Mission: To deliver locally led, community-driven humanitarian and development solutions that address poverty, drought, climate shocks, conflict, gender inequality, and limited access to essential services—through participatory and rights-based programming in partnership with communities, government institutions, donors, and civil society.',
      partnershipSustainability.collaboration,
    ],
  },
  {
    slug: 'core-values-objective',
    navLabel: 'Core Values & Objective',
    eyebrow: 'What we stand for',
    title: 'Core Values & Objective',
    content: [
      'Transparency, integrity, inclusiveness, neutrality, and accountability to communities, donors, and all stakeholders.',
      'Participatory and rights-based programming that places communities at the center of planning, implementation, monitoring, and decision-making.',
      'Respect for the dignity, protection, safeguarding, and rights of all individuals and communities.',
      'True mutual partnership that remains neutral, impartial, and nonpartisan.',
      'Solidarity with vulnerable and marginalized populations in remote and underserved pastoralist areas, including women, youth, persons with disabilities, and internally displaced persons (IDPs).',
      'Full compliance with Ethiopian legal frameworks (Proclamation No. 1113/2019), donor requirements, and organizational governance standards.',
      'Investing in local capacity, community leadership, and indigenous knowledge and resources to sustain impact beyond project completion.',
      'Professionalism, cost-effectiveness, and timely, results-oriented program delivery.',
      `Objective: ${organizationalObjective.statement}`,
    ],
  },
  {
    slug: 'governance-leadership',
    navLabel: 'Governance & Leadership',
    eyebrow: 'Institutional & Operational Capacity',
    title: 'Governance & Leadership',
    content: [
      institutionalOperationalCapacity.intro,
      'This governance and operational structure—backed by independent Auditors, dedicated program and project leadership, and transparent administrative and finance systems—equips CFPO to deliver projects effectively in hard-to-reach pastoralist settings.',
    ],
  },
  {
    slug: 'approach-strategy',
    navLabel: 'Thematic Areas & MEAL',
    eyebrow: 'Technical & Programmatic Capacity',
    title: 'Thematic Areas & MEAL',
    content: [
      technicalProgrammaticCapacity.intro,
      ...technicalProgrammaticCapacity.sectors.map((sector) => sector.title),
    ],
  },
  {
    slug: 'financials-transparency',
    navLabel: 'Financials & Accountability',
    eyebrow: 'Commitment to Donors & Partners',
    title: 'Financials & Accountability',
    content: [
      donorCommitment.delivery,
      donorCommitment.principlesIntro,
      'We publish an annual report and submit all institutional funding to independent Auditors reporting directly to the Board of Directors, while sharing plain-language program budget summaries with community committees. In our most recent reporting year, approximately 82% of expenditure went directly to program delivery, with the remainder covering administration and fundraising.',
      mealApproach.summary,
    ],
  },
]

export const getAboutSection = (slug: string) => aboutSections.find((s) => s.slug === slug)
