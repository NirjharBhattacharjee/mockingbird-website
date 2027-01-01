import { type Handle, unsafeHTML } from 'remix/component'

import { DOC_GROUPS, type Doc, docPages } from '../docs.ts'
import { Footer, Nav } from '../ui/layout.tsx'
import { links } from '../ui/links.ts'
import { cx } from './public/lib/events.ts'
import { Document } from './document.tsx'

const SITE_REPO = 'https://github.com/NirjharBhattacharjee/mockingbird-website'

export function DocsPage(handle: Handle<{ doc: Doc }>) {
  return () => {
    let { doc } = handle.props
    let pages = docPages()
    return (
      <Document title={`${doc.title} · mockingbird docs`} description={doc.description} path={doc.href}>
        <Nav current={doc.href} />
        <div class="mx-auto grid max-w-[1200px] grid-cols-[minmax(0,1fr)] gap-10 px-4 pt-36 pb-24 md:grid-cols-[13rem_minmax(0,1fr)] xl:grid-cols-[13rem_minmax(0,1fr)_14rem]">
          <nav aria-label="Docs" class="md:sticky md:top-32 md:self-start">
            <div class="flex gap-x-8 overflow-x-auto text-[15px] md:flex-col md:gap-y-6 md:overflow-visible">
              {Object.entries(DOC_GROUPS).map(([group, name]) => (
                <div class="shrink-0">
                  <p id={`docs-${group}`} class="mb-1 font-bold text-text">
                    {name}
                  </p>
                  <ul aria-labelledby={`docs-${group}`}>
                    {pages
                      .filter((page) => page.group === group)
                      .map((page) => (
                        <li>
                          <a
                            href={page.href}
                            aria-current={page.path === doc.path ? 'page' : undefined}
                            class={cx(
                              'block border-l-2 py-1 pl-3',
                              page.path === doc.path ? 'border-sky font-bold text-text' : 'border-transparent text-soft hover:text-text',
                            )}
                          >
                            {page.nav}
                          </a>
                        </li>
                      ))}
                  </ul>
                </div>
              ))}
            </div>
          </nav>

          <main class="min-w-0">
            <h1 class="text-[38px] leading-[1.05] font-extrabold tracking-[-0.035em] text-text sm:text-[48px]">{doc.title}</h1>
            <p class="mt-3 text-[17px] text-soft">{doc.description}</p>
            <article class="doc mt-8" innerHTML={unsafeHTML(doc.html)} />
            {(doc.previous || doc.next) && (
              <nav aria-label="Previous and next page" class="mt-16 flex flex-wrap justify-between gap-4 border-t border-surface0 pt-5">
                {doc.previous && (
                  <a rel="prev" class="link" href={doc.previous.href}>
                    Previous: {doc.previous.nav}
                  </a>
                )}
                {doc.next && (
                  <a rel="next" class="link ml-auto" href={doc.next.href}>
                    Next: {doc.next.nav}
                  </a>
                )}
              </nav>
            )}
            <p class="mt-5 text-[14px]">
              <a class="link" href={`${SITE_REPO}/edit/main/content/docs/${doc.file}`}>
                Edit this page on GitHub
              </a>
            </p>
          </main>

          {doc.toc.length > 1 && (
            <nav aria-label="On this page" class="hidden xl:sticky xl:top-32 xl:block xl:self-start">
              <p class="mb-2 text-[14px] font-bold text-text">On this page</p>
              <ul class="space-y-1.5 text-[14px]">
                {doc.toc.map((h) => (
                  <li>
                    <a href={`#${h.id}`} class="text-overlay hover:text-text">
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
        <Footer />
      </Document>
    )
  }
}

export function NotFoundPage() {
  return () => (
    <Document title="Not found — mockingbird">
      <Nav />
      <main class="mx-auto max-w-[1200px] px-4 pt-40 pb-40">
        <h1 class="text-[38px] font-extrabold tracking-[-0.035em] text-text">There's no page here</h1>
        <p class="mt-3 text-[17px] text-soft">
          Check the address, or start from the <a class="link" href={links.docs}>user guide</a> or the{' '}
          <a class="link" href="/">home page</a>.
        </p>
      </main>
      <Footer />
    </Document>
  )
}
