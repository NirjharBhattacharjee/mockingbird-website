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

// From the page the agent wrote for the title of Charge.
const PIECES: Piece[] = [
  { from: 0.5, until: 2, says: 'The battery fills up', line: 20, code: 'const POWER = [[0.5, 0], [1.3, 2], [2, 3], … [8, 100]];' },
  {
    from: 2,
    until: 3,
    says: 'Each letter hits on a cut',
    line: 15,
    code: 'const WORD = [..."CHARGE"];\nconst LAND = [2, 3, 4, 5, 5.5, 6]; // each letter lands on a cut',
  },
  {
    from: 3,
    until: 5,
    says: 'Then it cools like metal',
    line: 29,
    code: '// Metal cooling: white-hot on the hit, then orange, then ember.\nconst HEAT = [[0, [255, 246, 222]], [0.12, [255, 205, 128]], [0.4, [255, 132, 44]], [1.1, [232, 84, 24]], [2.5, [214, 70, 20]]];',
  },
  { from: 5, until: 6.5, says: 'Sparks fly off', line: 92, code: '// ---- sparks off a hit at (x, y), falling\nconst sparks = (age, seed, x0, y0, spread, n) => { …' },
  { from: 6.5, until: 7.5, says: 'The whole word, four times', line: 17, code: 'const FLASHES = [6.5, 6.75, 7, 7.25]; // the whole word, a cut each' },
  { from: 7.5, until: 8, says: 'It holds its breath', line: 194, code: '// Held breath: the word nearly out, one letter at a time catching.' },
  { from: 8, until: 12, says: 'The word lands behind the robot’s head', line: 211, code: "// The robot's head stays in front." },
]

export function Motion() {
  return () => (
    <Section
      id="motion"
      title="Nobody drew this title"
      lede="The agent wrote it, as a small web page, and mockingbird filmed the page frame by frame. Press a piece of the code to see what it does."
    >
      <div class="motion-pair" data-cues="">
        <ol class="motion-code">
          {PIECES.map(({ from, until, says, line, code }) => (
            <li data-cue-part="">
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
        <Film name="charge-title" sizes="(min-width: 1024px) 720px, calc(100vw - 2rem)" caption="An opening title for Charge, made from one request" />
        <p class="motion-rest">
          The whole page is 248 lines, and the agent wrote every one. It wrote the music too, in 66 more, at 120 beats a minute. Both files are
          yours, in the video’s folder. To change them, just ask. (Where you see …, we left some code out.)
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
