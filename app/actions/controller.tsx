import { createController } from 'remix/router'

import { assets } from '../assets.ts'
import { movedTo } from '../docs-moved.ts'
import { loadDoc } from '../docs-markdown.ts'
import { llms, llmsFull, plainGuide, plainPage } from '../docs-plain.ts'
import { searchIndex } from '../docs-search.ts'
import { docPages } from '../docs.ts'
import { drawGuide, guideAt } from '../guides.ts'
import { pageUrl, robots, sitemap } from '../pages.ts'
import { routes } from '../routes.ts'
import { DocsHome } from './docs-home.tsx'
import { DocsPage } from './docs-page.tsx'
import { GuidePage } from './guide-page.tsx'
import { HomePage } from './home/page.tsx'
import { NotFoundPage } from './not-found-page.tsx'

/** A page for agents. Search engines are told the one for people is the page. */
function markdown(text: string | undefined, href = ''): Response {
  if (!text) return new Response('There is no page here. Every page is listed at /llms.txt\n', { status: 404 })
  return new Response(text, { headers: { 'Content-Type': 'text/markdown; charset=utf-8', Link: `<${pageUrl(href)}>; rel="canonical"` } })
}

function plain(path: string): Response {
  let page = docPages().find((one) => one.path === path)
  return markdown(page && plainPage(page), page?.href)
}

const asText = (text: string) => new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })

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
      return asText(robots())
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
    llms() {
      return asText(llms())
    },
    llmsFull() {
      return asText(llmsFull())
    },
    docsPlain() {
      return plain('')
    },
    async docs(context) {
      let path = context.params.path ?? ''
      if (path.endsWith('.md')) return plain(path.slice(0, -3))
      let doc = await loadDoc(path)
      // a page written since at an old address is the page people want
      let moved = !doc && movedTo(path)
      if (moved) return new Response(null, { status: 301, headers: { Location: moved } })
      if (!doc) return context.render(<NotFoundPage />, { status: 404 })
      return context.render(doc.path ? <DocsPage doc={doc} /> : <DocsHome doc={doc} />)
    },
    async guide(context) {
      let guide = guideAt(`/${context.params.page}`)
      if (!guide) return context.render(<NotFoundPage />, { status: 404 })
      return context.render(<GuidePage guide={guide} sections={(await drawGuide(guide)).sections} />)
    },
    guidePlain({ params }) {
      let guide = guideAt(`/${params.page}`)
      return markdown(guide && plainGuide(guide), guide?.path)
    },
  },
})
