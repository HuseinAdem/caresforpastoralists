import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

const SITE_NAME = 'Care for Pastoralists Organization (CFPO)'
const BASE_URL = 'https://www.cfpoethiopia.org'

type PageSeo = {
  title: string
  description: string
  noindex?: boolean
}

const seo = (title: string, description: string, noindex = false): PageSeo => ({
  title: `${title} | ${SITE_NAME}`,
  description,
  noindex,
})

// Ordered prefix rules — first match wins, so specific prefixes precede '/'.
const PREFIX_RULES: [string, PageSeo][] = [
  ['/about/', seo('About Us', 'Learn about CFPO\'s story, mission, vision, governance, thematic approach, and financial accountability as an Ethiopian NGO for pastoralist communities.')],
  ['/our-work/', seo('Program Details', 'Explore CFPO program details — thematic areas delivering climate-smart agriculture, livelihoods, health, WASH, education, and community resilience in Ethiopia.')],
  ['/blog/', seo('News & Stories', 'Read the latest news, field updates, and stories from Care for Pastoralists Organization\'s work with pastoralist communities in Ethiopia.')],
  ['/events/', seo('Event Details', 'Details on CFPO workshops, trainings, and community events across Ethiopia.')],
  ['/admin', seo('Admin', 'CFPO administrative workspace.', true)],
]

const EXACT_ROUTES: Record<string, PageSeo> = {
  '/': seo('Home', 'Care for Pastoralists Organization (CFPO) — a youth-led Ethiopian NGO empowering pastoralist and agro-pastoralist communities through humanitarian and development programs.'),
  '/our-work': seo('Our Work', 'Explore CFPO\'s thematic areas: food security, livelihoods, health, WASH, education, women\'s empowerment, youth enterprise, humanitarian response, environment, peace building, and civic engagement.'),
  '/gallery': seo('Photo Gallery', 'Field photography from CFPO programs and community events across Ethiopia.'),
  '/get-involved/donate': seo('Donate', 'Support CFPO\'s community-led programs for pastoralist and agro-pastoralist communities in Ethiopia. Every contribution funds real, measurable impact.'),
  '/get-involved/partner': seo('Partner With Us', 'Partner with Care for Pastoralists Organization to deliver sustainable humanitarian and development programs in Ethiopia.'),
  '/blog': seo('News & Blog', 'News, updates, and stories from the field — Care for Pastoralists Organization (CFPO), Ethiopian NGO for pastoralist communities.'),
  '/events': seo('Events & Workshops', 'Upcoming and past CFPO events, trainings, and community workshops across Ethiopia.'),
  '/contact': seo('Contact Us', 'Get in touch with Care for Pastoralists Organization — head office in Bishoftu, Ethiopia. Phone, email, and office details.'),
}

function resolveSeo(pathname: string): PageSeo {
  const exact = EXACT_ROUTES[pathname]
  if (exact) return exact
  const prefix = PREFIX_RULES.find(([p]) => pathname.startsWith(p))
  if (prefix) return prefix[1]
  return seo('Page Not Found', 'The page you are looking for could not be found.', true)
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function upsertCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', 'canonical')
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

/**
 * Sets document.title, meta description, robots, and canonical URL for the
 * current route. Call once inside a component rendered under <Router>.
 */
export function useRouteSEO() {
  const { pathname } = useLocation()

  useEffect(() => {
    const page = resolveSeo(pathname)
    document.title = page.title
    upsertMeta('name', 'description', page.description)
    upsertMeta('name', 'robots', page.noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large, max-snippet:-1')
    upsertCanonical(`${BASE_URL}${pathname === '/' ? '/' : pathname}`)
  }, [pathname])
}
