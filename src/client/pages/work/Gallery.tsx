import { useEffect, useState } from 'react'
import { Container } from '@/components/ui/Container'
import { PageHero } from '@/components/ui/PageHero'
import { StatsBar } from '@/components/ui/StatsBar'
import { GALLERY_STATS } from '@/lib/pageStats'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { FadeImage } from '@/components/ui/FadeImage'
import { CardShine } from '@/components/ui/CardShine'
import { Reveal } from '@/components/ui/Reveal'
import type { GalleryItem } from '@/types'
import { fetchGalleryItems } from '@/lib/galleryApi'
import { FIELD_PHOTOS } from '@/lib/fieldPhotos'
import { PhotoCard } from '@/components/ui/PhotoCard'

export function Gallery() {
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    async function loadGallery() {
      setIsLoading(true)
      try {
        const rows = await fetchGalleryItems()
        if (isMounted) setGalleryItems(rows)
      } catch {
        if (isMounted) setGalleryItems([])
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    void loadGallery()

    return () => {
      isMounted = false
    }
  }, [])

  return (
    <>
      <PageHero
        eyebrow="Our Work"
        title="Photo Gallery"
        description="Field photography from recent programs and community events across Ethiopia."
      />
      <StatsBar stats={GALLERY_STATS} />

      {/* Featured field photography — CFPO's own images */}
      <Container className="pt-16">
        <Reveal>
          <SectionHeading
            eyebrow="Featured"
            title="Field Highlights"
            description="Moments from the communities where our programs take root."
          />
        </Reveal>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-10">
          {FIELD_PHOTOS.map((photo, i) => (
            <Reveal key={photo.src} index={i}>
              <PhotoCard src={photo.src} caption={photo.caption} index={i + 1} />
            </Reveal>
          ))}
        </div>
      </Container>

      {/* Community albums — DB-backed gallery items */}
      {!isLoading && galleryItems.length > 0 && (
        <Container className="py-16">
          <Reveal className="mb-10">
            <SectionHeading
              eyebrow="Albums"
              title="More from the Field"
              description="Additional photography from programs, workshops, and community events."
            />
          </Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {galleryItems.map((img, i) => (
              <Reveal key={img.slug} index={i}>
                <figure className="group relative aspect-square overflow-hidden rounded-xl shadow-card transition-shadow duration-500 hover:shadow-xl">
                  <FadeImage
                    src={img.image}
                    alt={img.caption}
                    loading="lazy"
                    containerClassName="w-full h-full"
                    className="w-full h-full object-cover transition-transform duration-[1200ms] ease-smooth group-hover:scale-110"
                  />
                  <CardShine />
                  <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-900/80 to-transparent text-mist-50 text-sm p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    {img.caption}
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </Container>
      )}
    </>
  )
}
