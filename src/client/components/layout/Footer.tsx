import { Link } from 'react-router-dom'
import { site, footerQuickLinks } from '@/config/site'
import { RiftDivider } from '@/components/ui/RiftDivider'
import { Newsletter } from '@/components/ui/Newsletter'
import { Container } from '@/components/ui/Container'
import { SocialLinks } from '@/components/ui/SocialLinks'

export function Footer() {
  return (
    <footer className="bg-navy-950 text-mist-50 pt-16 pb-8">
      <Container>
        <div className="grid grid-cols-1 md:grid-cols-[1.4fr_1fr_1fr_1.3fr] gap-12">
          <div className="flex flex-col gap-4">
            <span className="font-display text-xl">{site.name}</span>
            <p className="text-sm text-mist-100/75 leading-relaxed max-w-xs">
              {site.registration}. Delivering locally led, community-driven humanitarian and development solutions for pastoralist and agro-pastoralist communities.
            </p>
            <SocialLinks className="mt-1" />
          </div>

          <div className="flex flex-col gap-3">
            <span className="eyebrow text-amber-500">Quick Links</span>
            {footerQuickLinks.map((link) => (
              <Link key={link.href} to={link.href} className="text-sm text-mist-100/80 hover:text-amber-400">
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex flex-col gap-3">
            <span className="eyebrow text-amber-500">Physical Address</span>
            <p className="text-sm text-mist-100/80">Head Office: {site.headOffice}</p>
            <p className="text-sm text-mist-100/80">P.O. Box: {site.poBox}</p>
            <p className="text-sm text-mist-100/80">Phone 1: 0966884291 {site.phone}</p>
            <a href={`tel:+${site.whatsapp}`} className="text-sm text-mist-100/80 hover:text-amber-400">
              Phone 2: {site.phone}
            </a>
            <a href={`mailto:${site.email}`} className="text-sm text-mist-100/80 hover:text-amber-400">
              Email: {site.email}
            </a>
            <a href={site.website} target="_blank" rel="noopener noreferrer" className="text-sm text-mist-100/80 hover:text-amber-400">
              www.cfpoethiopia.org
            </a>
          </div>

          <div className="flex flex-col gap-3">
            <span className="eyebrow text-amber-500">Join the Newsletter</span>
            <p className="text-sm text-mist-100/75">Occasional field updates. No spam.</p>
            <Newsletter />
          </div>
        </div>

        <RiftDivider className="w-full h-4 my-10" color="#2C5079" />

        <div className="flex flex-col sm:flex-row justify-between gap-3 text-xs text-mist-100/50">
          <span>&copy; {new Date().getFullYear()} {site.name}. All rights reserved.</span>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/contact" className="hover:text-amber-400">Contact</Link>
            <Link to="/contact" className="hover:text-amber-400">Privacy</Link>
            <span className="text-mist-100/30" aria-hidden="true">|</span>
            <span>Developed by: <b><a href="https://www.naxina.com" target="_blank" rel="noopener noreferrer" className="hover:text-amber-400">Naxina</a></b></span>
          </div>
        </div>
      </Container>
    </footer>
  )
}
