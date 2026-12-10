import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'
import { createDbPool } from './db-pool.mjs'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
dotenv.config({ path: path.resolve(__dirname, '../.env') })

const requiredEnv = ['ADMIN_EMAIL', 'ADMIN_PASSWORD', 'JWT_SECRET']
for (const key of requiredEnv) {
  if (!process.env[key]) {
    console.error(`Missing required env var: ${key}`)
    process.exit(1)
  }
}

const pool = createDbPool({ connectionLimit: 5 })

const email = process.env.ADMIN_EMAIL.trim().toLowerCase()
const password = process.env.ADMIN_PASSWORD
const fullName = process.env.ADMIN_FULL_NAME?.trim() || 'System Administrator'

if (password.length < 10) {
  console.error('ADMIN_PASSWORD must be at least 10 characters long.')
  process.exit(1)
}

async function seedAdmin() {
  const passwordHash = await bcrypt.hash(password, 12)

  const sql = `
    INSERT INTO admin_users (email, full_name, password_hash, is_active)
    VALUES (?, ?, ?, 1)
    ON DUPLICATE KEY UPDATE
      full_name = VALUES(full_name),
      password_hash = VALUES(password_hash),
      is_active = 1
  `

  await pool.execute(sql, [email, fullName, passwordHash])
  console.log(`Admin user upserted successfully for ${email}`)
}

seedAdmin()
  .catch((error) => {
    console.error('Failed to seed admin:', error)
    process.exitCode = 1
  })
  .finally(async () => {
    await pool.end()
  })
