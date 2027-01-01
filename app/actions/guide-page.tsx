import { unsafeHTML, type Handle } from 'remix/component'

import { film, filmUrl } from '../films.ts'
import type { Guide, GuideSection } from '../guides.ts'
import { Film, posterUrl } from '../ui/film.tsx'
import { JsonLd, article, videoObject } from '../ui/json-ld.tsx'
import { Footer, Nav } from '../ui/layout.tsx'
import { Document } from './document.tsx'
import { DocsActions } from './public/docs-actions.tsx'
import { DocsField } from './public/docs-field.tsx'
import { Pictures } from './public/pictures.tsx'

const day = (date: string) => new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

/** A page that answers one question: app/guides.ts. */
export function GuidePage(handle: Handle<{ guide: Guide; sections: GuideSection[] }>) {
  return () => {
    let { guide, sections } = handle.props
    let films = sections.flatMap(({ parts }) => parts.flatMap((part) => (typeof part === 'string' ? [] : [part])))
    return (
      <Document title={guide.search} description={guide.description} path={guide.path}>
        <JsonLd
          data={[
            article(guide),
            ...films.map(({ film: name, caption }) => {
              let { alt, seconds } = film(name)
              return videoObject({ name: caption, description: alt, thumbnail: posterUrl(name), video: filmUrl(name, 'h264.mp4'), uploaded: '2027-01-01', seconds })
            }),
          ]}
        />
        <Nav />
        <main id="main" tabIndex={-1} class="guide page">
          <header class="guide-head">
            <h1>{guide.title}</h1>
            <p class="guide-answer">{guide.answer}</p>
            <p class="guide-checked">
              Checked on <time dateTime={guide.checked}>{day(guide.checked)}</time>.{' '}
              <a href={`${guide.path}.md`} data-rmx-document="">
                Read it as Markdown
              </a>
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
        <DocsField path={guide.path} />
      </Document>
    )
  }
}
