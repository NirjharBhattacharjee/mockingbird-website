// The built site on a free port, and a Chrome to open it in.
import { type ChildProcess, execFileSync, spawn } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import { createServer } from 'node:net'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { type Browser, chromium } from 'playwright-core'

export const FLAVOURS = ['mocha', 'macchiato', 'frappe', 'latte'] as const
export type Flavour = (typeof FLAVOURS)[number]

const freePort = () =>
  new Promise<number>((resolve, reject) => {
    let probe = createServer()
    probe.once('error', reject)
    probe.listen(0, () => {
      let { port } = probe.address() as { port: number }
      probe.close(() => resolve(port))
    })
  })

/** A Chrome that Playwright has downloaded before, newest first. */
function downloaded(): string | undefined {
  let root = process.platform === 'darwin' ? join(homedir(), 'Library/Caches/ms-playwright') : join(homedir(), '.cache/ms-playwright')
  if (!existsSync(root)) return
  for (let dir of readdirSync(root).filter((name) => name.startsWith('chromium_headless_shell-')).sort().reverse()) {
    for (let inner of readdirSync(join(root, dir))) {
      let bin = join(root, dir, inner, 'chrome-headless-shell')
      if (existsSync(bin)) return bin
    }
  }
}

/** $CHROME if it's set, else the Chrome on this computer, else one Playwright downloaded. */
export async function openChrome(): Promise<Browser> {
  let args = process.platform === 'darwin' ? ['--use-angle=metal', '--enable-gpu'] : []
  if (process.env.CHROME) return chromium.launch({ executablePath: process.env.CHROME, args })
  try {
    return await chromium.launch({ channel: 'chrome', args })
  } catch (error) {
    let bin = downloaded()
    if (!bin) throw new Error('No Chrome here. Install one, or set CHROME to the path of its program.', { cause: error })
    return chromium.launch({ executablePath: bin, args })
  }
}

/** Builds the styles, starts the site, and waits until it answers. */
export async function startSite(): Promise<{ url: string; stop: () => void }> {
  execFileSync('bun', ['run', 'css'], { stdio: 'ignore' })
  let port = await freePort()
  let site: ChildProcess = spawn('bun', ['server.ts'], {
    env: { ...process.env, NODE_ENV: 'production', PORT: String(port) },
    stdio: ['ignore', 'ignore', 'inherit'],
  })
  let url = `http://localhost:${port}`
  for (let tries = 0; tries < 100; tries++) {
    if (site.exitCode !== null) throw new Error('The site stopped before it answered.')
    try {
      if ((await fetch(`${url}/healthz`)).ok) return { url, stop: () => site.kill() }
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 100))
  }
  site.kill()
  throw new Error('The site did not answer within 10 seconds.')
}

/** Runs `work` over `items`, `width` at a time, and keeps their order. */
export async function pool<T, R>(items: T[], width: number, work: (item: T) => Promise<R>): Promise<R[]> {
  let out: R[] = []
  let next = 0
  await Promise.all(
    Array.from({ length: Math.min(width, items.length) }, async () => {
      while (next < items.length) {
        let i = next++
        out[i] = await work(items[i])
      }
    }),
  )
  return out
}
