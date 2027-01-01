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

export const router = createRouter<AppContext>({
  defaultHandler: (context) => context.render(createElement(NotFoundPage), { status: 404 }),
  middleware: [
    oneAddress,
    compression(),
    // revalidate every time (a 304 when unchanged): styles.css keeps its
    // name across deploys, and an hour-old copy with new HTML breaks the page
    staticFiles('./public', { index: false, cacheControl: 'no-cache' }),
    renderMiddleware,
  ],
})

router.map(routes, controller)
