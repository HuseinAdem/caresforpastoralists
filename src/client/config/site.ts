// Single source of truth for branding & contact info.
// Rename your organization by editing the values below —
// nothing else in the codebase needs to change.

export const site = {
  name: 'Care for Pastoralists Organization',
  shortName: 'CFPO',
  tagline: 'Youth-led Ethiopian CSO delivering locally led humanitarian and development solutions for pastoralist and agro-pastoralist communities',
  registration: 'Youth-led Ethiopian CSO · Registered Feb 26, 2024 (Proclamation No. 1113/2019 · Cert. No. 7238)',
  country: 'Ethiopia',
  headOffice: 'Bishoftu City',
  tin: '0089865081',
  poBox: '3246',
  phone1: '0939367515',
  phone2: '0966884291',
  whatsapp: '251939367515',
  email: 'caresforpastoralists@gmail.com',
  website: 'https://www.cfpoethiopia.org',
  address: 'Bishoftu City, Ethiopia',
  social: {
    whatsapp: 'tel:+251939367515',
    facebook: 'https://facebook.com',
    twitter: 'https://x.com',
    instagram: 'https://instagram.com',
    linkedin: 'https://linkedin.com',
    youtube: 'https://youtube.com/@wenaxina',
  },
}

export type NavItem = {
  label: string
  href?: string
  children?: { label: string; href: string }[]
}

export const primaryNav: NavItem[] = [
  { label: 'Home', href: '/' },
  {
    label: 'About Us',
    children: [
      { label: 'Our Story', href: '/about/our-story' },
      { label: 'Vision & Mission', href: '/about/mission-vision' },
      { label: 'Core Values & Objective', href: '/about/core-values-objective' },
      { label: 'Governance & Leadership', href: '/about/governance-leadership' },
      { label: 'Thematic Areas & MEAL', href: '/about/approach-strategy' },
      { label: 'Financials & Accountability', href: '/about/financials-transparency' },
    ],
  },
  {
    label: 'Our Work',
    href: '/our-work',
    children: [
      { label: 'All Programs', href: '/our-work' },
      { label: 'Photo Gallery', href: '/gallery' },
    ],
  },
  {
    label: 'Get Involved',
    children: [
      { label: 'Donate', href: '/get-involved/donate' },
      { label: 'Partner With Us', href: '/get-involved/partner' },
    ],
  },
  { label: 'Blog', href: '/blog' },
  { label: 'Events', href: '/events' },
  { label: 'Contact Us', href: '/contact' },
]

export const footerQuickLinks = [
  { label: 'Donate Now', href: '/get-involved/donate' },
  { label: 'Partner With Us', href: '/get-involved/partner' },
  { label: 'Our Work', href: '/our-work' },
  { label: 'Blog', href: '/blog' },
  { label: 'Contact', href: '/contact' },
]
