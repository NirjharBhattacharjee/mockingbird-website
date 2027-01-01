import { RELEASE } from '../../release.ts'
import { Compare } from '../../ui/compare.tsx'
import { MadeFrom } from '../../ui/made-from.tsx'
import { Section, Stage } from '../../ui/section.tsx'

// Most of what the agent set on this shot, by the editor's own names, from the
// edit's project file.
const SETTINGS: [name: string, value: string][] = [
  ['Exposure', '0.45'],
  ['Temp', '85'],
  ['Contrast', '0.88'],
  ['Saturation', '0.74'],
  ['Warm film', '0.4'],
  ['Grain', '0.12'],
]

export function Colour() {
  return () => (
    <Section id="colour" title="It looks again, and fixes the colour" ownStage>
      <Compare before="spring-as-shot" after="spring-graded" label="Compare the shot before and after the grade" sizes="(min-width: 768px) 100vw, 180vw" />
      <div class="grade-notes">
        <div>
          <blockquote class="grade-quote">“The last valley still looks teal beside the golden shots.”</blockquote>
          <p class="grade-words">
            The agent wrote that about its own first draft. Then it let in more light, warmed the shot, and turned the teal of the mountains into a quiet
            grey-blue.
          </p>
          <dl class="grade-settings" data-quiet="">
            {SETTINGS.map(([name, value]) => (
              <div>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <MadeFrom id="spring" />
          {!RELEASE.editor && <p class="film-credit">The tools that graded it come with the next release.</p>}
        </div>
        {/* public/lib/shapes/wheel.ts draws it, and follows the line */}
        <div class="grade-wheel">
          <Stage />
          <p>The colours of this shot, sorted into a wheel. Drag the line across the picture, and the teal gives way to gold.</p>
        </div>
      </div>
    </Section>
  )
}
