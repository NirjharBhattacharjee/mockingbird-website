// Tells IndexNow (Bing, Yandex, Naver, Seznam: not Google) which pages changed, so
// they look again sooner. Run it once the change is live.
//
//   bun run indexnow /docs/start /      shows what it would send
//   bun run indexnow --all              the same, for every page
//   bun run indexnow --all --send       sends it
import { readdirSync, readFileSync } from 'node:fs'
import { parseArgs } from 'node:util'

import { SITE_URL, pageUrl, sitePages } from '../app/pages.ts'

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { all: { type: 'boolean', default: false }, send: { type: 'boolean', default: false } },
})
const pages = sitePages()
const changed = values.all ? pages : positionals
const unknown = changed.filter((path) => !pages.includes(path))
if (!changed.length || unknown.length) {
  console.error(unknown.length ? `Not a page of the site: ${unknown.join(', ')}` : 'Usage: bun run indexnow <path> ... | --all [--send]')
  process.exit(1)
}

// the key isn't a secret: it's served at its own address to show that the site is ours
const folder = new URL('../public/', import.meta.url)
const file = readdirSync(folder).find((name) => /^[0-9a-f]{32}\.txt$/.test(name))
if (!file) throw new Error('There is no key in public/: a file called <32 hex digits>.txt with the same digits in it.')
const key = readFileSync(new URL(file, folder), 'utf8').trim()
const body = { host: new URL(SITE_URL).host, key, keyLocation: `${SITE_URL}/${file}`, urlList: changed.map(pageUrl) }

if (!values.send) {
  console.log(`${JSON.stringify(body, null, 2)}\n\nNothing was sent. Add --send once these pages are live.`)
  process.exit()
}
const live = await fetch(body.keyLocation)
if (!live.ok || (await live.text()).trim() !== key) throw new Error(`${body.keyLocation} doesn't show the key yet. Put this version live first.`)
const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(body),
})
if (!response.ok) throw new Error(`IndexNow answered ${response.status}: ${await response.text()}`)
console.log(`Told IndexNow about ${changed.length} ${changed.length === 1 ? 'page' : 'pages'} (${response.status}).`)
