import { type Handle, unsafeHTML } from 'remix/component'

import type { DocPage } from '../docs.ts'
import type { Doc } from '../docs-markdown.ts'
import { plainHref } from '../docs-plain.ts'
import { DocsFrame } from '../ui/docs-frame.tsx'
import { JsonLd, filmObject } from '../ui/json-ld.tsx'
import { FilmPlayers } from './public/film-player.tsx'

const SITE_REPO = 'https://github.com/NirjharBhattacharjee/mockingbird-website'

function Contents(handle: Handle<{ toc: Doc['toc'] }>) {
  return () => (
    <ul>
      {handle.props.toc.map((heading) => (
        <li>
          <a href={`#${heading.id}`}>{heading.text}</a>
        </li>
      ))}
    </ul>
  )
}

function Step(handle: Handle<{ to?: DocPage; rel: 'prev' | 'next' }>) {
  return () => {
    let { to, rel } = handle.props
    if (!to) return <span />
    return (
      <a href={to.href} rel={rel} class={`docs-step docs-step-${rel}`}>
        <span>{rel === 'prev' ? 'Before this' : 'Next'}</span>
        <strong>{to.title}</strong>
      </a>
    )
  }
}

export function DocsPage(handle: Handle<{ doc: Doc }>) {
  return () => {
    let { doc } = handle.props
    let contents = doc.toc.length > 1
    let films = [...doc.html.matchAll(/ data-film="([^"]+)"/g)].map(([, name]) => name)
    return (
      <DocsFrame
        page={doc}
        title={`${doc.title} · mockingbird docs`}
        aside={
          <nav aria-label="On this page" class="docs-contents">
            {contents && (
              <>
                <p>On this page</p>
                <Contents toc={doc.toc} />
              </>
            )}
          </nav>
        }
      >
        <h1 class="docs-title">{doc.title}</h1>
        <p class="docs-lede">{doc.description}</p>
        <p class="docs-for-agents">
          <button type="button" class="copy" data-copy={plainHref(doc.href)}>
            <span aria-live="polite">Copy page</span>
          </button>
          <a href={plainHref(doc.href)} data-rmx-document="">
            Read it as Markdown
          </a>
          {doc.html.includes('<details class="fold') && (
            <button type="button" class="copy" data-folds="">
              Show all the details
            </button>
          )}
        </p>
        {contents && (
          <details class="docs-contents-fold">
            <summary>On this page</summary>
            <Contents toc={doc.toc} />
          </details>
        )}
        <article class="doc" innerHTML={unsafeHTML(doc.html)} />
        {films.length > 0 && (
          <>
            <JsonLd data={films.map((name) => filmObject(name))} />
            <FilmPlayers path={doc.path} />
          </>
        )}
        <nav aria-label="Previous and next page" class="docs-steps">
          <Step to={doc.previous} rel="prev" />
          <Step to={doc.next} rel="next" />
        </nav>
        <p class="docs-edit mt-6 text-[0.875rem]">
          <a class="link" href={`${SITE_REPO}/edit/main/content/docs/${doc.file}`}>
            Edit this page on GitHub
          </a>
        </p>
      </DocsFrame>
    )
  }
}
