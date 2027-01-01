import { Tabs } from '../../ui/layout.tsx'
import { Compare } from '../../ui/compare.tsx'
import { MadeFrom } from '../../ui/made-from.tsx'
import { Picture } from '../../ui/picture.tsx'
import { Section } from '../../ui/section.tsx'

// What the agent set on this shot, by the editor's own names, from the edit's
// project file.
const SETTINGS: [name: string, value: string][] = [
  ['Exposure', '0.45'],
  ['Contrast', '0.88'],
  ['Temp', '85'],
  ['Tint', '16'],
  ['Saturation', '0.74'],
  ['Lift', '0.03'],
  ['Warm film', '0.4'],
  ['Grain', '0.12'],
  ['Halation', '0.15'],
  ['Bloom', '0.15'],
]

const PAGES = [
  ['Basic', 'colour-basic', 'Light, warmth and ready-made looks. The shot is split down the middle: as it was filmed on one side, graded on the other.'],
  ['Hex', 'colour-hex', 'Hexagons of pixels for shadows, midtones and highlights. Press a colour to push that part of the picture towards it.'],
  ['Curves', 'colour-curves', 'Curves for light and for each hue, drawn over the pixels they move.'],
  ['Finish', 'colour-finish', 'Film grain, halation, bloom, diffusion, a vignette and sharpening.'],
  ['Match', 'colour-match', 'Drop in a still from a film you like, and the clip takes its colour.'],
] as const

export function Colour() {
  return () => (
    <Section
      id="colour"
      title="The agent saw one shot was too teal"
      lede="It graded all eight shots of this piece, looked through its own draft, and went back for the last one. Drag the line to see what it changed."
    >
      <Compare before="spring-as-shot" after="spring-graded" label="Compare the shot before and after the grade" />
      <div class="grade-notes">
        <div>
          <blockquote class="grade-quote">“The last valley still looks teal beside the golden shots.”</blockquote>
          <p class="grade-words">
            So it let in more light, warmed it, and turned the teal of the mountains into a quiet grey-blue. A little of the Warm film look, grain and glow went over the top.
          </p>
          <MadeFrom id="spring" />
        </div>
        <dl class="grade-settings">
          {SETTINGS.map(([name, value]) => (
            <div>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
          <div>
            <dt>Teal</dt>
            <dd class="grade-swatches">
              <span style={{ background: '#1f6a80' }} />
              <span style={{ background: '#566a74' }} />
              <span class="sr-only">becomes grey-blue</span>
            </dd>
          </div>
        </dl>
      </div>
      <div class="grade-pages">
        <Tabs
          name="colour"
          label="Colour pages"
          tabs={PAGES.map(([label, name, caption]) => ({
            label,
            color: 'var(--peach-ink)',
            body: <Picture name={name} caption={caption} />,
          }))}
        />
      </div>
    </Section>
  )
}
