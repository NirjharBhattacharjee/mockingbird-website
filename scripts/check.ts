// Opens every page of the site in a real Chrome and fails on what a reader would trip over:
//
// - a link or an anchor that goes nowhere
// - an error in the console, a file that doesn't load, a request to another site
// - a page that scrolls sideways, from a small phone to a wide screen
// - what axe finds wrong for people who use a keyboard or a screen reader
//
//   bun scripts/check.ts            every page
//   bun scripts/check.ts /docs /    just these
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

import type { Browser, Page } from 'playwright-core'

import { type Flavour, openChrome, pool, startSite } from './site.ts'

const AXE = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8')
// the home page gets every width; the others the two that break first
const WIDTHS = { home: [320, 390, 768, 1440], other: [320, 1440] }

const problems = new Map<string, Set<string>>()
function problem(where: string, what: string) {
  if (!problems.has(what)) problems.set(what, new Set())
  problems.get(what)!.add(where)
}

/** Follows the site's own links from `start`, and checks each page and anchor is there. */
async function crawl(site: string, start: string[]): Promise<string[]> {
  let html = new Map<string, string>()
  let wanted = new Map<string, Set<string>>()
  let queue = [...start]
  while (queue.length) {
    let batch = queue.splice(0)
    await Promise.all(
      batch.map(async (path) => {
        html.set(path, '')
        let response = await fetch(site + path)
        if (!response.ok) return problem(path, `answers ${response.status}`)
        if (response.headers.get('content-type')?.includes('text/html')) html.set(path, await response.text())
      }),
    )
    for (let path of batch) {
      for (let [, href] of html.get(path)!.matchAll(/<a\b[^>]*?\shref="([^"]+)"/g)) {
        let url = new URL(href.replaceAll('&amp;', '&'), site + path)
        if (url.origin !== site) continue
        if (url.hash) wanted.set(url.pathname + url.hash, (wanted.get(url.pathname + url.hash) ?? new Set()).add(path))
        if (!html.has(url.pathname) && !queue.includes(url.pathname)) queue.push(url.pathname)
      }
    }
  }
  for (let [target, from] of wanted) {
    let [path, id] = target.split('#')
    let body = html.get(path)
    if (body && !body.includes(`id="${decodeURIComponent(id)}"`)) problem([...from].join(', '), `links to ${target}, which isn't on that page`)
  }
  return [...html].filter(([, body]) => body).map(([path]) => path)
}

/** Scrolls through the page, so what loads late has loaded. */
const scrollThrough = (page: Page) =>
  page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight) {
      scrollTo({ top: y, behavior: 'instant' })
      await new Promise((resolve) => setTimeout(resolve, 60))
    }
    scrollTo({ top: 0, behavior: 'instant' })
  })

async function visit(chrome: Browser, site: string, { path, width, flavour }: { path: string; width: number; flavour: Flavour }) {
  let where = `${path} at ${width}px in ${flavour}`
  let context = await chrome.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' })
  await context.addInitScript((f) => localStorage.setItem('mb-flavor', f), flavour)
  let page = await context.newPage()
  page.on('console', (message) => message.type() === 'error' && problem(where, `console: ${message.text()}`))
  page.on('pageerror', (error) => problem(where, `error: ${error.message}`))
  page.on('request', (request) => {
    if (!request.url().startsWith(site) && !/^(data|blob):/.test(request.url())) problem(where, `asks another site for ${request.url()}`)
  })
  page.on('response', (response) => response.status() >= 400 && problem(where, `${response.status()} for ${new URL(response.url()).pathname}`))
  await page.goto(site + path, { waitUntil: 'load' })
  await scrollThrough(page)

  let wide = await page.evaluate(() => {
    let room = document.documentElement.clientWidth
    if (document.documentElement.scrollWidth <= room) return
    let widest = [...document.body.querySelectorAll('*')].filter((el) => el.getBoundingClientRect().right > room + 1).pop()
    return `${document.documentElement.scrollWidth - room}px too wide, by <${widest?.tagName.toLowerCase()} class="${widest?.className}">`
  })
  if (wide) problem(where, `scrolls sideways: ${wide}`)

  await page.evaluate(AXE)
  let found = await page.evaluate(async () => {
    let axe = (globalThis as unknown as { axe: { run: (o: object) => Promise<{ violations: { id: string; help: string; nodes: { target: unknown[] }[] }[] }> } }).axe
    let { violations } = await axe.run({ runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] })
    return violations.map((v) => `${v.id}: ${v.help} (${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join('; ')})`)
  })
  for (let what of found) problem(where, what)
  await context.close()
}

const began = performance.now()
const only = process.argv.slice(2)
const site = await startSite()
const chrome = await openChrome()
let pages: string[] = []
try {
  pages = await crawl(site.url, only.length ? only : ['/'])
  if (only.length) pages = pages.filter((path) => only.includes(path))
  let visits = pages.flatMap((path) =>
    WIDTHS[path === '/' ? 'home' : 'other'].map((width, i) => ({ path, width, flavour: (i % 2 ? 'mocha' : 'latte') as Flavour })),
  )
  await pool(visits, 6, (v) => visit(chrome, site.url, v))
} finally {
  await chrome.close()
  site.stop()
}
for (let [what, where] of problems) console.log(`\n${what}\n  ${[...where].slice(0, 6).join('\n  ')}${where.size > 6 ? `\n  and ${where.size - 6} more` : ''}`)
console.log(`\n${pages.length} pages, ${problems.size} problems, ${Math.round((performance.now() - began) / 1000)} s`)
process.exitCode = problems.size ? 1 : 0
