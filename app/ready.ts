// The site as it was made with its image (scripts/ready.ts): every page, script
// and style, compressed. They're the same for everyone, so all there's left to
// do is send them. The app takes a while to start and to draw a page on a small
// server, so it only starts once somebody asks for something else: an address
// that has moved, or one that isn't there.

import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { AcceptEncoding } from 'remix/headers'
import { compression } from 'remix/middleware/compression'
import { type Middleware, createRouter } from 'remix/router'

import { keepVersioned, oneAddress, publicFiles } from './middleware.ts'
import { routes } from './routes.ts'

/** What ready/index.json says about an address. */
export interface Made {
  /** names its files, one for each encoding, and changes when what's in them does */
  hash: string
  headers: Record<string, string>
}

export const ENCODINGS = ['br', 'gzip'] as const

/** Answers with what's in `dir`, if it's there in an encoding the browser takes. */
export function ready(dir: string): Middleware {
  let made = new Map<string, Made>(Object.entries(JSON.parse(readFileSync(join(dir, 'index.json'), 'utf8'))))
  let bodies = new Map<string, Uint8Array<ArrayBuffer>>()
  let body = (file: string) => {
    let bytes = bodies.get(file) ?? new Uint8Array(readFileSync(join(dir, file)))
    bodies.set(file, bytes)
    return bytes
  }
  return ({ method, url, headers }, next) => {
    let it = method === 'GET' || method === 'HEAD' ? made.get(url.pathname) : undefined
    let encoding = it && headers.has('Accept-Encoding') && new AcceptEncoding(headers.get('Accept-Encoding')!).getPreferred(ENCODINGS)
    if (!it || !encoding) return next()
    let answer = new Headers(it.headers)
    answer.set('ETag', `"${it.hash}-${encoding}"`)
    answer.set('Vary', 'Accept-Encoding')
    // what's between us and the browser may have made the tag a weak one
    if (headers.get('If-None-Match')?.includes(it.hash)) return new Response(null, { status: 304, headers: answer })
    answer.set('Content-Encoding', encoding)
    return new Response(method === 'HEAD' ? null : body(`${it.hash}.${encoding}`), { headers: answer })
  }
}

/** The whole site, from `dir`, public/ and, for the rest, the app. */
export function readyMade(dir: string) {
  let router = createRouter({
    middleware: [oneAddress, keepVersioned, ready(dir), compression(), publicFiles],
    defaultHandler: async ({ request }) => (await import('./router.ts')).router.fetch(request),
  })
  router.get(routes.health, () => new Response('ok', { headers: { 'Cache-Control': 'no-store' } }))
  return router
}
