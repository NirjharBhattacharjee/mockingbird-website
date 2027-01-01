import type { Handle } from 'remix/component'

import { filmUrl } from '../../films.ts'
import { Film } from '../../ui/film.tsx'
import { Section } from '../../ui/section.tsx'
import { FilmCues } from '../public/film-cues.tsx'

interface Piece {
  /** The seconds of the film it draws. */
  from: number
  until: number
  says: string
  /** Its line in the agent's file, and the code there, word for word. `…` is what we left out. */
  line: number
  code: string
}

// From the page the agent wrote for the title of Charge. All of it is in the
// docs: content/docs/make/moving-title.md.
const PIECES: Piece[] = [
  { from: 2, until: 7.5, says: 'Each letter hits on a cut', line: 16, code: 'const LAND = [2, 3, 4, 5, 5.5, 6]; // each letter lands on a cut' },
  {
    from: 8,
    until: 12,
    says: 'Then it cools like metal',
    line: 29,
    code: '// Metal cooling: white-hot on the hit, then orange, then ember.\nconst HEAT = [[0, [255, 246, 222]], … [0.4, [255, 132, 44]], …',
  },
  { from: 0.5, until: 2, says: 'And the battery fills up', line: 20, code: 'const POWER = [[0.5, 0], [1.3, 2], [2, 3], … [8, 100]];' },
]

export function Motion() {
  return () => (
    <Section
      id="motion"
      title="Nobody drew this title"
      lede="Ask in your own words. The agent writes it as a small web page, and mockingbird films that page. You never need the code."
    >
      <div class="motion-pair" data-cues="">
        <Film name="charge-title" sizes="100vw" caption="An opening title for Charge, made from one request" />
        <ol class="motion-code">
          {PIECES.map(({ from, until, says, line, code }) => (
            <li data-cue-part="" data-quiet="">
              <a href={`${filmUrl('charge-title', 'h264.mp4')}#t=${from}`} data-cue={from} data-until={until}>
                {says}
              </a>
              <pre>
                <span class="motion-line">{line}</span>
                <code>
                  <Code text={code} />
                </code>
              </pre>
            </li>
          ))}
        </ol>
        <p class="motion-says">
          Want it slower, or in blue? Just ask. Curious? <a href="/docs/make/moving-title#all-of-its-code">See all of its code</a>
        </p>
        <FilmCues />
      </div>
    </Section>
  )
}

/** Code with its comments, numbers and words told apart, and a dab of each colour it names. */
function Code(handle: Handle<{ text: string }>) {
  return () =>
    handle.props.text.split(/(\/\/.*|"[^"]*"|\[\d+, \d+, \d+\]|\b\d[\d.]*\b|\bconst\b)/).map((bit, i) => {
      if (i % 2 === 0) return bit
      if (bit.startsWith('//')) return <i class="code-note">{bit}</i>
      if (bit.startsWith('[')) return <span class="code-number"><i class="code-dab" style={{ background: `rgb(${bit.slice(1, -1)})` }} />{bit}</span>
      return <span class={bit === 'const' ? 'code-key' : bit.startsWith('"') ? 'code-word' : 'code-number'}>{bit}</span>
    })
}
