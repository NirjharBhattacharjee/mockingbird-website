// Photographs pages of the site, so you can see what you changed.
//
//   bun scripts/look.ts                         the home page, wide and on a phone
//   bun scripts/look.ts /docs / --flavour latte two pages in Latte
//   bun scripts/look.ts / --at colour           one section
//   bun scripts/look.ts / --width 768 --still   with reduced motion
//
// Pictures land in look/<page>-<width>-<flavour>/, with every screen of a page
// side by side in sheet.jpg. Look at the sheet first, then at the screens.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'

import type { Browser } from 'playwright-core'

import { type Flavour, openChrome, pool, startSite } from './site.ts'

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    width: { type: 'string', default: '1440,390' },
    flavour: { type: 'string', default: 'mocha' },
    at: { type: 'string' },
    url: { type: 'string' },
    out: { type: 'string', default: 'look' },
    still: { type: 'boolean', default: false },
  },
})

const HEIGHT: Record<number, number> = { 320: 640, 390: 844, 768: 1024 }
interface Shot {
  path: string
  width: number
  height: number
  flavour: Flavour
}
type Measured = Awaited<ReturnType<typeof measure>>

const shots: Shot[] = (positionals.length ? positionals : ['/']).flatMap((path) =>
  values.width.split(',').map(Number).flatMap((width) =>
    values.flavour.split(',').map((flavour) => ({ path, width, height: HEIGHT[width] ?? Math.round(width * 0.625), flavour: flavour as Flavour })),
  ),
)

// what the pages complained about in their consoles
const problems: string[] = []

async function open(chrome: Browser, site: string, { path, width, height, flavour }: Shot) {
  let context = await chrome.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
    hasTouch: width < 800,
    isMobile: width < 800,
    reducedMotion: values.still ? 'reduce' : 'no-preference',
  })
  await context.addInitScript((f) => localStorage.setItem('mb-flavor', f), flavour)
  let page = await context.newPage()
  page.on('console', (message) => message.type() === 'error' && problems.push(`${path}: ${message.text()}`))
  page.on('pageerror', (error) => problems.push(`${path}: ${error.message}`))
  await page.goto(site + path, { waitUntil: 'load' })
  return page
}

/** Where each screen of the page (or of one section) starts. */
async function measure(chrome: Browser, site: string, shot: Shot) {
  let page = await open(chrome, site, shot)
  let [from, to] = await page.evaluate((id) => {
    let all = document.documentElement.scrollHeight
    let box = id && document.getElementById(id)?.getBoundingClientRect()
    return box ? [box.top + scrollY, Math.min(all, box.bottom + scrollY)] : [0, all]
  }, values.at)
  await page.context().close()
  let tops: number[] = []
  // at most 60 screens, so a runaway page can't fill the disk
  for (let y = from; y < to - 40 && tops.length < 60; y += shot.height * 0.9) tops.push(y)
  return { shot, tops, pixels: Math.round(to - from), pictures: [] as Buffer[] }
}

/** One unbroken stretch of a page in a tab of its own, so what moves as you scroll sees its real neighbours. */
async function photograph(chrome: Browser, site: string, { shot, tops, pictures }: Measured, first: number, count: number) {
  let page = await open(chrome, site, shot)
  await page.waitForTimeout(values.still ? 200 : 1600)
  for (let i = first; i < Math.min(tops.length, first + count); i++) {
    await page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), tops[i])
    await page.waitForTimeout(values.still ? 120 : 1200)
    pictures[i] = await page.screenshot({ type: 'jpeg', quality: 82 })
  }
  await page.context().close()
}

/** Every screen side by side in one picture. */
async function contactSheet(chrome: Browser, { shot, pixels, pictures }: Measured) {
  let folder = join(values.out, `${shot.path.replace(/^\/|\/$/g, '').replaceAll('/', '-') || 'home'}${values.at ? `-${values.at}` : ''}-${shot.width}-${shot.flavour}`)
  rmSync(folder, { recursive: true, force: true })
  mkdirSync(folder, { recursive: true })
  pictures.forEach((picture, i) => writeFileSync(join(folder, `${String(i + 1).padStart(2, '0')}.jpg`), picture))
  let sheet = await chrome.newPage({ viewport: { width: 1920, height: 400 } })
  await sheet.setContent(
    `<body style="margin:0;background:#000;display:grid;grid-template-columns:repeat(${shot.width < 800 ? 8 : 4},1fr);gap:4px">${pictures
      .map((picture) => `<img style="width:100%" src="data:image/jpeg;base64,${picture.toString('base64')}">`)
      .join('')}`,
  )
  await sheet.screenshot({ path: join(folder, 'sheet.jpg'), type: 'jpeg', quality: 80, fullPage: true })
  await sheet.close()
  console.log(`${folder}/sheet.jpg  ${pictures.length} screens, ${pixels}px`)
}

const site = values.url ? { url: values.url, stop: () => {} } : await startSite()
const chrome = await openChrome()
try {
  let pages = await pool(shots, 6, (shot) => measure(chrome, site.url, shot))
  let stretches = pages.flatMap((page) => Array.from({ length: Math.ceil(page.tops.length / 5) }, (_, i) => ({ page, first: i * 5 })))
  await pool(stretches, 6, ({ page, first }) => photograph(chrome, site.url, page, first, 5))
  for (let page of pages) await contactSheet(chrome, page)
  for (let problem of new Set(problems)) console.log(`error: ${problem}`)
} finally {
  await chrome.close()
  site.stop()
}
