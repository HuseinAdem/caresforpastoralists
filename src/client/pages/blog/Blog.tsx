import { useEffect, useState } from 'react'
import { Container } from '@/components/ui/Container'
import { PageHero } from '@/components/ui/PageHero'
import { StatsBar } from '@/components/ui/StatsBar'
import { BLOG_STATS } from '@/lib/pageStats'
import { PostCard } from '@/components/ui/PostCard'
import { PhotoCard } from '@/components/ui/PhotoCard'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { Reveal } from '@/components/ui/Reveal'
import type { Post } from '@/types'
import { fetchPosts } from '@/lib/postsApi'
import { FIELD_PHOTOS } from '@/lib/fieldPhotos'

// Two field photos shown above the articles — picked to differ from the
// rotating post-card imagery.
const BLOG_FEATURED_PHOTOS = [FIELD_PHOTOS[0], FIELD_PHOTOS[3]]

export function Blog() {
  const [posts, setPosts] = useState<Post[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    async function loadPosts() {
      try {
        const apiPosts = await fetchPosts()
        if (isMounted) setPosts(apiPosts)
      } catch {
        if (isMounted) setPosts([])
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    void loadPosts()

    return () => {
      isMounted = false
    }
  }, [])

  return (
    <>
      <PageHero
        eyebrow="Blog"
        title="News & Updates"
        description="Field reports, program milestones, and stories from the communities we work alongside."
      />
      <StatsBar stats={BLOG_STATS} />

      {/* Featured field photography — gallery-style cards */}
      <Container className="pt-16">
        <Reveal>
          <SectionHeading
            eyebrow="From the Field"
            title="Behind the stories"
            description="A glimpse of the communities and programs behind our reporting."
          />
        </Reveal>
        <div className="grid sm:grid-cols-2 gap-5 mt-10 max-w-4xl">
          {BLOG_FEATURED_PHOTOS.map((photo, i) => (
            <Reveal key={photo.src} index={i}>
              <PhotoCard src={photo.src} caption={photo.caption} index={i + 1} />
            </Reveal>
          ))}
        </div>
      </Container>

      <Container className="py-16">
        {isLoading ? (
          <p className="text-slate-600">Loading news...</p>
        ) : posts.length === 0 ? (
          <p className="text-slate-600">No news articles yet. Check back soon.</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {posts.map((post, i) => (
              <Reveal key={post.slug} index={i}>
                <PostCard post={post} />
              </Reveal>
            ))}
          </div>
        )}
      </Container>
    </>
  )
}
