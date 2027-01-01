import type { Handle, RemixNode } from 'remix/component'

import { type SectionId, section } from '../actions/home/sections.ts'

type Vars = Record<string, string>

export interface SectionProps {
  id: SectionId
  title: RemixNode
  /** One or two plain sentences under the title. */
  lede?: RemixNode
  /** What to press next, under the lede. */
  actions?: RemixNode
  children?: RemixNode
}

/**
 * One section of the home page: a heading with the pixels' shape beside it
 * (above it on a phone), then whatever the section shows, as wide as the page.
 */
export function Section(handle: Handle<SectionProps>) {
  return () => {
    let { id, title, lede, actions, children } = handle.props
    let { hue, shape } = section(id)
    return (
      <section id={id} data-scene={id} data-shape={shape} class={`section section-${id}`} style={{ '--hue': `var(--${hue})`, '--hue-ink': `var(--${hue}-ink)` } as Vars}>
        <div class="section-head page">
          <div class="section-words">
            <h2 class="section-title">{title}</h2>
            {lede && <p class="section-lede">{lede}</p>}
            {actions && <div class="section-actions">{actions}</div>}
          </div>
          {/* the pixel field draws the shape here */}
          <div data-stage aria-hidden="true" class="section-stage" />
        </div>
        {children && <div class="section-body page">{children}</div>}
      </section>
    )
  }
}
