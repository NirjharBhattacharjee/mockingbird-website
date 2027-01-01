import { createElement } from 'remix/component'
import { type Middleware, type MiddlewareContext, createRouter } from 'remix/router'
import { compression } from 'remix/middleware/compression'
import { render } from 'remix/middleware/render'
import { staticFiles } from 'remix/middleware/static'

import controller from './actions/controller.tsx'
import { NotFoundPage } from './actions/not-found-page.tsx'
import { assets } from './assets.ts'
import { properAddress } from './pages.ts'
import { routes } from './routes.ts'

const renderMiddleware = render({ assets })
type AppContext = MiddlewareContext<[typeof renderMiddleware]>

declare module 'remix' {
  interface RouterTypes {
    context: AppContext
  }
}

/** One address per page: the others move there for good. */
const oneAddress: Middleware = ({ method, url }, next) => {
  let to = method === 'GET' || method === 'HEAD' ? properAddress(url) : undefined
  return to ? new Response(null, { status: 301, headers: { Location: to } }) : next()
}

/** A file asked for with ?v= never changes at that address, so browsers can keep it for good. */
const keepVersioned: Middleware = async ({ url }, next) => {
  let response = await next()
  if (!url.searchParams.has('v') || ![200, 206, 304].includes(response.status)) return response
  if (response.headers.get('Content-Type')?.startsWith('text/html')) return response
  let headers = new Headers(response.headers)
  headers.set('Cache-Control', 'public, max-age=31536000, immutable')
  return new Response(response.body, { status: response.status, headers })
}

export const router = createRouter<AppContext>({
  defaultHandler: (context) => context.render(createElement(NotFoundPage), { status: 404 }),
  middleware: [
    oneAddress,
    compression(),
    keepVersioned,
    // without ?v=, revalidate every time (a 304 when unchanged): an hour-old
    // copy of a file with new HTML breaks the page
    staticFiles('./public', { index: false, cacheControl: 'no-cache' }),
    renderMiddleware,
  ],
})

router.map(routes, controller)
