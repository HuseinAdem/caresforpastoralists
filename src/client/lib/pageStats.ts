import type { Stat } from '@/types'

/**
 * Page-appropriate stat strips shown under each page hero. Every value is
 * traceable to CFPO's registered details or the reported program results —
 * no invented figures.
 */

/** Headline impact figures — used on Home (DB-fed) fallback and detail pages. */
export const IMPACT_STATS: Stat[] = [
  { value: '6,355', label: 'People reached across programs' },
  { value: '60%+', label: 'Direct beneficiaries who are women & girls' },
  { value: '275', label: 'Women & youth entrepreneurship graduates' },
  { value: '250', label: 'Out-of-school children returned to education' },
]

export const ABOUT_STATS: Stat[] = [
  { value: '2024', label: 'Year licensed in Ethiopia' },
  { value: '12', label: 'Thematic program areas' },
  { value: '6,355', label: 'People reached across programs' },
  { value: '60%+', label: 'Beneficiaries who are women & girls' },
]

export const OUR_WORK_STATS: Stat[] = [
  { value: '12', label: 'Thematic program areas' },
  { value: '50', label: 'Community groups strengthened' },
  { value: '1,500', label: 'Households in climate-smart agriculture' },
  { value: '1,200', label: 'Youth in SRHR & life-skills education' },
]

export const GALLERY_STATS: Stat[] = [
  { value: '1,500', label: 'Households in resilience programs' },
  { value: '1,200', label: 'Adolescents reached with SRHR education' },
  { value: '1,450', label: 'People reached through advocacy' },
  { value: '180', label: 'New income-generating activities' },
]

export const BLOG_STATS: Stat[] = [
  { value: 'Youth-led', label: 'Organizational model' },
  { value: 'Community-driven', label: 'Programming approach' },
  { value: 'Evidence-based', label: 'Monitoring & reporting' },
  { value: '2024', label: 'Licensed in Ethiopia' },
]

export const DONATE_STATS: Stat[] = [
  { value: 'No. 7238', label: 'Registration certificate' },
  { value: '2024', label: 'Licensed in Ethiopia' },
  { value: '12', label: 'Thematic program areas' },
  { value: '6,355', label: 'People reached through programs' },
]

export const PARTNER_STATS: Stat[] = [
  { value: '12', label: 'Thematic areas to collaborate in' },
  { value: '6,355', label: 'Beneficiaries reached to date' },
  { value: '50', label: 'Community groups strengthened' },
  { value: 'Field-based', label: 'Implementation presence' },
]

export const CONTACT_STATS: Stat[] = [
  { value: 'Bishoftu', label: 'Headquarters, Ethiopia' },
  { value: '2024', label: 'Year licensed' },
  { value: '12', label: 'Program thematic areas' },
  { value: '6,355', label: 'People reached' },
]
