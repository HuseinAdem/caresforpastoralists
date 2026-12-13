import { useEffect, useMemo, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { Container } from '@/components/ui/Container'
import { ButtonLink } from '@/components/ui/Button'
import { PostCard } from '@/components/ui/PostCard'
import { PageHero } from '@/components/ui/PageHero'
import { StatsBar } from '@/components/ui/StatsBar'
import { FadeImage } from '@/components/ui/FadeImage'
import { Reveal } from '@/components/ui/Reveal'
import type { Post } from '@/types'
import { fetchPostBySlug, fetchPosts } from '@/lib/postsApi'
import { IMPACT_STATS } from '@/lib/pageStats'
import { formatDateSafe } from '@/lib/api'

export function BlogPost() {
  const { slug = '' } = useParams()
  const [post, setPost] = useState<Post | null>(null)
  const [allPosts, setAllPosts] = useState<Post[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    async function loadPost() {
      if (!slug) return
      setIsLoading(true)
      try {
        const [apiPost, apiPosts] = await Promise.all([
          fetchPostBySlug(slug),
          fetchPosts(),
        ])
        if (isMounted) {
          setPost(apiPost)
          setAllPosts(apiPosts)
        }
      } catch {
        if (isMounted) {
          setPost(null)
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    void loadPost()

    return () => {
      isMounted = false
    }
  }, [slug])

  const related = useMemo(
    () => allPosts.filter((p) => p.slug !== slug).slice(0, 3),
    [allPosts, slug],
  )

  if (isLoading) {
    return (
      <Container className="py-20">
        <p className="text-slate-600">Loading post...</p>
      </Container>
    )
  }

  if (!post) return <Navigate to="/blog" replace />

  return (
    <>
      <PageHero
        eyebrow={post.category}
        title={post.title}
        description={`${formatDateSafe(post.date)} · ${post.author}`}
      />
      <StatsBar stats={IMPACT_STATS} />
      <Container className="py-16 max-w-3xl">
        <FadeImage
          key={post.slug}
          src={post.image}
          alt=""
          containerClassName="aspect-[21/9] sm:aspect-[21/8] rounded-2xl overflow-hidden shadow-card mb-10"
          className="w-full h-full object-cover"
        />
        <Reveal key={post.slug}>
          <>
            <div className="flex flex-col gap-5">
              {post.body.map((paragraph: string, i: number) => (
                <p key={i} className="text-slate-700 leading-relaxed text-[17px]">
                  {paragraph}
                </p>
              ))}
            </div>
            <ButtonLink to="/blog" variant="ghost" className="mt-10">
              ← Back to all news
            </ButtonLink>
          </>
        </Reveal>
      </Container>

      {related.length > 0 && (
      <section className="py-20 bg-mist-100">
        <Container>
          <Reveal>
            <h2 className="text-2xl font-display font-bold mb-8">More from the field</h2>
          </Reveal>
          <div className="grid sm:grid-cols-3 gap-8">
            {related.map((p, i) => (
              <Reveal key={p.slug} index={i}>
                <PostCard post={p} />
              </Reveal>
            ))}
          </div>
        </Container>
      </section>
      )}
    </>
  )
}
