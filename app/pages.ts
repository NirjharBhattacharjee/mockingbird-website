// Every page of the site, for the sitemap and whatever else needs the list.

import { docPages } from './docs.ts'
import { guideAt, guides } from './guides.ts'
import type { ShareName } from './share.ts'

export const SITE_URL = 'https://mockingbirdvoice.org'

/** A page's one full address, e.g. "/docs/start" on mockingbirdvoice.org. */
export const pageUrl = (path: string) => new URL(path, SITE_URL).href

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

/**
 * Where a request should have gone, when the page has another address: no www,
 * no slash at the end, no doubled slashes. Always a full address, so a path
 * like "//elsewhere.com/" can't send anyone to another site.
 */
export function properAddress(asked: URL): string | undefined {
  let pathname = asked.pathname.replace(/\/{2,}/g, '/').replace(/(.)\/$/, '$1')
  let www = asked.hostname === `www.${new URL(SITE_URL).hostname}`
  if (pathname === asked.pathname && !www) return
  return (www ? SITE_URL : asked.origin) + pathname + asked.search
}
