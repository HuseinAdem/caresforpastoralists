import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Container } from '@/components/ui/Container'
import { PageHero } from '@/components/ui/PageHero'
import { Button } from '@/components/ui/Button'
import { clearAdminToken } from '@/lib/adminAuth'
import { formatDateSafe, resolveImageUrl } from '@/lib/api'
import { useDialogLightDismiss } from '@/lib/useDialogLightDismiss'
import {
  createAdminEvent,
  createAdminGallery,
  createAdminPost,
  deleteAdminEvent,
  deleteAdminGallery,
  deleteAdminMessage,
  deleteAdminPost,
  deleteAdminSubscriber,
  fetchAdminEvents,
  fetchAdminGallery,
  fetchAdminMessages,
  fetchAdminPosts,
  fetchAdminStats,
  fetchAdminSubscribers,
  fetchAdminSummary,
  updateAdminEvent,
  updateAdminGallery,
  updateAdminPost,
  updateAdminStats,
  uploadImage,
} from '@/lib/adminApi'
import type {
  AdminSummary,
  ContactMessage,
  EventItem,
  GalleryItem,
  NewsletterSubscriber,
  Post,
  Stat,
} from '@/types'

type Tab = 'publish' | 'posts' | 'events' | 'gallery' | 'messages' | 'subscribers' | 'stats'

type EditState =
  | { type: 'post'; item: Post }
  | { type: 'event'; item: EventItem }
  | { type: 'gallery'; item: GalleryItem }

type DeleteTarget =
  | { type: 'post'; id: string; label: string }
  | { type: 'event'; id: string; label: string }
  | { type: 'gallery'; id: string; label: string }
  | { type: 'message'; id: string; label: string }
  | { type: 'subscriber'; id: string; label: string }

const FALLBACK_THUMB = 'https://picsum.photos/seed/default-image/240/160'

function AdminThumbnail({ src, alt }: { src: string; alt: string }) {
  const [imgSrc, setImgSrc] = useState(src)
  useEffect(() => {
    setImgSrc(src)
  }, [src])

  return (
    <img
      src={imgSrc}
      alt={alt}
      onError={() => {
        if (imgSrc !== FALLBACK_THUMB) setImgSrc(FALLBACK_THUMB)
      }}
      className="h-full w-full object-cover"
    />
  )
}

export function AdminDashboard() {
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busyForm, setBusyForm] = useState<'none' | 'post' | 'event' | 'gallery' | 'stats'>('none')
  const [activeTab, setActiveTab] = useState<Tab>('publish')

  const [summary, setSummary] = useState<AdminSummary | null>(null)
  const [posts, setPosts] = useState<Post[]>([])
  const [events, setEvents] = useState<EventItem[]>([])
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([])
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([])
  const [statsDraft, setStatsDraft] = useState<Stat[]>([])
  const [loadingManage, setLoadingManage] = useState(false)

  const [editState, setEditState] = useState<EditState | null>(null)
  const [editBusy, setEditBusy] = useState(false)
  const [editError, setEditError] = useState('')
  const [editNotice, setEditNotice] = useState('')

  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)

  const editDialogRef = useRef<HTMLDialogElement>(null)
  const deleteDialogRef = useRef<HTMLDialogElement>(null)
  const noticeTimerRef = useRef<number | null>(null)

  const handleAuthError = useCallback((err: unknown): boolean => {
    const e = err as Error & { status?: number }
    const msg = (e?.message ?? '').toLowerCase()
    if (e?.status === 401 || msg.includes('invalid or expired token') || msg.includes('unauthorized') || msg.includes('missing or invalid authorization')) {
      clearAdminToken()
      navigate('/admin/login', { replace: true })
      return true
    }
    return false
  }, [navigate])

  const showNotice = useCallback((message: string) => {
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current)
    }
    setNotice(message)
    noticeTimerRef.current = window.setTimeout(() => {
      setNotice('')
      noticeTimerRef.current = null
    }, 4500)
  }, [])

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current)
      }
    }
  }, [])

  const loadSummary = useCallback(async () => {
    try {
      const data = await fetchAdminSummary()
      setSummary(data)
    } catch (err) {
      if (!handleAuthError(err)) {
        setError((err as Error).message)
      }
    }
  }, [handleAuthError])

  useEffect(() => {
    void loadSummary()
  }, [loadSummary])

  const loadManageData = useCallback(async (tab: Tab) => {
    if (tab === 'publish') return
    setLoadingManage(true)
    setError('')
    try {
      if (tab === 'posts') setPosts(await fetchAdminPosts())
      if (tab === 'events') setEvents(await fetchAdminEvents())
      if (tab === 'gallery') setGalleryItems(await fetchAdminGallery())
      if (tab === 'messages') setMessages(await fetchAdminMessages())
      if (tab === 'subscribers') setSubscribers(await fetchAdminSubscribers())
      if (tab === 'stats') setStatsDraft(await fetchAdminStats())
    } catch (err) {
      if (!handleAuthError(err)) {
        setError((err as Error).message)
      }
    } finally {
      setLoadingManage(false)
    }
  }, [handleAuthError])

  useEffect(() => {
    void loadManageData(activeTab)
  }, [activeTab, loadManageData])

  useEffect(() => {
    const dialog = editDialogRef.current
    if (!dialog) return
    if (editState && !dialog.open) {
      dialog.showModal()
    } else if (!editState && dialog.open) {
      dialog.close()
    }
  }, [editState])

  useEffect(() => {
    const dialog = deleteDialogRef.current
    if (!dialog) return
    if (deleteTarget && !dialog.open) {
      dialog.showModal()
    } else if (!deleteTarget && dialog.open) {
      dialog.close()
    }
  }, [deleteTarget])

  useDialogLightDismiss(editDialogRef, useCallback(() => setEditState(null), []))
  useDialogLightDismiss(deleteDialogRef, useCallback(() => setDeleteTarget(null), []))

  async function resolveSubmittedImage(form: FormData): Promise<string> {
    const imageFile = form.get('imageFile') as File | null
    if (imageFile && imageFile.size > 0) {
      return uploadImage(imageFile)
    }
    return String(form.get('imageUrl') ?? '').trim()
  }

  async function handlePublishPost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusyForm('post')
    setError('')
    setNotice('')
    const formElement = event.currentTarget
    const form = new FormData(formElement)

    try {
      const imageUrl = await resolveSubmittedImage(form)
      const res = await createAdminPost({
        title: String(form.get('title') ?? '').trim(),
        body: String(form.get('body') ?? '').trim(),
        category: String(form.get('category') ?? '').trim(),
        author: String(form.get('author') ?? '').trim(),
        imageUrl: imageUrl || null,
      })
      setPosts((prev) => [res.post, ...prev])
      showNotice('Post saved to MySQL and published to the public blog.')
      formElement.reset()
      void loadSummary()
    } catch (err) {
      if (!handleAuthError(err)) setError((err as Error).message)
    } finally {
      setBusyForm('none')
    }
  }

  async function handlePublishEvent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusyForm('event')
    setError('')
    setNotice('')
    const formElement = event.currentTarget
    const form = new FormData(formElement)

    try {
      const imageUrl = await resolveSubmittedImage(form)
      const res = await createAdminEvent({
        title: String(form.get('title') ?? '').trim(),
        eventDate: String(form.get('eventDate') ?? '').trim(),
        eventTime: String(form.get('eventTime') ?? '').trim(),
        location: String(form.get('location') ?? '').trim(),
        locationDetail: String(form.get('locationDetail') ?? '').trim(),
        description: String(form.get('description') ?? '').trim(),
        imageUrl: imageUrl || null,
      })
      setEvents((prev) => [res.event, ...prev])
      showNotice('Event saved to MySQL and published to the public events page.')
      formElement.reset()
      void loadSummary()
    } catch (err) {
      if (!handleAuthError(err)) setError((err as Error).message)
    } finally {
      setBusyForm('none')
    }
  }

  async function handlePublishGallery(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusyForm('gallery')
    setError('')
    setNotice('')
    const formElement = event.currentTarget
    const form = new FormData(formElement)

    try {
      const imageUrl = await resolveSubmittedImage(form)
      if (!imageUrl) {
        throw new Error('Please upload an image file or paste an image URL.')
      }

      const res = await createAdminGallery({
        title: String(form.get('title') ?? '').trim(),
        caption: String(form.get('caption') ?? '').trim(),
        category: String(form.get('category') ?? '').trim() || 'General',
        imageUrl,
      })
      setGalleryItems((prev) => [res.gallery, ...prev])
      showNotice('Gallery photo saved to MySQL and published to the public gallery.')
      formElement.reset()
      void loadSummary()
    } catch (err) {
      if (!handleAuthError(err)) setError((err as Error).message)
    } finally {
      setBusyForm('none')
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return
    setDeleteBusy(true)
    setError('')

    try {
      if (deleteTarget.type === 'post') {
        await deleteAdminPost(deleteTarget.id)
        setPosts((prev) => prev.filter((p) => p.slug !== deleteTarget.id))
        showNotice('Post deleted from database.')
      } else if (deleteTarget.type === 'event') {
        await deleteAdminEvent(deleteTarget.id)
        setEvents((prev) => prev.filter((e) => e.slug !== deleteTarget.id))
        showNotice('Event deleted from database.')
      } else if (deleteTarget.type === 'gallery') {
        await deleteAdminGallery(deleteTarget.id)
        setGalleryItems((prev) => prev.filter((g) => g.slug !== deleteTarget.id))
        showNotice('Gallery photo deleted from database.')
      } else if (deleteTarget.type === 'message') {
        await deleteAdminMessage(deleteTarget.id)
        setMessages((prev) => prev.filter((m) => m.id !== deleteTarget.id))
        showNotice('Contact message deleted from database.')
      } else if (deleteTarget.type === 'subscriber') {
        await deleteAdminSubscriber(deleteTarget.id)
        setSubscribers((prev) => prev.filter((s) => s.id !== deleteTarget.id))
        showNotice('Subscriber removed from database.')
      }
      setDeleteTarget(null)
      void loadSummary()
    } catch (err) {
      if (!handleAuthError(err)) {
        setError((err as Error).message)
      }
      setDeleteTarget(null)
    } finally {
      setDeleteBusy(false)
    }
  }

  async function handleEditSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editState) return
    setEditBusy(true)
    setEditError('')
    setEditNotice('')
    const form = new FormData(event.currentTarget)

    try {
      const imageUrl = await resolveSubmittedImage(form)

      if (editState.type === 'post') {
        const res = await updateAdminPost(editState.item.slug, {
          title: String(form.get('title') ?? '').trim(),
          body: String(form.get('body') ?? '').trim(),
          category: String(form.get('category') ?? '').trim(),
          author: String(form.get('author') ?? '').trim(),
          imageUrl: imageUrl || null,
        })
        setPosts((prev) => prev.map((p) => (p.slug === editState.item.slug ? res.post : p)))
      } else if (editState.type === 'event') {
        const res = await updateAdminEvent(editState.item.slug, {
          title: String(form.get('title') ?? '').trim(),
          eventDate: String(form.get('eventDate') ?? '').trim(),
          eventTime: String(form.get('eventTime') ?? '').trim(),
          location: String(form.get('location') ?? '').trim(),
          locationDetail: String(form.get('locationDetail') ?? '').trim(),
          description: String(form.get('description') ?? '').trim(),
          imageUrl: imageUrl || null,
        })
        setEvents((prev) => prev.map((e) => (e.slug === editState.item.slug ? res.event : e)))
      } else {
        if (!imageUrl) {
          throw new Error('Image URL or uploaded file is required for gallery photos.')
        }
        const res = await updateAdminGallery(editState.item.slug, {
          title: String(form.get('title') ?? '').trim(),
          caption: String(form.get('caption') ?? '').trim(),
          category: String(form.get('category') ?? '').trim(),
          imageUrl,
        })
        setGalleryItems((prev) => prev.map((g) => (g.slug === editState.item.slug ? res.gallery : g)))
      }

      setEditState(null)
      setEditError('')
      showNotice('Record updated directly in MySQL.')
    } catch (err) {
      if (!handleAuthError(err)) {
        setEditError((err as Error).message)
      }
    } finally {
      setEditBusy(false)
    }
  }

  async function handleSaveStats(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusyForm('stats')
    setError('')
    setNotice('')
    try {
      const res = await updateAdminStats(
        statsDraft.map((s) => ({ value: s.value.trim(), label: s.label.trim() })),
      )
      setStatsDraft(res.stats)
      showNotice('Homepage impact statistics updated in MySQL.')
    } catch (err) {
      if (!handleAuthError(err)) setError((err as Error).message)
    } finally {
      setBusyForm('none')
    }
  }

  const tabs: Array<{ key: Tab; label: string; count?: number }> = [
    { key: 'publish', label: 'Publish new' },
    { key: 'posts', label: 'Posts', count: summary?.counts.posts },
    { key: 'events', label: 'Events', count: summary?.counts.events },
    { key: 'gallery', label: 'Gallery', count: summary?.counts.gallery },
    { key: 'messages', label: 'Messages', count: summary?.counts.messages },
    { key: 'subscribers', label: 'Subscribers', count: summary?.counts.subscribers },
    { key: 'stats', label: 'Impact stats' },
  ]

  return (
    <>
      <PageHero
        eyebrow="Admin"
        title="Admin Dashboard"
        description="Directly manage website content, media, messages, subscribers, and impact metrics in MySQL."
      />

      <Container className="py-12">
        {/* Database Status & Summary Strip */}
        <div className="mx-auto max-w-6xl mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
          <div className="flex items-center gap-3">
            <span
              className={`h-2.5 w-2.5 rounded-full ${summary?.dbConnected ? 'bg-forest-600' : 'bg-amber-500'}`}
              aria-hidden="true"
            />
            <span className="text-sm font-semibold text-slate-900">
              {summary?.dbConnected ? 'MySQL Database Connected' : 'Checking Database Connection...'}
            </span>
          </div>
          {summary && (
            <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-600">
              <span>Posts: <strong className="text-slate-900">{summary.counts.posts}</strong></span>
              <span>Events: <strong className="text-slate-900">{summary.counts.events}</strong></span>
              <span>Gallery: <strong className="text-slate-900">{summary.counts.gallery}</strong></span>
              <span>Messages: <strong className="text-slate-900">{summary.counts.messages}</strong></span>
              <span>Subscribers: <strong className="text-slate-900">{summary.counts.subscribers}</strong></span>
            </div>
          )}
        </div>

        <div className="mx-auto max-w-6xl rounded-[2rem] border border-slate-200 bg-white p-6 sm:p-8 shadow-card">
          {error && (
            <p className="mb-4 rounded-xl border border-amber-300 bg-amber-100 px-4 py-3 text-sm text-amber-900" role="alert">
              {error}
            </p>
          )}
          {notice && (
            <p className="mb-4 rounded-xl border border-forest-500/30 bg-forest-100 px-4 py-3 text-sm text-forest-700" role="status">
              {notice}
            </p>
          )}

          <div className="mb-8 flex flex-wrap gap-2" role="tablist" aria-label="Admin sections">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
                  activeTab === tab.key
                    ? 'bg-amber-500 text-slate-900 shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span className={`rounded-full px-2 py-0.5 text-xs font-mono ${
                    activeTab === tab.key ? 'bg-navy-950/15 text-slate-900' : 'bg-white text-slate-600'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          {activeTab === 'publish' && (
            <div className="grid gap-8 lg:grid-cols-2">
              <form onSubmit={handlePublishPost} className="space-y-5 rounded-3xl border border-slate-200 bg-slate-50 p-5">
                <h2 className="text-xl font-display font-bold text-slate-900">Publish blog post</h2>
                <p className="text-sm text-slate-600">Share new stories, reports, and program updates for the public blog.</p>
                <div>
                  <label htmlFor="post-title" className="text-sm font-semibold text-slate-700">Title</label>
                  <input id="post-title" name="title" required className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm focus:border-forest-600" />
                </div>
                <div>
                  <label htmlFor="post-body" className="text-sm font-semibold text-slate-700">Body</label>
                  <textarea id="post-body" name="body" required rows={7} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm focus:border-forest-600" />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="post-category" className="text-sm font-semibold text-slate-700">Category</label>
                    <input id="post-category" name="category" required className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm focus:border-forest-600" />
                  </div>
                  <div>
                    <label htmlFor="post-author" className="text-sm font-semibold text-slate-700">Author</label>
                    <input id="post-author" name="author" required className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm focus:border-forest-600" />
                  </div>
                </div>
                <div>
                  <label htmlFor="post-image-file" className="text-sm font-semibold text-slate-700">Upload image (optional)</label>
                  <input id="post-image-file" name="imageFile" type="file" accept="image/*" className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm" />
                </div>
                <div>
                  <label htmlFor="post-image-url" className="text-sm font-semibold text-slate-700">Or paste image URL (optional)</label>
                  <input id="post-image-url" name="imageUrl" placeholder="https://example.com/photo.jpg" className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm focus:border-forest-600" />
                </div>
                <Button type="submit" variant="primary" className="w-full" disabled={busyForm === 'post'}>
                  {busyForm === 'post' ? 'Publishing...' : 'Publish blog post'}
                </Button>
              </form>

              <form onSubmit={handlePublishEvent} className="space-y-5 rounded-3xl border border-slate-200 bg-slate-50 p-5">
                <h2 className="text-xl font-display font-bold text-slate-900">Publish event</h2>
                <p className="text-sm text-slate-600">Create upcoming events that appear on the public events page by date.</p>
                <div>
                  <label htmlFor="event-title" className="text-sm font-semibold text-slate-700">Title</label>
                  <input id="event-title" name="title" required className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm focus:border-forest-600" />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="event-date" className="text-sm font-semibold text-slate-700">Date</label>
                    <input id="event-date" name="eventDate" type="date" required className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm focus:border-forest-600" />
                  </div>
                  <div>
                    <label htmlFor="event-time" className="text-sm font-semibold text-slate-700">Time</label>
                    <input id="event-time" name="eventTime" required placeholder="e.g. 2:00 PM - 5:00 PM" className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm focus:border-forest-600" />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="event-location" className="text-sm font-semibold text-slate-700">Location</label>
                    <input id="event-location" name="location" required className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm focus:border-forest-600" />
                  </div>
                  <div>
                    <label htmlFor="event-location-detail" className="text-sm font-semibold text-slate-700">Location detail</label>
                    <input id="event-location-detail" name="locationDetail" required className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm focus:border-forest-600" />
                  </div>
                </div>
                <div>
                  <label htmlFor="event-description" className="text-sm font-semibold text-slate-700">Description</label>
                  <textarea id="event-description" name="description" required rows={4} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm focus:border-forest-600" />
                </div>
                <div>
                  <label htmlFor="event-image-file" className="text-sm font-semibold text-slate-700">Upload image (optional)</label>
                  <input id="event-image-file" name="imageFile" type="file" accept="image/*" className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm" />
                </div>
                <div>
                  <label htmlFor="event-image-url" className="text-sm font-semibold text-slate-700">Or paste image URL (optional)</label>
                  <input id="event-image-url" name="imageUrl" placeholder="https://example.com/event.jpg" className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm focus:border-forest-600" />
                </div>
                <Button type="submit" variant="primary" className="w-full" disabled={busyForm === 'event'}>
                  {busyForm === 'event' ? 'Publishing...' : 'Publish event'}
                </Button>
              </form>

              <form onSubmit={handlePublishGallery} className="space-y-5 rounded-3xl border border-slate-200 bg-slate-50 p-5 lg:col-span-2">
                <h2 className="text-xl font-display font-bold text-slate-900">Publish gallery photo</h2>
                <p className="text-sm text-slate-600">Add a photo via file upload or URL with a caption so it appears on the public gallery page.</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="gallery-title" className="text-sm font-semibold text-slate-700">Title</label>
                    <input id="gallery-title" name="title" required className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm focus:border-forest-600" />
                  </div>
                  <div>
                    <label htmlFor="gallery-category" className="text-sm font-semibold text-slate-700">Category</label>
                    <input id="gallery-category" name="category" placeholder="e.g. Community, Event" className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm focus:border-forest-600" />
                  </div>
                </div>
                <div>
                  <label htmlFor="gallery-caption" className="text-sm font-semibold text-slate-700">Caption</label>
                  <textarea id="gallery-caption" name="caption" required rows={3} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm focus:border-forest-600" />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="gallery-image-file" className="text-sm font-semibold text-slate-700">Upload image</label>
                    <input id="gallery-image-file" name="imageFile" type="file" accept="image/*" className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm" />
                  </div>
                  <div>
                    <label htmlFor="gallery-image-url" className="text-sm font-semibold text-slate-700">Or paste image URL</label>
                    <input id="gallery-image-url" name="imageUrl" placeholder="https://example.com/photo.jpg" className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm focus:border-forest-600" />
                  </div>
                </div>
                <Button type="submit" variant="primary" className="w-full" disabled={busyForm === 'gallery'}>
                  {busyForm === 'gallery' ? 'Publishing...' : 'Publish gallery photo'}
                </Button>
              </form>
            </div>
          )}

          {activeTab === 'posts' && (
            <div className="space-y-4">
              {loadingManage && <p className="text-sm text-slate-500">Loading posts from MySQL...</p>}
              {!loadingManage && posts.length === 0 && (
                <p className="text-sm text-slate-500">No posts in the database yet. Use the Publish tab to create your first post.</p>
              )}
              {!loadingManage && posts.length > 0 && (
                <div className="overflow-x-auto rounded-2xl border border-slate-200">
                  <table className="w-full text-left text-sm">
                    <caption className="sr-only">Published blog posts</caption>
                    <thead className="bg-slate-50 text-slate-600">
                      <tr>
                        <th scope="col" className="px-4 py-3 font-semibold">Post</th>
                        <th scope="col" className="px-4 py-3 font-semibold">Category</th>
                        <th scope="col" className="px-4 py-3 font-semibold">Author</th>
                        <th scope="col" className="px-4 py-3 font-semibold">Published</th>
                        <th scope="col" className="px-4 py-3 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {posts.map((post) => (
                        <tr key={post.slug} className="hover:bg-slate-50/60">
                          <td className="px-4 py-3 font-medium text-slate-900">
                            <div className="flex items-center gap-3">
                              <div className="h-10 w-14 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                                <AdminThumbnail src={post.image} alt="" />
                              </div>
                              <span>{post.title}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-slate-600">{post.category}</td>
                          <td className="px-4 py-3 text-slate-600">{post.author}</td>
                          <td className="px-4 py-3 text-slate-600">{formatDateSafe(post.date)}</td>
                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            <button
                              type="button"
                              aria-label={`Edit post ${post.title}`}
                              onClick={() => { setEditError(''); setEditNotice(''); setEditState({ type: 'post', item: post }) }}
                              className="text-sm font-semibold text-forest-700 hover:text-forest-900 mr-3"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete post ${post.title}`}
                              onClick={() => setDeleteTarget({ type: 'post', id: post.slug, label: post.title })}
                              className="text-sm font-semibold text-red-600 hover:text-red-800"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'events' && (
            <div className="space-y-4">
              {loadingManage && <p className="text-sm text-slate-500">Loading events from MySQL...</p>}
              {!loadingManage && events.length === 0 && (
                <p className="text-sm text-slate-500">No events in the database yet. Use the Publish tab to create your first event.</p>
              )}
              {!loadingManage && events.length > 0 && (
                <div className="overflow-x-auto rounded-2xl border border-slate-200">
                  <table className="w-full text-left text-sm">
                    <caption className="sr-only">Scheduled events</caption>
                    <thead className="bg-slate-50 text-slate-600">
                      <tr>
                        <th scope="col" className="px-4 py-3 font-semibold">Event</th>
                        <th scope="col" className="px-4 py-3 font-semibold">Date &amp; Time</th>
                        <th scope="col" className="px-4 py-3 font-semibold">Location</th>
                        <th scope="col" className="px-4 py-3 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {events.map((evt) => (
                        <tr key={evt.slug} className="hover:bg-slate-50/60">
                          <td className="px-4 py-3 font-medium text-slate-900">
                            <div className="flex items-center gap-3">
                              <div className="h-10 w-14 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                                <AdminThumbnail src={evt.image} alt="" />
                              </div>
                              <span>{evt.title}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            <div>{evt.date}</div>
                            <div className="text-xs text-slate-500">{evt.time}</div>
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            <div>{evt.location}</div>
                            <div className="text-xs text-slate-500">{evt.locationDetail}</div>
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            <button
                              type="button"
                              aria-label={`Edit event ${evt.title}`}
                              onClick={() => { setEditError(''); setEditNotice(''); setEditState({ type: 'event', item: evt }) }}
                              className="text-sm font-semibold text-forest-700 hover:text-forest-900 mr-3"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete event ${evt.title}`}
                              onClick={() => setDeleteTarget({ type: 'event', id: evt.slug, label: evt.title })}
                              className="text-sm font-semibold text-red-600 hover:text-red-800"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'gallery' && (
            <div className="space-y-4">
              {loadingManage && <p className="text-sm text-slate-500">Loading gallery from MySQL...</p>}
              {!loadingManage && galleryItems.length === 0 && (
                <p className="text-sm text-slate-500">No gallery items in the database yet. Use the Publish tab to add your first photo.</p>
              )}
              {!loadingManage && galleryItems.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {galleryItems.map((item) => (
                    <div key={item.slug} className="rounded-2xl border border-slate-200 overflow-hidden bg-white flex flex-col">
                      <div className="aspect-square overflow-hidden bg-slate-100">
                        <AdminThumbnail src={item.image} alt={item.caption} />
                      </div>
                      <div className="p-3 space-y-1.5 flex-1 flex flex-col">
                        <p className="text-sm font-semibold text-slate-900 truncate">{item.title}</p>
                        <p className="text-[11px] font-mono uppercase tracking-wide text-forest-600">{item.category}</p>
                        <p className="text-xs text-slate-500 line-clamp-2 flex-1">{item.caption}</p>
                        <div className="flex gap-3 pt-2">
                          <button
                            type="button"
                            aria-label={`Edit gallery item ${item.title}`}
                            onClick={() => { setEditError(''); setEditNotice(''); setEditState({ type: 'gallery', item }) }}
                            className="text-xs font-semibold text-forest-700 hover:text-forest-900"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete gallery item ${item.title}`}
                            onClick={() => setDeleteTarget({ type: 'gallery', id: item.slug, label: item.title })}
                            className="text-xs font-semibold text-red-600 hover:text-red-800"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'messages' && (
            <div className="space-y-4">
              {loadingManage && <p className="text-sm text-slate-500">Loading contact messages from MySQL...</p>}
              {!loadingManage && messages.length === 0 && (
                <p className="text-sm text-slate-500">No contact messages received yet.</p>
              )}
              {!loadingManage && messages.length > 0 && (
                <div className="space-y-3">
                  {messages.map((msg) => (
                    <div key={msg.id} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-display font-semibold text-slate-900">{msg.subject}</h3>
                          <span className="text-xs font-mono text-slate-500">{formatDateSafe(msg.createdAt)}</span>
                        </div>
                        <p className="text-xs text-forest-700 font-medium">
                          {msg.name} &lt;{msg.email}&gt;
                        </p>
                        <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{msg.message}</p>
                      </div>
                      <button
                        type="button"
                        aria-label={`Delete message from ${msg.name}`}
                        onClick={() => setDeleteTarget({ type: 'message', id: msg.id, label: msg.subject })}
                        className="shrink-0 text-xs font-semibold text-red-600 hover:text-red-800"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'subscribers' && (
            <div className="space-y-4">
              {loadingManage && <p className="text-sm text-slate-500">Loading newsletter subscribers from MySQL...</p>}
              {!loadingManage && subscribers.length === 0 && (
                <p className="text-sm text-slate-500">No newsletter subscribers yet.</p>
              )}
              {!loadingManage && subscribers.length > 0 && (
                <div className="overflow-x-auto rounded-2xl border border-slate-200">
                  <table className="w-full text-left text-sm">
                    <caption className="sr-only">Newsletter subscribers</caption>
                    <thead className="bg-slate-50 text-slate-600">
                      <tr>
                        <th scope="col" className="px-4 py-3 font-semibold">Email</th>
                        <th scope="col" className="px-4 py-3 font-semibold">Subscribed</th>
                        <th scope="col" className="px-4 py-3 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {subscribers.map((sub) => (
                        <tr key={sub.id} className="hover:bg-slate-50/60">
                          <td className="px-4 py-3 font-medium text-slate-900">{sub.email}</td>
                          <td className="px-4 py-3 text-slate-600">{formatDateSafe(sub.subscribedAt)}</td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              aria-label={`Remove subscriber ${sub.email}`}
                              onClick={() => setDeleteTarget({ type: 'subscriber', id: sub.id, label: sub.email })}
                              className="text-sm font-semibold text-red-600 hover:text-red-800"
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'stats' && (
            <form onSubmit={handleSaveStats} className="space-y-5 max-w-3xl">
              <div>
                <h2 className="text-xl font-display font-bold text-slate-900">Homepage Impact Stats</h2>
                <p className="text-sm text-slate-600 mt-1">Edit the key impact numbers shown directly below the hero banner on the homepage.</p>
              </div>
              {loadingManage && <p className="text-sm text-slate-500">Loading stats from MySQL...</p>}
              {!loadingManage && (
                <>
                  <div className="space-y-3">
                    {statsDraft.map((stat, idx) => (
                      <div key={idx} className="grid gap-3 sm:grid-cols-[160px_1fr_auto] items-center rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
                        <input
                          aria-label={`Stat ${idx + 1} value`}
                          value={stat.value}
                          required
                          placeholder="e.g. 4,175"
                          onChange={(e) => setStatsDraft((prev) => prev.map((item, i) => (i === idx ? { ...item, value: e.target.value } : item)))}
                          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono focus:border-forest-600"
                        />
                        <input
                          aria-label={`Stat ${idx + 1} label`}
                          value={stat.label}
                          required
                          placeholder="e.g. Individuals reached annually"
                          onChange={(e) => setStatsDraft((prev) => prev.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item)))}
                          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-forest-600"
                        />
                        <button
                          type="button"
                          disabled={statsDraft.length <= 1}
                          onClick={() => setStatsDraft((prev) => prev.filter((_, i) => i !== idx))}
                          className="text-xs font-semibold text-red-600 hover:text-red-800 disabled:opacity-40 px-2"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setStatsDraft((prev) => [...prev, { value: '', label: '' }])}
                    >
                      + Add stat row
                    </Button>
                    <Button type="submit" variant="primary" disabled={busyForm === 'stats'}>
                      {busyForm === 'stats' ? 'Saving...' : 'Save impact stats'}
                    </Button>
                  </div>
                </>
              )}
            </form>
          )}
        </div>
      </Container>

      {/* Native top-layer Edit Dialog */}
        <dialog
        ref={editDialogRef}
        aria-labelledby="admin-edit-title"
        {...({ closedby: 'any' } as Record<string, string>)}
        onClose={() => { setEditState(null); setEditError(''); setEditNotice('') }}
        className="cfpo-dialog w-[min(42rem,calc(100vw-2rem))]"
      >
        {editState && (
          <div className="max-h-[90dvh] overflow-y-auto rounded-[1.8rem] border border-slate-200 bg-white p-6 sm:p-8 shadow-card-hover">
            <div className="flex items-center justify-between mb-6">
              <h1 id="admin-edit-title" className="text-xl font-display font-bold text-slate-900">
                Edit {editState.type === 'post' ? 'post' : editState.type === 'event' ? 'event' : 'gallery photo'}
              </h1>
              <button
                type="button"
                aria-label="Close edit dialog"
                onClick={() => setEditState(null)}
                className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            {editError && <p className="mb-4 rounded-xl bg-amber-100 px-4 py-3 text-sm text-amber-800" role="alert">{editError}</p>}
            {editNotice && <p className="mb-4 rounded-xl bg-forest-100 px-4 py-3 text-sm text-forest-700" role="status">{editNotice}</p>}

            <form key={editState.item.slug} onSubmit={handleEditSubmit} className="space-y-5">
              {editState.type === 'post' && (
                <>
                  <div>
                    <label htmlFor="edit-post-title" className="text-sm font-semibold text-slate-700">Title</label>
                    <input id="edit-post-title" name="title" required defaultValue={editState.item.title} className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-forest-600" />
                  </div>
                  <div>
                    <label htmlFor="edit-post-body" className="text-sm font-semibold text-slate-700">Body</label>
                    <textarea id="edit-post-body" name="body" required rows={6} defaultValue={editState.item.body.join('\n\n')} className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-forest-600" />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="edit-post-category" className="text-sm font-semibold text-slate-700">Category</label>
                      <input id="edit-post-category" name="category" required defaultValue={editState.item.category} className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-forest-600" />
                    </div>
                    <div>
                      <label htmlFor="edit-post-author" className="text-sm font-semibold text-slate-700">Author</label>
                      <input id="edit-post-author" name="author" required defaultValue={editState.item.author} className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-forest-600" />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="edit-post-file" className="text-sm font-semibold text-slate-700">Replace image file (optional)</label>
                    <input id="edit-post-file" name="imageFile" type="file" accept="image/*" className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm" />
                  </div>
                  <div>
                    <label htmlFor="edit-post-url" className="text-sm font-semibold text-slate-700">Image URL (leave empty to keep none)</label>
                    <input id="edit-post-url" name="imageUrl" defaultValue={editState.item.rawImage ?? ''} placeholder="https://example.com/photo.jpg or /uploads/..." className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-forest-600" />
                  </div>
                </>
              )}

              {editState.type === 'event' && (
                <>
                  <div>
                    <label htmlFor="edit-event-title" className="text-sm font-semibold text-slate-700">Title</label>
                    <input id="edit-event-title" name="title" required defaultValue={editState.item.title} className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-forest-600" />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="edit-event-date" className="text-sm font-semibold text-slate-700">Date</label>
                      <input id="edit-event-date" name="eventDate" type="date" required defaultValue={editState.item.eventDate} className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-forest-600" />
                    </div>
                    <div>
                      <label htmlFor="edit-event-time" className="text-sm font-semibold text-slate-700">Time</label>
                      <input id="edit-event-time" name="eventTime" required defaultValue={editState.item.time} className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-forest-600" />
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="edit-event-location" className="text-sm font-semibold text-slate-700">Location</label>
                      <input id="edit-event-location" name="location" required defaultValue={editState.item.location} className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-forest-600" />
                    </div>
                    <div>
                      <label htmlFor="edit-event-detail" className="text-sm font-semibold text-slate-700">Location detail</label>
                      <input id="edit-event-detail" name="locationDetail" required defaultValue={editState.item.locationDetail} className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-forest-600" />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="edit-event-description" className="text-sm font-semibold text-slate-700">Description</label>
                    <textarea id="edit-event-description" name="description" required rows={5} defaultValue={editState.item.description.join('\n\n')} className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-forest-600" />
                  </div>
                  <div>
                    <label htmlFor="edit-event-file" className="text-sm font-semibold text-slate-700">Replace image file (optional)</label>
                    <input id="edit-event-file" name="imageFile" type="file" accept="image/*" className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm" />
                  </div>
                  <div>
                    <label htmlFor="edit-event-url" className="text-sm font-semibold text-slate-700">Image URL (leave empty to keep none)</label>
                    <input id="edit-event-url" name="imageUrl" defaultValue={editState.item.rawImage ?? ''} placeholder="https://example.com/event.jpg or /uploads/..." className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-forest-600" />
                  </div>
                </>
              )}

              {editState.type === 'gallery' && (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="edit-gallery-title" className="text-sm font-semibold text-slate-700">Title</label>
                      <input id="edit-gallery-title" name="title" required defaultValue={editState.item.title} className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-forest-600" />
                    </div>
                    <div>
                      <label htmlFor="edit-gallery-category" className="text-sm font-semibold text-slate-700">Category</label>
                      <input id="edit-gallery-category" name="category" defaultValue={editState.item.category} className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-forest-600" />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="edit-gallery-caption" className="text-sm font-semibold text-slate-700">Caption</label>
                    <textarea id="edit-gallery-caption" name="caption" required rows={3} defaultValue={editState.item.caption} className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-forest-600" />
                  </div>
                  <div>
                    <label htmlFor="edit-gallery-file" className="text-sm font-semibold text-slate-700">Replace image file (optional)</label>
                    <input id="edit-gallery-file" name="imageFile" type="file" accept="image/*" className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm" />
                  </div>
                  <div>
                    <label htmlFor="edit-gallery-url" className="text-sm font-semibold text-slate-700">Image URL</label>
                    <input id="edit-gallery-url" name="imageUrl" defaultValue={editState.item.rawImage ?? resolveImageUrl(editState.item.image)} className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-forest-600" />
                  </div>
                </>
              )}

              <div className="flex gap-3 pt-2">
                <Button type="submit" variant="primary" className="flex-1" disabled={editBusy}>
                  {editBusy ? 'Saving...' : 'Save changes'}
                </Button>
                <Button type="button" variant="ghost" onClick={() => setEditState(null)} className="flex-1">
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        )}
      </dialog>

      {/* Native top-layer Delete Confirmation Dialog */}
      <dialog
        ref={deleteDialogRef}
        aria-labelledby="admin-delete-title"
        {...({ closedby: 'any' } as Record<string, string>)}
        onClose={() => setDeleteTarget(null)}
        className="cfpo-dialog w-[min(28rem,calc(100vw-2rem))]"
      >
        {deleteTarget && (
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card-hover">
            <h1 id="admin-delete-title" className="text-lg font-display font-bold text-slate-900">
              Delete {deleteTarget.type}?
            </h1>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Are you sure you want to permanently delete <strong className="text-slate-900">{deleteTarget.label}</strong> from the MySQL database? This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <Button
                type="button"
                variant="ghost"
                autoFocus
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </Button>
              <button
                type="button"
                disabled={deleteBusy}
                onClick={() => void handleConfirmDelete()}
                className="inline-flex items-center justify-center rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deleteBusy ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  )
}
