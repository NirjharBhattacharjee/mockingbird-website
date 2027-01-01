import type { Handle, RemixNode } from 'remix/component'
import { ImportMap } from 'remix/component/server'

import { scriptEntry } from '../assets.ts'
import { pageUrl } from '../pages.ts'

export interface DocumentProps {
  children?: RemixNode
  title?: string
  description?: string
  /** path for the canonical URL, e.g. "/docs/philosophy" */
  path?: string
  /** keeps the page out of search results, and gives it no canonical URL */
  noindex?: boolean
}

const DEFAULT_TITLE = 'mockingbird — the video editor for AI agents'
const DEFAULT_DESCRIPTION =
  'Hand your AI agent a recording and get an edited video back. Free and open source, every feature, and your footage never leaves your computer.'

export function Document(handle: Handle<DocumentProps>) {
  return () => {
    let { children, title = DEFAULT_TITLE, description = DEFAULT_DESCRIPTION, path = '/', noindex } = handle.props
    let { href, importMap, preloads } = scriptEntry

    return (
      // theme-init.js sets class, style (--px) and data-flavor before first
      // paint. data-rmx-preserve-attrs keeps them when a client-side
      // navigation diffs this element against the next page's <html>.
      <html lang="en" data-flavor="mocha" data-rmx-preserve-attrs="class style data-flavor">
        <head>
          <meta charSet="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
          <title>{title}</title>
          <meta name="description" content={description} />
          <meta name="theme-color" content="#11111b" />
          {noindex ? <meta name="robots" content="noindex" /> : <link rel="canonical" href={pageUrl(path)} />}
          <meta property="og:type" content="website" />
          <meta property="og:url" content={pageUrl(path)} />
          <meta property="og:site_name" content="mockingbird" />
          <meta property="og:title" content={title} />
          <meta property="og:description" content={description} />
          {[16, 32, 48].map((size) => (
            <link key={size} rel="icon" type="image/png" sizes={`${size}x${size}`} href={`/brand/icon-${size}.png`} />
          ))}
          <link rel="apple-touch-icon" href="/brand/apple-touch-icon.png" />
          <link rel="manifest" href="/site.webmanifest" />
          <link rel="preload" href="/fonts/jetbrains-mono-nerd-regular.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
          <link rel="preload" href="/fonts/jetbrains-mono-nerd-extrabold.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
          <link rel="stylesheet" href="/styles.css" />
          {/* blocking on purpose: sets the saved flavor and grid size before first paint */}
          <script src="/theme-init.js"></script>
          <ImportMap value={importMap} />
          {preloads.map((preloadHref) => (
            <link key={preloadHref} rel="modulepreload" href={preloadHref} />
          ))}
          <script type="module" src={href}></script>
        </head>
        <body>{children}</body>
      </html>
    )
  }
}
