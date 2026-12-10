import { useState, type FormEvent } from 'react'
import { Container } from '@/components/ui/Container'
import { PageHero } from '@/components/ui/PageHero'
import { StatsBar } from '@/components/ui/StatsBar'
import { CONTACT_STATS } from '@/lib/pageStats'
import { Button } from '@/components/ui/Button'
import { SocialLinks } from '@/components/ui/SocialLinks'
import { FadeImage } from '@/components/ui/FadeImage'
import { Reveal } from '@/components/ui/Reveal'
import { site } from '@/config/site'
import { apiFetch } from '@/lib/api'

export function Contact() {
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    const formElement = e.currentTarget

    const formData = new FormData(formElement)

    try {
      await apiFetch('/contact', {
        method: 'POST',
        body: JSON.stringify({
          name: String(formData.get('name') ?? '').trim(),
          email: String(formData.get('email') ?? '').trim(),
          subject: String(formData.get('subject') ?? '').trim(),
          message: String(formData.get('message') ?? '').trim(),
        }),
      })

      setSubmitted(true)
      formElement.reset()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <PageHero
        eyebrow="Contact Us"
        title="Get in touch"
        description="Questions about our programs, partnerships, or donations — we'd like to hear from you."
      />
      <StatsBar stats={CONTACT_STATS} />
      <Container className="py-16 grid lg:grid-cols-[1fr_1.2fr] gap-14">
        <Reveal className="flex flex-col gap-8">
          <>
            <div>
              <p className="text-xs font-mono uppercase tracking-wide text-forest-600 mb-1">Country</p>
              <p className="text-slate-900">{site.country}</p>
            </div>
            <div>
              <p className="text-xs font-mono uppercase tracking-wide text-forest-600 mb-1">Physical Address · Head Office</p>
              <p className="text-slate-900">{site.headOffice}</p>
            </div>
            <div>
              <p className="text-xs font-mono uppercase tracking-wide text-forest-600 mb-1">P.O. Box</p>
              <p className="text-slate-900">{site.poBox}</p>
            </div>
            <div>
              <p className="text-xs font-mono uppercase tracking-wide text-forest-600 mb-1">Phone</p>
              <a href={`tel:+${site.whatsapp}`} className="text-slate-900 hover:text-forest-600">
                {site.phone}
              </a>
            </div>
            <div>
              <p className="text-xs font-mono uppercase tracking-wide text-forest-600 mb-1">Email</p>
              <a href={`mailto:${site.email}`} className="text-slate-900 hover:text-forest-600">
                {site.email}
              </a>
            </div>
            <div>
              <p className="text-xs font-mono uppercase tracking-wide text-forest-600 mb-1">Website</p>
              <a href={site.website} target="_blank" rel="noopener noreferrer" className="text-slate-900 hover:text-forest-600">
                www.cfpoethiopia.org
              </a>
            </div>
            <div>
              <p className="text-xs font-mono uppercase tracking-wide text-forest-600 mb-2">Follow Us</p>
              <SocialLinks iconClassName="w-4 h-4" variant="light" />
            </div>
            <FadeImage
              src="/uploads/3.jpg"
              alt="CFPO team working with a pastoralist community in Ethiopia"
              loading="lazy"
              containerClassName="aspect-[4/3] rounded-xl mt-2 overflow-hidden shadow-card"
              className="w-full h-full object-cover"
            />
          </>
        </Reveal>

        <Reveal delay={0.1}>
        <form onSubmit={handleSubmit} className="bg-white border border-slate-900/10 rounded-xl p-8 flex flex-col gap-5 shadow-card">
          {error && (
            <p className="rounded-lg bg-amber-100 px-4 py-3 text-sm text-amber-700" role="alert">
              {error}
            </p>
          )}
          {submitted ? (
            <div className="py-8 text-center flex flex-col gap-2">
              <p className="font-display text-xl">Thanks for reaching out.</p>
              <p className="text-sm text-slate-700">
                Your message was sent successfully. Our team will review it and follow up soon.
              </p>
            </div>
          ) : (
            <>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name" className="text-xs font-mono uppercase tracking-wide text-slate-500">
                    Name
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    className="mt-1.5 w-full border border-slate-900/15 rounded-xl px-4 py-3 text-sm focus:border-forest-600"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="text-xs font-mono uppercase tracking-wide text-slate-500">
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    className="mt-1.5 w-full border border-slate-900/15 rounded-xl px-4 py-3 text-sm focus:border-forest-600"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="subject" className="text-xs font-mono uppercase tracking-wide text-slate-500">
                  Subject
                </label>
                <input
                  id="subject"
                  name="subject"
                  type="text"
                  required
                  className="mt-1.5 w-full border border-slate-900/15 rounded-xl px-4 py-3 text-sm focus:border-forest-600"
                />
              </div>
              <div>
                <label htmlFor="message" className="text-xs font-mono uppercase tracking-wide text-slate-500">
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  required
                  rows={5}
                  className="mt-1.5 w-full border border-slate-900/15 rounded-xl px-4 py-3 text-sm focus:border-forest-600 resize-none"
                />
              </div>
              <Button type="submit" variant="primary" className="mt-2" disabled={submitting}>
                {submitting ? 'Sending...' : 'Send Message'}
              </Button>
            </>
          )}
        </form>
        </Reveal>
      </Container>
    </>
  )
}
