import type { Handle, RemixNode } from 'remix/component'
import { ImportMap } from 'remix/component/server'

import { scriptEntry } from '../assets.ts'
import { pageUrl, shareOf, trail } from '../pages.ts'
import { SHARES, SHARE_SIZE } from '../share.ts'
import { JsonLd, breadcrumbs, software, website } from '../ui/json-ld.tsx'
import { versioned } from '../versioned.ts'

export interface DocumentProps {
  children?: RemixNode
  title?: string
  description?: string
  /** path for the canonical URL, e.g. "/docs/philosophy" */
  path?: string
  /** keeps the page out of search results, and gives it no canonical URL */
  noindex?: boolean
}

// The home page's. People look for an AI video editor, for one that's free, open
// source or local, for an MCP server, and for editing with Claude Code.
const DEFAULT_TITLE = 'mockingbird: the open source AI video editor you talk to'
const DEFAULT_DESCRIPTION =
  'Edit video with Claude Code or any AI agent. mockingbird is a free video editor and video editing MCP server that runs locally, on your computer.'

export function Document(handle: Handle<DocumentProps>) {
  return () => {
    let { children, title = DEFAULT_TITLE, description = DEFAULT_DESCRIPTION, path = '/', noindex } = handle.props
    let share = shareOf(path)
    let steps = trail(path)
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
          <meta property="og:type" content={path === '/' ? 'website' : 'article'} />
          <meta property="og:url" content={pageUrl(path)} />
          <meta property="og:site_name" content="mockingbird" />
          <meta property="og:title" content={title} />
          <meta property="og:description" content={description} />
          <meta property="og:image" content={pageUrl(versioned(`/share/${share}.jpg`))} />
          <meta property="og:image:type" content="image/jpeg" />
          <meta property="og:image:width" content={String(SHARE_SIZE.width)} />
          <meta property="og:image:height" content={String(SHARE_SIZE.height)} />
          <meta property="og:image:alt" content={SHARES[share].alt} />
          {/* the rest of what X shows, it takes from the og: tags */}
          <meta name="twitter:card" content="summary_large_image" />
          {[16, 32, 48].map((size) => (
            <link key={size} rel="icon" type="image/png" sizes={`${size}x${size}`} href={versioned(`/brand/icon-${size}.png`)} />
          ))}
          {path === '/' && !noindex && <JsonLd data={[website(), software()]} />}
          {steps.length > 0 && <JsonLd data={breadcrumbs(steps)} />}
          <link rel="apple-touch-icon" href={versioned('/brand/apple-touch-icon.png')} />
          <link rel="manifest" href={versioned('/site.webmanifest')} />
          <link rel="preload" href={versioned('/fonts/jetbrains-mono-nerd-regular.woff2')} as="font" type="font/woff2" crossOrigin="anonymous" />
          <link rel="preload" href={versioned('/fonts/jetbrains-mono-nerd-extrabold.woff2')} as="font" type="font/woff2" crossOrigin="anonymous" />
          <link rel="stylesheet" href={versioned('/styles.css')} />
          {/* blocking on purpose: sets the saved flavor and grid size before first paint */}
          <script src={versioned('/theme-init.js')}></script>
          <ImportMap value={importMap} />
          {/* after the styles and the first picture: the page reads without them, and a slow phone can't fetch it all at once */}
          {preloads.map((preloadHref) => (
            <link key={preloadHref} rel="modulepreload" href={preloadHref} fetchPriority="low" />
          ))}
          <script type="module" src={href}></script>
        </head>
        <body>{children}</body>
      </html>
    )
  }
}
