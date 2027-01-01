import { createController } from 'remix/router'

import { assets } from '../assets.ts'
import { movedTo } from '../docs-moved.ts'
import { loadDoc } from '../docs-markdown.ts'
import { searchIndex } from '../docs-search.ts'
import { robots, sitemap } from '../pages.ts'
import { routes } from '../routes.ts'
import { DocsHome } from './docs-home.tsx'
import { DocsPage } from './docs-page.tsx'
import { HomePage } from './home/page.tsx'
import { NotFoundPage } from './not-found-page.tsx'

export default createController(routes, {
  actions: {
    async assets(context) {
      return (await assets.fetch(context.request)) ?? new Response('Not Found', { status: 404 })
    },
    // For the host's health checks: answers without rendering anything.
    health() {
      return new Response('ok', { headers: { 'Cache-Control': 'no-store' } })
    },
    robots() {
      return new Response(robots(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
    },
    sitemap() {
      return new Response(sitemap(), { headers: { 'Content-Type': 'application/xml; charset=utf-8' } })
    },
    home(context) {
      return context.render(<HomePage />)
    },
    async search() {
      return Response.json(await searchIndex())
    },
    async docs(context) {
      let path = context.params.path ?? ''
      let doc = await loadDoc(path)
      // a page written since at an old address is the page people want
      let moved = !doc && movedTo(path)
      if (moved) return new Response(null, { status: 301, headers: { Location: moved } })
      if (!doc) return context.render(<NotFoundPage />, { status: 404 })
      return context.render(doc.path ? <DocsPage doc={doc} /> : <DocsHome doc={doc} />)
    },
  },
})
