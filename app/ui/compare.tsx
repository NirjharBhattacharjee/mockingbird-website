import type { Handle } from 'remix/component'

import { Wipe } from '../actions/public/wipe.tsx'
import { Picture } from './picture.tsx'

type Vars = Record<string, string>

export interface CompareProps {
  /** Two pictures in content/media, of the same frame and the same size. */
  before: string
  after: string
  /** What the slider does, for someone who can't see it. */
  label: string
  /** What's written on each. The editor's own words by default. */
  names?: [string, string]
  /** Where the line starts, in percent from the left. */
  at?: number
  sizes?: string
}

/**
 * One frame before and after, with a line you drag across it. Without
 * JavaScript it's the two pictures, one under the other, each with its name.
 */
export function Compare(handle: Handle<CompareProps>) {
  return () => {
    let { before, after, label, names = ['As shot', 'Graded'], at = 50, sizes } = handle.props
    return (
      <div class="compare" style={{ '--at': `${at}%` } as Vars}>
        <Picture name={before} caption={names[0]} sizes={sizes} class="compare-before" />
        <Picture name={after} caption={names[1]} sizes={sizes} class="compare-after" />
        <Wipe label={label} at={at} />
        <span class="compare-line" aria-hidden="true">
          <span class="compare-grip">‹›</span>
        </span>
      </div>
    )
  }
}
