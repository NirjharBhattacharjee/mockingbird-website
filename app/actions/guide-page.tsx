import { unsafeHTML, type Handle } from 'remix/component'

import type { Guide, GuideSection } from '../guides.ts'
import { Film } from '../ui/film.tsx'
import { Footer, Nav } from '../ui/layout.tsx'
import { Document } from './document.tsx'
import { DocsActions } from './public/docs-actions.tsx'
import { Pictures } from './public/pictures.tsx'

const day = (date: string) => new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

/** A page that answers one question: app/guides.ts. */
export function GuidePage(handle: Handle<{ guide: Guide; sections: GuideSection[] }>) {
  return () => {
    let { guide, sections } = handle.props
    return (
      <Document title={guide.search} description={guide.description} path={guide.path}>
        <Nav />
        <main class="guide page">
          <header class="guide-head">
            <h1>{guide.title}</h1>
            <p class="guide-answer">{guide.answer}</p>
            <p class="guide-checked">
              Checked on <time dateTime={guide.checked}>{day(guide.checked)}</time>.
            </p>
          </header>
          {sections.map(({ heading, parts }) => (
            <section class="guide-section">
              {heading && <div class="guide-heading doc" innerHTML={unsafeHTML(heading)} />}
              {parts.map((part) =>
                typeof part === 'string' ? <div class="guide-text doc" innerHTML={unsafeHTML(part)} /> : <Film name={part.film} caption={part.caption} class="guide-film" />,
              )}
            </section>
          ))}
        </main>
        <Footer />
        <DocsActions path={guide.path} />
        <Pictures path={guide.path} />
      </Document>
    )
  }
}
