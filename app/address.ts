// The site's address, and the one right address of everything on it.

export const SITE_URL = 'https://mockingbirdvoice.org'

/** A page's one full address, e.g. "/docs/start" on mockingbirdvoice.org. */
export const pageUrl = (path: string) => new URL(path, SITE_URL).href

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
