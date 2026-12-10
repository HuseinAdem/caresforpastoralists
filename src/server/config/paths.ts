import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Works cleanly from both src/server/config and dist/server/config
export const projectRoot = fs.existsSync(path.resolve(process.cwd(), 'package.json'))
  ? process.cwd()
  : path.resolve(__dirname, '../../..')

export const distDir = path.resolve(projectRoot, 'dist')
export const uploadsDir = path.resolve(projectRoot, 'src', 'server', 'uploads')

export function ensureUploadsDir(): string {
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true })
  }
  return uploadsDir
}
