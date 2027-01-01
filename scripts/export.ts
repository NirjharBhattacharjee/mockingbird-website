// Writes the whole site to dist/ as plain files, for a host that only serves files.
//
//   bun run export
//
// What there is to write, crawl.ts finds out by itself. The layout is the one GitHub
// Pages answers without a redirect: /docs/tools is docs/tools.html.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'

import { SITE_URL } from '../app/pages.ts'
import { ask, crawl } from './crawl.ts'

const OUT = 'dist'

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

if (!existsSync('public/styles.css')) throw new Error('public/styles.css is missing. Run: bun run css')
rmSync(OUT, { recursive: true, force: true })
cpSync('public', OUT, { recursive: true, filter: (file) => basename(file) !== '.DS_Store' })

/** Whether public/ had it, so it's there already. */
function copied(path: string): boolean {
  let file = join(OUT, decodeURIComponent(path))
  return path !== '/' && existsSync(file) && statSync(file).isFile()
}

const missing: string[] = []
let pages = 0
let moved = 0
for await (let { path, response, text } of crawl(copied)) {
  let to = response.headers.get('Location')
  let isPage = to || response.headers.get('Content-Type')?.startsWith('text/html')
  if (!to && !response.ok) {
    missing.push(`${path} answers ${response.status}`)
    continue
  }
  if (!to && !isPage) {
    write(/\.tsx?$/.test(path) ? `${path}.js` : path, text === undefined ? new Uint8Array(await response.arrayBuffer()) : scriptNames(text))
    continue
  }
  if (to) moved++
  else pages++
  write(path === '/' ? '/index.html' : `${path}.html`, scriptNames(to ? redirectPage(to) : text!))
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
