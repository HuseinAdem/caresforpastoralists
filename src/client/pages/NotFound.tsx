import { PageHero } from '@/components/ui/PageHero'
import { ButtonLink } from '@/components/ui/Button'

export function NotFound() {
  return (
    <PageHero eyebrow="404" title="This page has moved or doesn't exist">
      <p className="text-mist-100/80 max-w-md leading-relaxed">
        The page you're looking for isn't here. It may have been moved, or the link may be out of date.
      </p>
      <ButtonLink to="/" variant="primary" className="bg-forest-600 text-mist-50 hover:bg-forest-700">
        Back to Home
      </ButtonLink>
    </PageHero>
  )
}
