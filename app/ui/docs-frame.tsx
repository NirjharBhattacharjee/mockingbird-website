import type { Handle, RemixNode } from 'remix/component'

import { cx } from '../actions/public/lib/events.ts'
import { DocsField } from '../actions/public/docs-field.tsx'
import { DocsActions } from '../actions/public/docs-actions.tsx'
import { DocsSearch } from '../actions/public/docs-search.tsx'
import { Pictures } from '../actions/public/pictures.tsx'
import { Document } from '../actions/document.tsx'
import { DOC_GROUPS, type DocPage, docPages, toolGroupOf } from '../docs.ts'
import { TOOL_GROUPS } from '../tools.ts'
import { Footer, Nav } from './layout.tsx'

/** A group with more pages than this stays folded until you're in it. */
const FOLD_OVER = 8

function Links(handle: Handle<{ pages: DocPage[]; here: string }>) {
  return () => (
    <ul>
      {handle.props.pages.map((page) => (
        <li>
          <a href={page.href} aria-current={page.path === handle.props.here ? 'page' : undefined}>
            {page.nav}
          </a>
        </li>
      ))}
    </ul>
  )
}

/** Every page, group by group, and the tools' pages by what they're for. */
function Menu(handle: Handle<{ here: DocPage }>) {
  return () => {
    let { here } = handle.props
    return Object.entries(DOC_GROUPS).map(([group, name]) => {
      let pages = docPages().filter((page) => page.group === group)
      return (
        <details open={pages.length <= FOLD_OVER || group === here.group}>
          <summary>{name}</summary>
          <Links pages={pages.filter((page) => !toolGroupOf(page))} here={here.path} />
          {TOOL_GROUPS.map((toolGroup) => {
            let inIt = pages.filter((page) => toolGroupOf(page) === toolGroup)
            return (
              inIt.length > 0 && (
                <>
                  <p>{toolGroup}</p>
                  <Links pages={inIt} here={here.path} />
                </>
              )
            )
          })}
        </details>
      )
    })
  }
}

/** What every docs page sits in: the menu beside it, or behind a button on a phone. */
export function DocsFrame(handle: Handle<{ page: DocPage; title: string; aside?: RemixNode; children?: RemixNode }>) {
  return () => {
    let { page, title, aside, children } = handle.props
    return (
      <Document title={title} description={page.description} path={page.href}>
        <Nav current={page.href} />
        <div class={cx('docs page', Boolean(aside) && 'docs-with-aside')}>
          <div class="docs-side">
            <div class="docs-bar">
              {/* a popover, so it opens, closes and gives the keyboard back without JavaScript */}
              <button type="button" class="chip docs-menu-button" popovertarget="docs-menu">
                <span aria-hidden="true" class="text-sky">
                  ≡
                </span>
                all pages
              </button>
              <DocsSearch />
            </div>
            <nav id="docs-menu" popover="auto" aria-label="Docs" class="docs-menu">
              <Menu here={page} />
            </nav>
          </div>
          <main id="main" tabIndex={-1} class="min-w-0">{children}</main>
          {aside}
        </div>
        <Footer />
        <DocsActions path={page.path} />
        <Pictures path={page.path} />
        <DocsField path={page.path} />
      </Document>
    )
  }
}
