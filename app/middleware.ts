// What every request goes through, whoever answers it: the app (router.ts), or
// the site as it was made with its image (ready.ts).

import { staticFiles } from 'remix/middleware/static'
import type { Middleware } from 'remix/router'

import { properAddress } from './address.ts'

/** One address per page: the others move there for good. */
export const oneAddress: Middleware = ({ method, url }, next) => {
  let to = method === 'GET' || method === 'HEAD' ? properAddress(url) : undefined
  return to ? new Response(null, { status: 301, headers: { Location: to } }) : next()
}

/** A file asked for with ?v= never changes at that address, so browsers can keep it for good. */
export const keepVersioned: Middleware = async ({ url }, next) => {
  let response = await next()
  if (!url.searchParams.has('v') || ![200, 206, 304].includes(response.status)) return response
  if (response.headers.get('Content-Type')?.startsWith('text/html')) return response
  let headers = new Headers(response.headers)
  headers.set('Cache-Control', 'public, max-age=31536000, immutable')
  return new Response(response.body, { status: response.status, headers })
}

/**
 * The files in public/. Without ?v=, browsers ask every time whether theirs is
 * still the newest: an hour-old copy of a file with new HTML breaks the page.
 */
export const publicFiles = staticFiles('./public', { index: false, cacheControl: 'no-cache' })
