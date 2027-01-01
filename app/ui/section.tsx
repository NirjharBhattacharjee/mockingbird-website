import type { Handle, RemixNode } from 'remix/component'

import { type SectionId, section } from '../actions/home/sections.ts'
import { cx } from '../actions/public/lib/events.ts'
import { RELEASE } from '../release.ts'

type Vars = Record<string, string>

export interface SectionProps {
  id: SectionId
  title: RemixNode
  /** One or two plain sentences with the title. */
  lede?: RemixNode
  /** What to press next, under the lede. */
  actions?: RemixNode
  /** The section puts its <Stage> somewhere else than beside the heading. */
  ownStage?: boolean
  children?: RemixNode
}

/**
 * One section of the home page: a heading, then whatever the section shows, as
 * wide as the page. Beside the heading is the shape the pixels draw (above it
 * on a phone). Without a shape the heading is low, and the work starts at once.
 */
export function Section(handle: Handle<SectionProps>) {
  return () => {
    let { id, title, lede, actions, ownStage, children } = handle.props
    let { hue, world, shape, editor } = section(id)
    let beside = shape && !ownStage
    return (
      <section id={id} data-scene={id} data-world={world} data-shape={shape} class={`section section-${id}`} style={{ '--hue': `var(--${hue})`, '--hue-ink': `var(--${hue}-ink)` } as Vars}>
        <div class={cx('section-head page', beside && 'section-head-shape')}>
          <div class="section-words">
            <h2 class="section-title">{title}</h2>
            {lede && <p class="section-lede">{lede}</p>}
            {editor && !RELEASE.editor && <p class="section-soon">Comes with the next release</p>}
            {actions && <div class="section-actions">{actions}</div>}
          </div>
          {beside && <Stage />}
        </div>
        {children && <div class="section-body page">{children}</div>}
      </section>
    )
  }
}

/** Where the pixel field draws the section's shape. One to a section. */
export const Stage = () => () => <div data-stage aria-hidden="true" class="section-stage" />
