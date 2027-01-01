import { createElement } from 'remix/component'
import { type MiddlewareContext, createRouter } from 'remix/router'
import { compression } from 'remix/middleware/compression'
import { render } from 'remix/middleware/render'

import controller from './actions/controller.tsx'
import { NotFoundPage } from './actions/not-found-page.tsx'
import { assets } from './assets.ts'
import { keepVersioned, oneAddress, publicFiles } from './middleware.ts'
import { routes } from './routes.ts'

const renderMiddleware = render({ assets })
type AppContext = MiddlewareContext<[typeof renderMiddleware]>

declare module 'remix' {
  interface RouterTypes {
    context: AppContext
  }
}

export const router = createRouter<AppContext>({
  defaultHandler: (context) => context.render(createElement(NotFoundPage), { status: 404 }),
  middleware: [
    oneAddress,
    compression(),
    keepVersioned,
    publicFiles,
    renderMiddleware,
  ],
})

router.map(routes, controller)
