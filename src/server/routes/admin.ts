import { Router, type NextFunction, type Request, type Response } from 'express'
import multer from 'multer'
import { readFileSync, unlinkSync } from 'node:fs'
import { ensureUploadsDir } from '../config/paths.js'
import { asyncHandler, AppError } from '../middleware/errorHandler.js'
import { requireAdminAuth } from '../middleware/requireAdminAuth.js'
import { adminService } from '../services/adminService.js'

const uploadsDir = ensureUploadsDir()

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    ensureUploadsDir()
    cb(null, uploadsDir)
  },
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9_.-]/g, '-')
    const name = `${Date.now()}-${safeName}`
    cb(null, name)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new AppError(400, 'Only image files are allowed.'))
    }
    cb(null, true)
  },
})

function handleUploadSingleImage(req: Request, res: Response, next: NextFunction) {
  upload.single('image')(req, res, (err: unknown) => {
    if (!err) {
      next()
      return
    }
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        next(new AppError(400, 'Image file must be 5 MB or smaller.'))
        return
      }
      next(new AppError(400, err.message))
      return
    }
    next(err)
  })
}

// Magic-byte signatures for raster formats only. SVG is deliberately excluded —
// it can embed scripts and would execute same-origin where localStorage lives.
const IMAGE_SIGNATURES: { mime: string; match: (b: Buffer) => boolean }[] = [
  { mime: 'image/jpeg', match: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { mime: 'image/png', match: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 },
  {
    mime: 'image/gif',
    match: (b) => b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38,
  },
  {
    mime: 'image/webp',
    match: (b) =>
      b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP',
  },
]

function detectImageType(filePath: string): string | null {
  try {
    const head = readFileSync(filePath).subarray(0, 16)
    return IMAGE_SIGNATURES.find((s) => s.match(head))?.mime ?? null
  } catch {
    return null
  }
}

export const adminRouter = Router()

adminRouter.use(requireAdminAuth)

adminRouter.get('/summary', asyncHandler(async (_req, res) => {
  const summary = await adminService.getSummary()
  res.json(summary)
}))

adminRouter.get('/posts', asyncHandler(async (_req, res) => {
  const items = await adminService.listPosts()
  res.json(items)
}))

adminRouter.post('/posts', asyncHandler(async (req, res) => {
  const post = await adminService.createPost({
    title: String(req.body?.title ?? ''),
    body: String(req.body?.body ?? ''),
    category: String(req.body?.category ?? ''),
    author: String(req.body?.author ?? ''),
    imageUrl: req.body?.imageUrl !== undefined ? String(req.body.imageUrl) : null,
  })
  res.status(201).json({ message: 'Post published successfully.', post })
}))

adminRouter.put('/posts/:slug', asyncHandler(async (req, res) => {
  const slug = String(req.params.slug ?? '').trim()
  if (!slug) throw new AppError(400, 'slug is required.')

  const post = await adminService.updatePost(slug, {
    ...(req.body?.title !== undefined && { title: String(req.body.title) }),
    ...(req.body?.body !== undefined && { body: String(req.body.body) }),
    ...(req.body?.category !== undefined && { category: String(req.body.category) }),
    ...(req.body?.author !== undefined && { author: String(req.body.author) }),
    ...(req.body?.imageUrl !== undefined && {
      imageUrl: req.body.imageUrl === null ? null : String(req.body.imageUrl),
    }),
  })
  res.json({ message: 'Post updated successfully.', post })
}))

adminRouter.delete('/posts/:slug', asyncHandler(async (req, res) => {
  const slug = String(req.params.slug ?? '').trim()
  if (!slug) throw new AppError(400, 'slug is required.')

  await adminService.deletePost(slug)
  res.json({ message: 'Post deleted successfully.' })
}))

adminRouter.get('/events', asyncHandler(async (_req, res) => {
  const items = await adminService.listEvents()
  res.json(items)
}))

adminRouter.post('/events', asyncHandler(async (req, res) => {
  const event = await adminService.createEvent({
    title: String(req.body?.title ?? ''),
    eventDate: String(req.body?.eventDate ?? ''),
    eventTime: String(req.body?.eventTime ?? ''),
    location: String(req.body?.location ?? ''),
    locationDetail: String(req.body?.locationDetail ?? ''),
    description: String(req.body?.description ?? ''),
    imageUrl: req.body?.imageUrl !== undefined ? String(req.body.imageUrl) : null,
  })
  res.status(201).json({ message: 'Event published successfully.', event })
}))

adminRouter.put('/events/:slug', asyncHandler(async (req, res) => {
  const slug = String(req.params.slug ?? '').trim()
  if (!slug) throw new AppError(400, 'slug is required.')

  const event = await adminService.updateEvent(slug, {
    ...(req.body?.title !== undefined && { title: String(req.body.title) }),
    ...(req.body?.eventDate !== undefined && { eventDate: String(req.body.eventDate) }),
    ...(req.body?.eventTime !== undefined && { eventTime: String(req.body.eventTime) }),
    ...(req.body?.location !== undefined && { location: String(req.body.location) }),
    ...(req.body?.locationDetail !== undefined && { locationDetail: String(req.body.locationDetail) }),
    ...(req.body?.description !== undefined && { description: String(req.body.description) }),
    ...(req.body?.imageUrl !== undefined && {
      imageUrl: req.body.imageUrl === null ? null : String(req.body.imageUrl),
    }),
  })
  res.json({ message: 'Event updated successfully.', event })
}))

adminRouter.delete('/events/:slug', asyncHandler(async (req, res) => {
  const slug = String(req.params.slug ?? '').trim()
  if (!slug) throw new AppError(400, 'slug is required.')

  await adminService.deleteEvent(slug)
  res.json({ message: 'Event deleted successfully.' })
}))

adminRouter.get('/gallery', asyncHandler(async (_req, res) => {
  const items = await adminService.listGallery()
  res.json(items)
}))

adminRouter.post('/gallery', asyncHandler(async (req, res) => {
  const gallery = await adminService.createGalleryItem({
    title: String(req.body?.title ?? ''),
    caption: String(req.body?.caption ?? ''),
    category: req.body?.category !== undefined ? String(req.body.category) : 'General',
    imageUrl: String(req.body?.imageUrl ?? ''),
  })
  res.status(201).json({ message: 'Gallery item published successfully.', gallery })
}))

adminRouter.put('/gallery/:slug', asyncHandler(async (req, res) => {
  const slug = String(req.params.slug ?? '').trim()
  if (!slug) throw new AppError(400, 'slug is required.')

  const gallery = await adminService.updateGalleryItem(slug, {
    ...(req.body?.title !== undefined && { title: String(req.body.title) }),
    ...(req.body?.caption !== undefined && { caption: String(req.body.caption) }),
    ...(req.body?.category !== undefined && { category: String(req.body.category) }),
    ...(req.body?.imageUrl !== undefined && { imageUrl: String(req.body.imageUrl) }),
  })
  res.json({ message: 'Gallery item updated successfully.', gallery })
}))

adminRouter.delete('/gallery/:slug', asyncHandler(async (req, res) => {
  const slug = String(req.params.slug ?? '').trim()
  if (!slug) throw new AppError(400, 'slug is required.')

  await adminService.deleteGalleryItem(slug)
  res.json({ message: 'Gallery item deleted successfully.' })
}))

adminRouter.get('/messages', asyncHandler(async (_req, res) => {
  const items = await adminService.listContactMessages()
  res.json(items)
}))

adminRouter.delete('/messages/:id', asyncHandler(async (req, res) => {
  const id = String(req.params.id ?? '').trim()
  if (!id) throw new AppError(400, 'id is required.')

  await adminService.deleteContactMessage(id)
  res.json({ message: 'Message deleted successfully.' })
}))

adminRouter.get('/subscribers', asyncHandler(async (_req, res) => {
  const items = await adminService.listNewsletterSubscribers()
  res.json(items)
}))

adminRouter.delete('/subscribers/:id', asyncHandler(async (req, res) => {
  const id = String(req.params.id ?? '').trim()
  if (!id) throw new AppError(400, 'id is required.')

  await adminService.deleteNewsletterSubscriber(id)
  res.json({ message: 'Subscriber removed successfully.' })
}))

adminRouter.get('/stats', asyncHandler(async (_req, res) => {
  const stats = await adminService.listImpactStats()
  res.json(stats)
}))

adminRouter.put('/stats', asyncHandler(async (req, res) => {
  const stats = await adminService.replaceImpactStats(req.body?.stats)
  res.json({ message: 'Impact stats updated successfully.', stats })
}))

adminRouter.get('/users', asyncHandler(async (_req, res) => {
  const users = await adminService.listUsers()
  res.json(users)
}))

adminRouter.post('/users', asyncHandler(async (req, res) => {
  const user = await adminService.createUser({
    email: String(req.body?.email ?? ''),
    fullName: String(req.body?.fullName ?? ''),
    password: String(req.body?.password ?? ''),
    isActive: req.body?.isActive === undefined ? undefined : Boolean(req.body.isActive),
  })
  res.status(201).json({ message: 'User created successfully.', user })
}))

adminRouter.put('/users/:id', asyncHandler(async (req, res) => {
  const id = String(req.params.id ?? '').trim()
  if (!id) throw new AppError(400, 'id is required.')
  if (!req.admin?.id) throw new AppError(401, 'Admin session required.')

  const user = await adminService.updateUser(
    id,
    {
      ...(req.body?.email !== undefined && { email: String(req.body.email) }),
      ...(req.body?.fullName !== undefined && { fullName: String(req.body.fullName) }),
      ...(req.body?.password !== undefined && { password: String(req.body.password) }),
      ...(req.body?.isActive !== undefined && { isActive: Boolean(req.body.isActive) }),
    },
    req.admin.id,
  )
  res.json({ message: 'User updated successfully.', user })
}))

adminRouter.delete('/users/:id', asyncHandler(async (req, res) => {
  const id = String(req.params.id ?? '').trim()
  if (!id) throw new AppError(400, 'id is required.')
  if (!req.admin?.id) throw new AppError(401, 'Admin session required.')

  await adminService.deleteUser(id, req.admin.id)
  res.json({ message: 'User deleted successfully.' })
}))

adminRouter.post('/upload', handleUploadSingleImage, (req, res) => {
  if (!req.file) {
    res.status(400).json({ message: 'Image file is required.' })
    return
  }

  // Verify actual file content — the client-supplied mimetype can be spoofed.
  const detected = detectImageType(req.file.path)
  if (!detected) {
    try {
      unlinkSync(req.file.path)
    } catch {
      // best-effort cleanup
    }
    res.status(400).json({ message: 'File content is not a supported image (JPEG, PNG, GIF, or WebP).' })
    return
  }

  const url = `/uploads/${req.file.filename}`
  res.status(200).json({ url, filename: req.file.filename })
})
