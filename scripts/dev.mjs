// Dev orchestrator: runs the API server (tsx watch) and Vite with minimal output.
// - Picks a free API port so orphaned processes can never cause EADDRINUSE.
// - Vite keeps port 3000 preferred but auto-falls-back; we parse its real URL.
// - Child stdout is silenced; only stderr and errors are forwarded.
// - Prints a single readiness line, then stays quiet.
import { spawn, execSync } from 'node:child_process'
import net from 'node:net'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const isWindows = process.platform === 'win32'
const API_PORT_START = 4000

function isPortFree(port) {
  return new Promise((resolve) => {
    const srv = net.createServer()
    srv.once('error', () => resolve(false))
    srv.once('listening', () => srv.close(() => resolve(true)))
    srv.listen(port) // no host => binds all interfaces, matching Express/Vite
  })
}

async function findFreePort(start) {
  for (let port = start; port < start + 100; port++) {
    if (await isPortFree(port)) return port
  }
  throw new Error(`No free port found in range ${start}-${start + 99}`)
}

function spawnChild(name, args, env) {
  const child = spawn(process.execPath, args, {
    cwd: root,
    env: { ...process.env, ...env },
    stdio: ['ignore', 'pipe', 'pipe'],
    detached: !isWindows,
  })

  const state = { ready: false, url: null, buffer: [] }

  const onLine = (raw) => {
    // eslint-disable-next-line no-control-regex -- intentional: strips ANSI color codes
    const line = raw.replace(/\x1b\[[0-9;]*m/g, '') // strip ANSI colors
    state.buffer.push(line)
    if (state.buffer.length > 50) state.buffer.shift()

    if (name === 'CLIENT') {
      const m = line.match(/Local:\s+(https?:\/\/[^\s]+)/)
      if (m) {
        state.url = m[1].replace(/\/+$/, '')
        state.ready = true
        state.onReady?.()
      }
    } else {
      const m = line.match(/listening on (https?:\/\/[^\s]+)/)
      if (m) {
        state.url = m[1]
        state.ready = true
        state.onReady?.()
      }
    }

    // Forward only actionable output; keep everything else quiet.
    if (/error|fail|eaddrinuse/i.test(line)) {
      process.stdout.write(`[${name}] ${line}\n`)
    }
  }

  let pending = ''
  child.stdout.on('data', (chunk) => {
    pending += chunk.toString()
    const lines = pending.split('\n')
    pending = lines.pop() ?? ''
    for (const line of lines) if (line.trim()) onLine(line.trim())
  })
  child.stderr.on('data', (chunk) => {
    for (const line of chunk.toString().split('\n')) {
      if (line.trim()) process.stderr.write(`[${name}] ${line}\n`)
    }
  })

  child.on('exit', (code) => {
    if (code !== 0 && code !== null && !shuttingDown) {
      process.stderr.write(`[${name}] exited with code ${code}\n`)
      for (const line of state.buffer.slice(-15)) process.stderr.write(`  ${line}\n`)
    }
    // Recoverable exit (e.g. API crash): let the owner decide to respawn.
    if (state.onUnexpectedExit && !shuttingDown) {
      state.onUnexpectedExit(code)
      return
    }
    shutdown(code ?? 1)
  })

  return { child, state }
}

const children = []
let shuttingDown = false

function killTree(child) {
  if (!child || child.killed || child.exitCode !== null) return
  try {
    if (isWindows) {
      execSync(`taskkill /PID ${child.pid} /T /F`, { stdio: 'ignore' })
    } else {
      process.kill(-child.pid, 'SIGTERM')
    }
  } catch {
    try {
      child.kill('SIGKILL')
    } catch {
      // process already gone
    }
  }
}

function shutdown(code = 0) {
  if (shuttingDown) return
  shuttingDown = true
  for (const { child } of children) killTree(child)
  process.exit(code)
}

process.on('SIGINT', () => shutdown(0))
process.on('SIGTERM', () => shutdown(0))

const apiPort = await findFreePort(API_PORT_START)
const apiArgs = [
  path.join(root, 'node_modules/tsx/dist/cli.mjs'),
  'watch',
  'src/server/index.ts',
]
const apiEnv = { API_PORT: String(apiPort) }

// The API self-heals: tsx watch restarts on file changes, and if the process
// itself crashes we respawn it (up to 5 rapid crashes before giving up).
// Vite stays fatal-on-exit — its proxy reconnects per request automatically.
let apiRestarts = 0
let apiState = null

function startApi() {
  const inst = spawnChild('API', apiArgs, apiEnv)
  inst.state.onReady = () => {
    apiRestarts = 0
  }
  inst.state.onUnexpectedExit = () => {
    if (apiRestarts >= 5) {
      process.stderr.write('[API] crashed repeatedly; giving up.\n')
      shutdown(1)
      return
    }
    apiRestarts += 1
    process.stderr.write(`[API] crashed — restarting (attempt ${apiRestarts}/5)...\n`)
    setTimeout(startApi, 1000)
  }
  children.push(inst)
  apiState = inst.state
}

startApi()

// Give tsx a moment to boot before starting Vite so the proxy target exists.
await new Promise((r) => setTimeout(r, 500))

const client = spawnChild('CLIENT', [
  path.join(root, 'node_modules/vite/bin/vite.js'),
], { API_PORT: String(apiPort) })
children.push(client)

const deadline = Date.now() + 30000
const timer = setInterval(() => {
  if (apiState?.ready && client.state.ready) {
    clearInterval(timer)
    const appUrl = client.state.url ?? 'http://localhost:3000'
    process.stdout.write(`\n  CFPO ready -> ${appUrl}   (API ${apiState.url ?? `http://localhost:${apiPort}`})\n\n`)
  } else if (Date.now() > deadline) {
    clearInterval(timer)
    process.stderr.write('[dev] Timed out waiting for servers; check output above.\n')
    shutdown(1)
  }
}, 250)
