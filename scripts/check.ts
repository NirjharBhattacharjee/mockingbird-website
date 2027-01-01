// Opens every page of the site in a real Chrome and fails on what a reader would trip over:
//
// - a link or an anchor that goes nowhere
// - an error in the console, a file that doesn't load, a request to another site
// - a page that scrolls sideways, from a small phone to a wide screen
// - what axe finds wrong for people who use a keyboard or a screen reader
// - an old address that doesn't lead to the new one, or a missing page that isn't a 404
// - a docs page whose folds don't open
// - a home page whose pixels, flavour button, bird or links don't work
//
//   bun scripts/check.ts            every page
//   bun scripts/check.ts /docs /    just these
//   bun scripts/check.ts --dist     the files in dist/, from a host that works like GitHub Pages
//   bun scripts/check.ts --url https://mockingbirdvoice.org    a site that's already running
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { parseArgs } from 'node:util'

import type { Browser, Page } from 'playwright-core'

import { movedPaths, movedTo } from '../app/docs-moved.ts'
import { serveFiles } from './files.ts'
import { type Flavour, FLAVOURS, openChrome, pool, startSite } from './site.ts'

const AXE = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8')
// the home page gets every width; the others the two that break first
const WIDTHS = { home: [320, 390, 768, 1440], other: [320, 1440] }

// what it's busy with, for when it gets stuck there
let doing = 'opening Chrome'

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

/** Old addresses, with and without a slash at the end, and one that was never there. */
async function visitMoved(chrome: Browser, site: string) {
  let page = await chrome.newPage()
  for (let path of movedPaths()) {
    doing = `following the old address ${path}`
    let to = movedTo(path)!
    // where it goes on another site isn't ours to open
    if (!to.startsWith('/')) continue
    for (let from of [`/docs/${path}`, `/docs/${path}/`]) {
      await page.goto(site + from)
      await page.waitForURL(site + to, { timeout: 5000 }).catch(() => problem(from, `ends at ${page.url()}, not ${to}`))
    }
  }
  await page.close()
  doing = 'asking for a page that was never there'
  let nowhere = await fetch(`${site}/docs/nowhere`)
  if (nowhere.status !== 404 || !(await nowhere.text()).includes('content="noindex"')) problem('/docs/nowhere', "isn't answered with the 404 page")
}

/** Uses the home page with motion on: the pixels, the flavour button, the bird, and a link that swaps the page in place. */
async function useHome(chrome: Browser, site: string) {
  doing = 'scrolling the home page while it loads'
  let hurry = await chrome.newPage({ viewport: { width: 1440, height: 900 } })
  hurry.on('pageerror', (error) => problem('scrolling / while it loads', `error: ${error.message}`))
  await hurry.addInitScript(() => {
    let scroll = setInterval(() => scrollTo({ top: 600 + 600 * Math.sin(performance.now() / 200), behavior: 'instant' }), 4)
    setTimeout(() => clearInterval(scroll), 2500)
  })
  // on a slow connection: the background can't draw before it has the bird
  await hurry.route('**/brand/logo*', (route) => setTimeout(() => route.continue(), 800))
  await hurry.goto(site, { waitUntil: 'load' })
  await hurry.waitForTimeout(1500)
  await hurry.close()

  doing = 'opening the home page with motion on'
  let context = await chrome.newContext({ viewport: { width: 1440, height: 900 } })
  let page = await context.newPage()
  page.on('pageerror', (error) => problem('using /', `error: ${error.message}`))
  await page.goto(site, { waitUntil: 'load' })
  let works = (what: string, test: () => boolean) => page.waitForFunction(test, undefined, { timeout: 10_000 }).catch(() => problem('using /', what))

  doing = 'looking at the pixel background'
  await works('the pixel background stays empty', () => {
    let canvas = document.querySelector('canvas')
    let data = canvas?.width ? canvas.getContext('2d')?.getImageData(0, 0, canvas.width, canvas.height).data : undefined
    return new Set(data && new Uint32Array(data.buffer)).size > 3
  })
  doing = 'pressing the flavour button'
  let flavour = await page.evaluate(() => document.documentElement.dataset.flavor)
  await page.locator('button[aria-keyshortcuts="t"]').first().click()
  await page
    .waitForFunction((before) => document.documentElement.dataset.flavor !== before, flavour, { timeout: 5000 })
    .catch(() => problem('using /', "the flavour button doesn't change the flavour"))

  doing = 'flying the bird'
  await page.evaluate(() => document.getElementById('fly')!.scrollIntoView({ behavior: 'instant' }))
  await page.locator('[data-fly]').click()
  for (let flaps = 0; flaps < 40; flaps++) {
    await page.keyboard.press(' ')
    await page.waitForTimeout(25)
  }
  await page.keyboard.press('Escape')
  await works('the bird never lands', () => !('flying' in document.documentElement.dataset))

  doing = 'following the link to the docs'
  await page.evaluate(() => Object.assign(window, { stayed: true }))
  await page.locator('a[href="/docs"]').first().click()
  await works("the link to the docs doesn't open them in place", () => !!document.querySelector('link[rel="canonical"][href$="/docs"]') && 'stayed' in window)
  await works("the page a link swaps in doesn't get the keyboard's focus", () => document.activeElement?.matches('main h1') ?? false)
  doing = 'closing the home page'
  await context.close()
}

/** Uses what a docs page folds: a link to "Every setting" opens it, and one button opens and closes them all. */
async function useFolds(chrome: Browser, site: string) {
  doing = 'opening what a docs page folds'
  let path = '/docs/tools/pauses'
  let page = await chrome.newPage()
  await page.goto(`${site}${path}#every-setting`, { waitUntil: 'load' })
  let works = (what: string, test: () => boolean) => page.waitForFunction(test, undefined, { timeout: 5000 }).catch(() => problem(path, what))
  await works("a link to the settings doesn't open them, or opens more", () => [...document.querySelectorAll('.doc .fold[open]')].map((fold) => fold.classList.contains('settings')).join() === 'true')
  for (let name of ['Show all the details', 'Hide the details']) {
    await page.getByRole('button', { name }).click({ timeout: 5000 }).catch(() => problem(path, `has no button called "${name}"`))
  }
  await works("the button doesn't close what it opened", () => !document.querySelector('.doc .fold[open]'))
  await page.close()
}

const began = performance.now()
const { values, positionals: only } = parseArgs({ allowPositionals: true, options: { dist: { type: 'boolean' }, url: { type: 'string' } } })
const site = values.url ? { url: new URL(values.url).origin, stop() {} } : values.dist ? serveFiles() : await startSite()
setTimeout(() => {
  console.log(`Stuck for too long while ${doing}.`)
  site.stop()
  process.exit(1)
}, 180_000).unref()
const chrome = await openChrome()
let pages: string[] = []
try {
  doing = 'following the links'
  pages = await crawl(site.url, only.length ? only : ['/'])
  if (only.length) pages = pages.filter((path) => only.includes(path))
  // the flavours take turns: all four on the home page, and each on many others
  let visits = pages.flatMap((path, n) =>
    WIDTHS[path === '/' ? 'home' : 'other'].map((width, i) => ({ path, width, flavour: FLAVOURS[(n + i) % 4] })),
  )
  doing = 'visiting the pages'
  await pool(visits, 6, (v) => visit(chrome, site.url, v))
  if (!only.length) await visitMoved(chrome, site.url)
  if (pages.includes('/docs/tools/pauses')) await useFolds(chrome, site.url)
  if (pages.includes('/')) await useHome(chrome, site.url)
} finally {
  await chrome.close()
  site.stop()
}
for (let [what, where] of problems) console.log(`\n${what}\n  ${[...where].slice(0, 6).join('\n  ')}${where.size > 6 ? `\n  and ${where.size - 6} more` : ''}`)
console.log(`\n${pages.length} pages, ${problems.size} problems, ${Math.round((performance.now() - began) / 1000)} s`)
process.exitCode = problems.size ? 1 : 0
