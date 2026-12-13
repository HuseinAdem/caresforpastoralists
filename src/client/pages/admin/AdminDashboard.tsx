import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { clearAdminToken } from '@/lib/adminAuth'
import { formatDateSafe, resolveImageUrl } from '@/lib/api'
import { useDialogLightDismiss } from '@/lib/useDialogLightDismiss'
import {
  createAdminEvent,
  createAdminGallery,
  createAdminPost,
  createAdminUser,
  deleteAdminEvent,
  deleteAdminGallery,
  deleteAdminMessage,
  deleteAdminPost,
  deleteAdminSubscriber,
  deleteAdminUser,
  fetchAdminEvents,
  fetchAdminGallery,
  fetchAdminMessages,
  fetchAdminPosts,
  fetchAdminStats,
  fetchAdminSubscribers,
  fetchAdminSummary,
  fetchAdminUsers,
  updateAdminEvent,
  updateAdminGallery,
  updateAdminPost,
  updateAdminStats,
  updateAdminUser,
  uploadImage,
  verifyAdminSession,
} from '@/lib/adminApi'
import type {
  AdminSummary,
  AdminUser,
  ContactMessage,
  EventItem,
  GalleryItem,
  NewsletterSubscriber,
  Post,
  Stat,
} from '@/types'

type Tab = 'publish' | 'posts' | 'events' | 'gallery' | 'messages' | 'subscribers' | 'users' | 'stats'

type UserDialogState = { mode: 'create' } | { mode: 'edit'; user: AdminUser }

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
  | { type: 'user'; id: string; label: string }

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

type AdminIconName = Tab | 'menu' | 'close' | 'external' | 'logout'

const adminIconPaths: Record<AdminIconName, ReactNode> = {
  publish: (
    <>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </>
  ),
  posts: (
    <>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
      <path d="M16 13H8" />
      <path d="M16 17H8" />
      <path d="M10 9H8" />
    </>
  ),
  events: (
    <>
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4" />
      <path d="M8 2v4" />
      <path d="M3 10h18" />
    </>
  ),
  gallery: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="9" cy="9" r="2" />
      <path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" />
    </>
  ),
  messages: (
    <>
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-10 6L2 7" />
    </>
  ),
  subscribers: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
  users: (
    <>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  stats: (
    <>
      <path d="M3 3v18h18" />
      <path d="M18 17V9" />
      <path d="M13 17V5" />
      <path d="M8 17v-3" />
    </>
  ),
  menu: (
    <>
      <path d="M4 6h16" />
      <path d="M4 12h16" />
      <path d="M4 18h16" />
    </>
  ),
  close: (
    <>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </>
  ),
  external: (
    <>
      <path d="M15 3h6v6" />
      <path d="M10 14 21 3" />
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    </>
  ),
  logout: (
    <>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="m16 17 5-5-5-5" />
      <path d="M21 12H9" />
    </>
  ),
}

function AdminIcon({ name, className = 'h-4 w-4' }: { name: AdminIconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {adminIconPaths[name]}
    </svg>
  )
}

const fieldInputCls =
  'mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-600/25'

const fieldFileCls =
  'mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-600 transition file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-forest-600 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-forest-700 focus-within:border-forest-600 focus-within:ring-2 focus-within:ring-forest-600/25'

function userInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
}

function Field({
  id,
  label,
  required = false,
  hint,
  className,
  children,
}: {
  id: string
  label: string
  required?: boolean
  hint?: string
  className?: string
  children: ReactNode
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="text-sm font-semibold text-slate-700">
        {label}
        {required && (
          <span className="ml-0.5 text-red-500" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>}
    </div>
  )
}

function MediaFields({
  idPrefix,
  required = false,
}: {
  idPrefix: string
  required?: boolean
}) {
  return (
    <fieldset className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
      <legend className="px-1 text-sm font-semibold text-slate-700">
        Featured image
        {required && (
          <span className="ml-0.5 text-red-500" aria-hidden="true">
            *
          </span>
        )}
      </legend>
      <label
        htmlFor={`${idPrefix}-image-file`}
        className="text-xs font-semibold uppercase tracking-wide text-slate-500"
      >
        Upload file
      </label>
      <input
        id={`${idPrefix}-image-file`}
        name="imageFile"
        type="file"
        accept="image/*"
        className={fieldFileCls}
      />
      <p className="mt-3 text-xs text-slate-500">
        {required
          ? 'Required — uploaded images are stored in the system uploads folder (/uploads/).'
          : 'Optional — uploaded images are stored in /uploads/. Leave empty to use the default image.'}
      </p>
    </fieldset>
  )
}

function PublishFormCard({
  icon,
  title,
  description,
  onSubmit,
  busy,
  busyLabel,
  submitLabel,
  children,
}: {
  icon: AdminIconName
  title: string
  description: string
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  busy: boolean
  busyLabel: string
  submitLabel: string
  children: ReactNode
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
    >
      <div className="flex items-start gap-4 border-b border-slate-100 px-6 py-5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-forest-100 text-forest-700">
          <AdminIcon name={icon} className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <h2 className="font-display text-lg font-bold text-slate-900">{title}</h2>
          <p className="mt-0.5 text-sm text-slate-500">{description}</p>
        </div>
      </div>
      <div className="space-y-5 px-6 py-6">{children}</div>
      <div className="border-t border-slate-100 bg-slate-50/60 px-6 py-4">
        <Button
          type="submit"
          variant="primary"
          className="w-full sm:w-auto sm:min-w-56"
          disabled={busy}
        >
          {busy ? busyLabel : submitLabel}
        </Button>
      </div>
    </form>
  )
}

export function AdminDashboard() {
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busyForm, setBusyForm] = useState<'none' | 'post' | 'event' | 'gallery' | 'stats'>('none')
  const [activeTab, setActiveTab] = useState<Tab>('publish')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const [summary, setSummary] = useState<AdminSummary | null>(null)
  const [posts, setPosts] = useState<Post[]>([])
  const [events, setEvents] = useState<EventItem[]>([])
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([])
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([])
  const [users, setUsers] = useState<AdminUser[]>([])
  const [me, setMe] = useState<{ id: string; email: string } | null>(null)
  const [statsDraft, setStatsDraft] = useState<Stat[]>([])
  const [loadingManage, setLoadingManage] = useState(false)

  const [editState, setEditState] = useState<EditState | null>(null)
  const [editBusy, setEditBusy] = useState(false)
  const [editError, setEditError] = useState('')
  const [editNotice, setEditNotice] = useState('')

  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)

  const [userDialog, setUserDialog] = useState<UserDialogState | null>(null)
  const [userBusy, setUserBusy] = useState(false)
  const [userError, setUserError] = useState('')

  const editDialogRef = useRef<HTMLDialogElement>(null)
  const deleteDialogRef = useRef<HTMLDialogElement>(null)
  const userDialogRef = useRef<HTMLDialogElement>(null)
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
      if (tab === 'users') setUsers(await fetchAdminUsers())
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

  useEffect(() => {
    const dialog = userDialogRef.current
    if (!dialog) return
    if (userDialog && !dialog.open) {
      dialog.showModal()
    } else if (!userDialog && dialog.open) {
      dialog.close()
    }
  }, [userDialog])

  useDialogLightDismiss(editDialogRef, useCallback(() => setEditState(null), []))
  useDialogLightDismiss(deleteDialogRef, useCallback(() => setDeleteTarget(null), []))
  useDialogLightDismiss(userDialogRef, useCallback(() => setUserDialog(null), []))

  useEffect(() => {
    verifyAdminSession()
      .then((res) => setMe(res.admin))
      .catch(() => setMe(null))
  }, [])

  function handleLogout() {
    clearAdminToken()
    navigate('/', { replace: true })
  }

  function handleNavSelect(tab: Tab) {
    setActiveTab(tab)
    setSidebarOpen(false)
  }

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
        throw new Error('Please upload an image file for the gallery photo.')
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
      } else if (deleteTarget.type === 'user') {
        await deleteAdminUser(deleteTarget.id)
        setUsers((prev) => prev.filter((u) => u.id !== deleteTarget.id))
        showNotice('User deleted from database.')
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

  async function handleUserSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!userDialog) return
    setUserBusy(true)
    setUserError('')
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') ?? '').trim()
    const fullName = String(form.get('fullName') ?? '').trim()
    const password = String(form.get('password') ?? '')
    const isActive = form.get('isActive') !== null

    try {
      if (userDialog.mode === 'create') {
        const res = await createAdminUser({ email, fullName, password, isActive })
        setUsers((prev) => [res.user, ...prev])
        showNotice('User created successfully.')
      } else {
        // A disabled checkbox is excluded from FormData, so when editing your
        // own account isActive resolves to false — omit it and let the server
        // preserve the current value instead of tripping the self-deactivation guard.
        const isSelfEdit = userDialog.user.id === me?.id
        const res = await updateAdminUser(userDialog.user.id, {
          email,
          fullName,
          ...(password ? { password } : {}),
          ...(isSelfEdit ? {} : { isActive }),
        })
        setUsers((prev) => prev.map((u) => (u.id === userDialog.user.id ? res.user : u)))
        showNotice('User updated successfully.')
      }
      setUserDialog(null)
      void loadSummary()
    } catch (err) {
      if (!handleAuthError(err)) {
        setUserError((err as Error).message)
      }
    } finally {
      setUserBusy(false)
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

  const tabs: Array<{ key: Tab; label: string; description: string; count?: number }> = [
    { key: 'publish', label: 'Publish new', description: 'Create posts, events, and gallery photos for the public website.' },
    { key: 'posts', label: 'Posts', description: 'Edit or remove published blog posts.', count: summary?.counts.posts },
    { key: 'events', label: 'Events', description: 'Manage scheduled events shown on the public events page.', count: summary?.counts.events },
    { key: 'gallery', label: 'Gallery', description: 'Manage photos displayed on the public gallery page.', count: summary?.counts.gallery },
    { key: 'messages', label: 'Messages', description: 'Review contact form submissions from visitors.', count: summary?.counts.messages },
    { key: 'subscribers', label: 'Subscribers', description: 'Manage newsletter subscribers.', count: summary?.counts.subscribers },
    { key: 'users', label: 'Users', description: 'Manage admin accounts that can sign in to this dashboard.', count: summary?.counts.users },
    { key: 'stats', label: 'Impact stats', description: 'Update the impact numbers shown on the homepage.' },
  ]

  const overviewCards: Array<{ key: Tab; label: string; count?: number }> = [
    { key: 'posts', label: 'Posts', count: summary?.counts.posts },
    { key: 'events', label: 'Events', count: summary?.counts.events },
    { key: 'gallery', label: 'Gallery', count: summary?.counts.gallery },
    { key: 'messages', label: 'Messages', count: summary?.counts.messages },
    { key: 'subscribers', label: 'Subscribers', count: summary?.counts.subscribers },
    { key: 'users', label: 'Users', count: summary?.counts.users },
  ]

  const activeTabMeta = tabs.find((tab) => tab.key === activeTab)

  return (
    <>
      <div className="flex min-h-screen bg-slate-100">
        {/* Mobile top bar */}
        <header className="fixed inset-x-0 top-0 z-40 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur lg:hidden">
          <button
            type="button"
            aria-label="Open admin menu"
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <AdminIcon name="menu" className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2">
            <svg viewBox="0 0 32 32" className="w-6 h-6" aria-hidden="true">
              <rect width="32" height="32" rx="7" fill="#F4A300" />
              <path
                d="M4 18 L10 18 L13 11 L17 22 L20 15 L23 18 L28 18"
                stroke="#102542"
                strokeWidth="2.2"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="font-display text-sm font-bold text-slate-900">CFPO Admin</span>
          </div>
          <button
            type="button"
            aria-label="Logout"
            onClick={handleLogout}
            className="rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-red-600"
          >
            <AdminIcon name="logout" className="h-5 w-5" />
          </button>
        </header>

        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-navy-950 text-slate-200 transition-transform duration-300 ease-in-out ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } lg:translate-x-0`}
        >
          {/* Brand */}
          <div className="flex h-16 items-center gap-3 border-b border-white/10 px-5">
            <svg viewBox="0 0 32 32" className="w-8 h-8 shrink-0" aria-hidden="true">
              <rect width="32" height="32" rx="7" fill="#F4A300" />
              <path
                d="M4 18 L10 18 L13 11 L17 22 L20 15 L23 18 L28 18"
                stroke="#102542"
                strokeWidth="2.2"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div className="min-w-0">
              <p className="font-display text-sm font-bold leading-tight text-white">CFPO</p>
              <p className="text-[11px] font-mono uppercase tracking-widest text-slate-400">Admin Panel</p>
            </div>
            <button
              type="button"
              aria-label="Close admin menu"
              onClick={() => setSidebarOpen(false)}
              className="ml-auto rounded-lg p-2 text-slate-400 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
            >
              <AdminIcon name="close" className="h-5 w-5" />
            </button>
          </div>

          {/* Section navigation */}
          <nav aria-label="Admin sections" className="flex-1 overflow-y-auto px-4 py-5">
            <p className="px-3 pb-2 text-[11px] font-mono font-semibold uppercase tracking-[0.2em] text-slate-500">
              Menu
            </p>
            <div className="space-y-1">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.key
                return (
                  <button
                    key={tab.key}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleNavSelect(tab.key)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                      isActive
                        ? 'bg-amber-400 text-navy-950'
                        : 'text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <AdminIcon name={tab.key} className="h-[18px] w-[18px] shrink-0" />
                    <span className="flex-1 text-left">{tab.label}</span>
                    {tab.count !== undefined && (
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[11px] ${
                          isActive ? 'bg-navy-950/15 text-navy-950' : 'bg-white/10 text-slate-300'
                        }`}
                      >
                        {tab.count}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </nav>

          {/* Sidebar footer actions */}
          <div className="border-t border-white/10 p-4">
            <Link
              to="/"
              className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              <AdminIcon name="external" className="h-[18px] w-[18px] shrink-0" />
              View Website
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-300 transition-colors hover:bg-red-500/10 hover:text-red-300"
            >
              <AdminIcon name="logout" className="h-[18px] w-[18px] shrink-0" />
              Logout
            </button>
          </div>
        </aside>

        {/* Mobile backdrop */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-navy-950/60 backdrop-blur-sm lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Main content */}
        <div className="flex min-w-0 flex-1 flex-col lg:pl-72">
          <main className="flex-1 px-4 pb-12 pt-20 sm:px-6 lg:px-8 lg:pt-8">
            {/* Overview cards — quick navigation to each content section */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
              {overviewCards.map((card) => (
                <button
                  key={card.key}
                  type="button"
                  onClick={() => handleNavSelect(card.key)}
                  className="group rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-forest-500/40 hover:shadow-card"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">{card.label}</span>
                    <AdminIcon name={card.key} className="h-4 w-4 shrink-0 text-slate-400 transition-colors group-hover:text-forest-600" />
                  </div>
                  <p className="mt-2 font-display text-2xl font-bold text-slate-900">{card.count ?? '—'}</p>
                </button>
              ))}
            </div>

            {/* Content panel */}
            <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">
              {activeTab !== 'stats' && (
                <div className="mb-6 border-b border-slate-100 pb-5">
                  <h2 className="font-display text-xl font-bold text-slate-900">{activeTabMeta?.label}</h2>
                  <p className="mt-1 text-sm text-slate-500">{activeTabMeta?.description}</p>
                </div>
              )}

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

          {activeTab === 'publish' && (
            <div className="space-y-6">
              <PublishFormCard
                icon="posts"
                title="Publish blog post"
                description="Share stories, reports, and program updates for the public blog."
                onSubmit={handlePublishPost}
                busy={busyForm === 'post'}
                busyLabel="Publishing..."
                submitLabel="Publish blog post"
              >
                <Field id="post-title" label="Title" required>
                  <input
                    id="post-title"
                    name="title"
                    required
                    placeholder="e.g. Clean water reaches three new villages"
                    className={fieldInputCls}
                  />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field id="post-category" label="Category" required hint="e.g. Field Report, News, Update">
                    <input id="post-category" name="category" required className={fieldInputCls} />
                  </Field>
                  <Field id="post-author" label="Author" required>
                    <input id="post-author" name="author" required className={fieldInputCls} />
                  </Field>
                </div>
                <Field id="post-body" label="Body" required hint="Plain text — separate paragraphs with a blank line.">
                  <textarea id="post-body" name="body" required rows={7} className={fieldInputCls} />
                </Field>
                <MediaFields idPrefix="post" />
              </PublishFormCard>

              <PublishFormCard
                icon="events"
                title="Publish event"
                description="Create upcoming events that appear on the public events page."
                onSubmit={handlePublishEvent}
                busy={busyForm === 'event'}
                busyLabel="Publishing..."
                submitLabel="Publish event"
              >
                <Field id="event-title" label="Title" required>
                  <input
                    id="event-title"
                    name="title"
                    required
                    placeholder="e.g. Community livestock vaccination drive"
                    className={fieldInputCls}
                  />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field id="event-date" label="Date" required>
                    <input id="event-date" name="eventDate" type="date" required className={fieldInputCls} />
                  </Field>
                  <Field id="event-time" label="Time" required hint="e.g. 2:00 PM - 5:00 PM">
                    <input
                      id="event-time"
                      name="eventTime"
                      required
                      placeholder="e.g. 2:00 PM - 5:00 PM"
                      className={fieldInputCls}
                    />
                  </Field>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field id="event-location" label="Location" required>
                    <input
                      id="event-location"
                      name="location"
                      required
                      placeholder="e.g. Shinile Zone"
                      className={fieldInputCls}
                    />
                  </Field>
                  <Field id="event-location-detail" label="Location detail" required>
                    <input
                      id="event-location-detail"
                      name="locationDetail"
                      required
                      placeholder="e.g. Kebeles 04 & 05, near the market"
                      className={fieldInputCls}
                    />
                  </Field>
                </div>
                <Field id="event-description" label="Description" required>
                  <textarea id="event-description" name="description" required rows={4} className={fieldInputCls} />
                </Field>
                <MediaFields idPrefix="event" />
              </PublishFormCard>

              <PublishFormCard
                icon="gallery"
                title="Publish gallery photo"
                description="Add a photo with a caption so it appears on the public gallery page."
                onSubmit={handlePublishGallery}
                busy={busyForm === 'gallery'}
                busyLabel="Publishing..."
                submitLabel="Publish gallery photo"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field id="gallery-title" label="Title" required>
                    <input
                      id="gallery-title"
                      name="title"
                      required
                      placeholder="e.g. Women-led water committee"
                      className={fieldInputCls}
                    />
                  </Field>
                  <Field id="gallery-category" label="Category" hint="Defaults to General">
                    <input
                      id="gallery-category"
                      name="category"
                      placeholder="e.g. Community, Event"
                      className={fieldInputCls}
                    />
                  </Field>
                </div>
                <Field id="gallery-caption" label="Caption" required>
                  <textarea id="gallery-caption" name="caption" required rows={3} className={fieldInputCls} />
                </Field>
                <MediaFields idPrefix="gallery" required />
              </PublishFormCard>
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

          {activeTab === 'users' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-slate-500">
                  {users.length} admin account{users.length === 1 ? '' : 's'} · only active users can sign in.
                </p>
                <Button
                  type="button"
                  variant="primary"
                  onClick={() => {
                    setUserError('')
                    setUserDialog({ mode: 'create' })
                  }}
                >
                  + Add user
                </Button>
              </div>

              {loadingManage && <p className="text-sm text-slate-500">Loading users from MySQL...</p>}
              {!loadingManage && users.length === 0 && (
                <p className="text-sm text-slate-500">No admin users found in the database.</p>
              )}
              {!loadingManage && users.length > 0 && (
                <div className="overflow-x-auto rounded-2xl border border-slate-200">
                  <table className="w-full text-left text-sm">
                    <caption className="sr-only">Admin users</caption>
                    <thead className="bg-slate-50 text-slate-600">
                      <tr>
                        <th scope="col" className="px-4 py-3 font-semibold">User</th>
                        <th scope="col" className="px-4 py-3 font-semibold">Email</th>
                        <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                        <th scope="col" className="px-4 py-3 font-semibold">Joined</th>
                        <th scope="col" className="px-4 py-3 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {users.map((user) => {
                        const isSelf = me?.id === user.id
                        return (
                          <tr key={user.id} className="hover:bg-slate-50/60">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <span
                                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                                    user.isActive ? 'bg-forest-100 text-forest-700' : 'bg-slate-200 text-slate-500'
                                  }`}
                                  aria-hidden="true"
                                >
                                  {userInitials(user.fullName || user.email)}
                                </span>
                                <div className="min-w-0">
                                  <p className="font-medium text-slate-900 truncate">
                                    {user.fullName}
                                    {isSelf && (
                                      <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-800">
                                        You
                                      </span>
                                    )}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-slate-600">{user.email}</td>
                            <td className="px-4 py-3">
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                                  user.isActive
                                    ? 'bg-forest-100 text-forest-700'
                                    : 'bg-slate-100 text-slate-500'
                                }`}
                              >
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${user.isActive ? 'bg-forest-600' : 'bg-slate-400'}`}
                                  aria-hidden="true"
                                />
                                {user.isActive ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-slate-600">{formatDateSafe(user.createdAt)}</td>
                            <td className="px-4 py-3 text-right whitespace-nowrap">
                              <button
                                type="button"
                                aria-label={`Edit user ${user.fullName}`}
                                onClick={() => {
                                  setUserError('')
                                  setUserDialog({ mode: 'edit', user })
                                }}
                                className="text-sm font-semibold text-forest-700 hover:text-forest-900 mr-3"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                aria-label={`Delete user ${user.fullName}`}
                                disabled={isSelf}
                                title={isSelf ? 'You cannot delete your own account' : undefined}
                                onClick={() => setDeleteTarget({ type: 'user', id: user.id, label: user.fullName })}
                                className="text-sm font-semibold text-red-600 hover:text-red-800 disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'stats' && (
            <form
              onSubmit={handleSaveStats}
              className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="flex items-start gap-4 border-b border-slate-100 px-6 py-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-forest-100 text-forest-700">
                  <AdminIcon name="stats" className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <h2 className="font-display text-lg font-bold text-slate-900">Impact numbers</h2>
                  <p className="mt-0.5 text-sm text-slate-500">Values displayed on the homepage.</p>
                </div>
              </div>

              <div className="space-y-3 px-6 py-6">
                {loadingManage && <p className="text-sm text-slate-500">Loading stats from MySQL...</p>}
                {!loadingManage && statsDraft.length === 0 && (
                  <p className="text-sm text-slate-500">No impact stats yet. Add a row below to create one.</p>
                )}
                {!loadingManage &&
                  statsDraft.map((stat, idx) => (
                    <div
                      key={idx}
                      className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:grid-cols-[150px_1fr_auto] sm:items-end"
                    >
                      <div>
                        <label
                          htmlFor={`stat-value-${idx}`}
                          className="text-xs font-semibold uppercase tracking-wide text-slate-500"
                        >
                          Value
                        </label>
                        <input
                          id={`stat-value-${idx}`}
                          value={stat.value}
                          required
                          placeholder="e.g. 4,175"
                          onChange={(e) =>
                            setStatsDraft((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, value: e.target.value } : item)),
                            )
                          }
                          className={fieldInputCls}
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`stat-label-${idx}`}
                          className="text-xs font-semibold uppercase tracking-wide text-slate-500"
                        >
                          Label
                        </label>
                        <input
                          id={`stat-label-${idx}`}
                          value={stat.label}
                          required
                          placeholder="e.g. Individuals reached annually"
                          onChange={(e) =>
                            setStatsDraft((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item)),
                            )
                          }
                          className={fieldInputCls}
                        />
                      </div>
                      <button
                        type="button"
                        disabled={statsDraft.length <= 1}
                        onClick={() => setStatsDraft((prev) => prev.filter((_, i) => i !== idx))}
                        className="inline-flex items-center justify-center rounded-lg px-3 py-2.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 hover:text-red-800 disabled:opacity-40"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
              </div>

              {!loadingManage && (
                <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 bg-slate-50/60 px-6 py-4">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setStatsDraft((prev) => [...prev, { value: '', label: '' }])}
                  >
                    + Add stat row
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    className="sm:ml-auto"
                    disabled={busyForm === 'stats'}
                  >
                    {busyForm === 'stats' ? 'Saving...' : 'Save impact stats'}
                  </Button>
                </div>
              )}
            </form>
          )}
            </section>
          </main>
        </div>
      </div>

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

      {/* Native top-layer User Create/Edit Dialog */}
      <dialog
        ref={userDialogRef}
        aria-labelledby="admin-user-title"
        {...({ closedby: 'any' } as Record<string, string>)}
        onClose={() => {
          setUserDialog(null)
          setUserError('')
        }}
        className="cfpo-dialog w-[min(30rem,calc(100vw-2rem))]"
      >
        {userDialog && (
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card-hover sm:p-8">
            <div className="flex items-center justify-between mb-6">
              <h1 id="admin-user-title" className="text-xl font-display font-bold text-slate-900">
                {userDialog.mode === 'create' ? 'Add user' : `Edit ${userDialog.user.fullName}`}
              </h1>
              <button
                type="button"
                aria-label="Close user dialog"
                onClick={() => setUserDialog(null)}
                className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            {userError && (
              <p className="mb-4 rounded-xl bg-amber-100 px-4 py-3 text-sm text-amber-800" role="alert">
                {userError}
              </p>
            )}

            <form
              key={userDialog.mode === 'edit' ? userDialog.user.id : 'new-user'}
              onSubmit={handleUserSubmit}
              className="space-y-5"
            >
              <Field id="user-full-name" label="Full name" required>
                <input
                  id="user-full-name"
                  name="fullName"
                  required
                  maxLength={255}
                  defaultValue={userDialog.mode === 'edit' ? userDialog.user.fullName : ''}
                  placeholder="e.g. Abebe Kebede"
                  className={fieldInputCls}
                />
              </Field>
              <Field id="user-email" label="Email" required>
                <input
                  id="user-email"
                  name="email"
                  type="email"
                  required
                  defaultValue={userDialog.mode === 'edit' ? userDialog.user.email : ''}
                  placeholder="admin@cfpoethiopia.org"
                  className={fieldInputCls}
                />
              </Field>
              <Field
                id="user-password"
                label="Password"
                required={userDialog.mode === 'create'}
                hint={
                  userDialog.mode === 'edit'
                    ? 'Leave blank to keep the current password. Minimum 8 characters.'
                    : 'Minimum 8 characters.'
                }
              >
                <input
                  id="user-password"
                  name="password"
                  type="password"
                  required={userDialog.mode === 'create'}
                  minLength={8}
                  autoComplete="new-password"
                  className={fieldInputCls}
                />
              </Field>
              <label className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <input
                  type="checkbox"
                  name="isActive"
                  defaultChecked={userDialog.mode === 'create' ? true : userDialog.user.isActive}
                  disabled={userDialog.mode === 'edit' && me?.id === userDialog.user.id}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-forest-600"
                />
                <span>
                  <span className="block text-sm font-semibold text-slate-700">Active account</span>
                  <span className="mt-0.5 block text-xs text-slate-500">
                    {userDialog.mode === 'edit' && me?.id === userDialog.user.id
                      ? 'You cannot deactivate your own account.'
                      : 'Inactive users cannot sign in to the admin dashboard.'}
                  </span>
                </span>
              </label>

              <div className="flex gap-3 pt-2">
                <Button type="submit" variant="primary" className="flex-1" disabled={userBusy}>
                  {userBusy
                    ? 'Saving...'
                    : userDialog.mode === 'create'
                      ? 'Create user'
                      : 'Save changes'}
                </Button>
                <Button type="button" variant="ghost" onClick={() => setUserDialog(null)} className="flex-1">
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        )}
      </dialog>
    </>
  )
}
