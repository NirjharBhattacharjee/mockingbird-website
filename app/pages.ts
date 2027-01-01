// Every page of the site, for the sitemap and whatever else needs the list.

import { pageUrl } from './address.ts'
import { docPages } from './docs.ts'
import { guideAt, guides } from './guides.ts'
import type { ShareName } from './share.ts'

export { SITE_URL, pageUrl, properAddress } from './address.ts'

export const sitePages = (): string[] => ['/', ...guides().map((guide) => guide.path), ...docPages().map((page) => page.href)]

/** The pages above a page, and the page itself, for its breadcrumbs. */
export function trail(path: string): { name: string; path: string }[] {
  let guide = guideAt(path)
  if (guide) return [{ name: 'mockingbird', path: '/' }, { name: guide.nav, path }]
  let doc = docPages().find((page) => page.href === path)
  if (!doc) return []
  let docs = { name: 'Docs', path: '/docs' }
  return [{ name: 'mockingbird', path: '/' }, docs, ...(path === docs.path ? [] : [{ name: doc.title, path }])]
}

/** Which of the share pictures a page has: a docs page has its group's. */
export const shareOf = (path: string): ShareName => guideAt(path)?.share ?? docPages().find((page) => page.href === path)?.group ?? 'home'

export const sitemap = () => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitePages().map((path) => `  <url><loc>${pageUrl(path)}</loc></url>`).join('\n')}
</urlset>
`

export const robots = () => `User-agent: *
Allow: /

Sitemap: ${pageUrl('/sitemap.xml')}
`
