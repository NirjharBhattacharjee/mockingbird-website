// Writes the whole site to dist/ as plain files, for a host that only serves files.
//
//   bun run export
//
// It asks the app itself for everything: every page in app/pages.ts, then whatever
// those pages link to or load. So a new page needs nothing here. The layout is the
// one GitHub Pages answers without a redirect: /docs/tools is docs/tools.html.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'

import { movedPaths } from '../app/docs-moved.ts'
import { SITE_URL, sitePages } from '../app/pages.ts'
import { router } from '../app/router.ts'
import { routes } from '../app/routes.ts'

const OUT = 'dist'
const ask = (path: string) => router.fetch(new Request(SITE_URL + path))

function write(path: string, body: string | Uint8Array) {
  let file = join(OUT, decodeURIComponent(path))
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, body)
}

/** A file host sends .ts as a video, which no browser runs: the scripts get a .js at the end. */
const scriptNames = (text: string) => text.replace(/\/assets\/[^"'`\s]+\.@[\w-]+\.tsx?(?=["'`])/g, '$&.js')

/** What stands in for a redirect, which a file host can't send. */
function redirectPage(to: string) {
  let full = new URL(to, SITE_URL).href
  let near = full.startsWith(`${SITE_URL}/`) ? full.slice(SITE_URL.length) : full
  return `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>This page has moved</title>
<link rel="canonical" href="${full}">
<meta http-equiv="refresh" content="0; url=${near}">
<p>This page has moved to <a href="${near}">${full}</a>.</p>
</html>
`
}

/** The site's own addresses a page or a script mentions, without ?v=, # or a slash at the end. */
function mentioned(text: string, from: string): string[] {
  let found = [
    ...[...text.matchAll(/\s(?:href|src|poster)="([^"]+)"/g)].map(([, address]) => address),
    ...[...text.matchAll(/\ssrcset="([^"]+)"/gi)].flatMap(([, set]) => set.split(',').map((one) => one.trim().split(/\s/)[0])),
    ...(text.match(/\/assets\/[^"'`\s]+\.@[\w-]+\.\w+(?=["'`])/g) ?? []),
  ]
  return found.map((address) => new URL(address, SITE_URL + from)).filter((url) => url.origin === SITE_URL).map((url) => url.pathname.replace(/(.)\/$/, '$1'))
}

if (!existsSync('public/styles.css')) throw new Error('public/styles.css is missing. Run: bun run css')
rmSync(OUT, { recursive: true, force: true })
cpSync('public', OUT, { recursive: true, filter: (file) => basename(file) !== '.DS_Store' })

// the routes without a * in them (robots, the sitemap...) are addresses already
const plain = Object.values(routes).map((route) => String(route.pattern)).filter((path) => !/[*:(]/.test(path) && path !== routes.health.href())
const queue = new Set([...sitePages(), ...plain, ...movedPaths().map((path) => routes.docs.href({ path }))])
const missing: string[] = []
let pages = 0
let moved = 0
// a Set hands out what's added to it while it's being walked
for (let path of queue) {
  if (path !== '/' && existsSync(join(OUT, decodeURIComponent(path))) && statSync(join(OUT, decodeURIComponent(path))).isFile()) continue
  let response = await ask(path)
  let to = response.headers.get('Location')
  let isPage = to || response.headers.get('Content-Type')?.startsWith('text/html')
  if (!to && !response.ok) {
    missing.push(`${path} answers ${response.status}`)
    continue
  }
  if (to) moved++
  else if (isPage) pages++

  if (!to && !isPage) {
    let isScript = response.headers.get('Content-Type')?.includes('javascript')
    let body = isScript ? await response.text() : new Uint8Array(await response.arrayBuffer())
    if (typeof body === 'string') for (let address of mentioned(body, path)) queue.add(address)
    write(/\.tsx?$/.test(path) ? `${path}.js` : path, typeof body === 'string' ? scriptNames(body) : body)
    continue
  }
  let html = to ? redirectPage(to) : await response.text()
  if (!to) for (let address of mentioned(html, path)) queue.add(address)
  write(path === '/' ? '/index.html' : `${path}.html`, scriptNames(html))
  // and with a slash at the end, which the app sends to the address without one
  if (path !== '/') write(`${path}/index.html`, redirectPage(to ?? path))
}
if (missing.length) throw new Error(`The pages ask for what isn't there:\n  ${missing.join('\n  ')}`)

write('/404.html', scriptNames(await (await ask('/404')).text()))
write('/.nojekyll', '')
write('/CNAME', `${new URL(SITE_URL).hostname}\n`)

const files = readdirSync(OUT, { recursive: true, encoding: 'utf8' }).map((file) => statSync(join(OUT, file))).filter((file) => file.isFile())
const size = files.reduce((sum, file) => sum + file.size, 0)
console.log(`dist/: ${pages} pages, ${moved} moved addresses, ${files.length} files, ${(size / 1e6).toFixed(1)} MB`)
// GitHub Pages takes no more than this
if (size > 1e9) throw new Error('dist/ is over 1 GB, more than GitHub Pages takes.')
