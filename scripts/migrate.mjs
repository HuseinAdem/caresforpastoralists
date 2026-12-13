// Runs the database migration pipeline against the configured MySQL database.
// Order: db/schema.sql -> db/migrations/*.sql (sorted) -> db/seeds/*.sql (sorted)
// Usage: npm run db:migrate  (reads .env automatically)
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import dotenv from 'dotenv'
import { createDbPool } from './db-pool.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dbDir = path.resolve(__dirname, '..', 'db')
dotenv.config({ path: path.resolve(__dirname, '../.env') })

const pool = createDbPool({ connectionLimit: 10 })

function sqlFiles(dir) {
  if (!existsSync(dir)) return []
  return readdirSync(dir)
    .filter((name) => name.endsWith('.sql'))
    .sort()
    .map((name) => path.join(dir, name))
}

function statementsOf(file) {
  return readFileSync(file, 'utf-8')
    .split(/;\s*\n/)
    .map((statement) => statement.trim())
    .filter((statement) => statement.length > 0)
}

const files = [
  path.join(dbDir, 'schema.sql'),
  ...sqlFiles(path.join(dbDir, 'migrations')),
  ...sqlFiles(path.join(dbDir, 'seeds')),
].filter(existsSync)

async function migrate() {
  try {
    for (const file of files) {
      const label = path.relative(dbDir, file)
      const statements = statementsOf(file)
      console.log(`Running ${label} (${statements.length} statements)...`)
      for (const statement of statements) {
        await pool.query(statement)
      }
    }
    console.log('Migration complete.')
  } catch (err) {
    console.error('Migration failed:', err instanceof Error ? err.message : String(err))
    process.exitCode = 1
  } finally {
    await pool.end()
  }
}

migrate()
