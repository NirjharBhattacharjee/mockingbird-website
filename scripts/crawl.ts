// Asks the app itself for everything it has: every page in app/pages.ts, then
// whatever those pages link to or load. So a new page needs nothing here.

import { movedPaths } from '../app/docs-moved.ts'
import { SITE_URL, sitePages } from '../app/pages.ts'
import { router } from '../app/router.ts'
import { routes } from '../app/routes.ts'

export const ask = (path: string) => router.fetch(new Request(SITE_URL + path))

/** The site's own addresses a page or a script mentions, without ?v=, # or a slash at the end. */
function mentioned(text: string, from: string): string[] {
  let found = [
    ...[...text.matchAll(/\s(?:href|src|poster)="([^"]+)"/g)].map(([, address]) => address),
    ...[...text.matchAll(/\ssrcset="([^"]+)"/gi)].flatMap(([, set]) => set.split(',').map((one) => one.trim().split(/\s/)[0])),
    ...(text.match(/\/assets\/[^"'`\s]+\.@[\w-]+\.\w+(?=["'`])/g) ?? []),
  ]
  return found.map((address) => new URL(address, SITE_URL + from)).filter((url) => url.origin === SITE_URL).map((url) => url.pathname.replace(/(.)\/$/, '$1'))
}

interface Answer {
  path: string
  response: Response
  /** What a page or a script says. Anything else is still in the response. */
  text?: string
}

/** Everything but what `skip` leaves out. */
export async function* crawl(skip: (path: string) => boolean): AsyncGenerator<Answer> {
  // the routes without a * in them (robots, the sitemap...) are addresses already
  let plain = Object.values(routes).map((route) => String(route.pattern)).filter((path) => !/[*:(]/.test(path) && path !== routes.health.href())
  let queue = new Set([...sitePages(), ...plain, ...movedPaths().map((path) => routes.docs.href({ path }))])
  // a Set hands out what's added to it while it's being walked
  for (let path of queue) {
    if (skip(path)) continue
    let response = await ask(path)
    let type = response.headers.get('Content-Type') ?? ''
    let text = response.ok && (type.startsWith('text/html') || type.includes('javascript')) ? await response.text() : undefined
    if (text) for (let address of mentioned(text, path)) queue.add(address)
    yield { path, response, text }
  }
}
