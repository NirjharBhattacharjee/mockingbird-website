import { Tabs } from '../../ui/layout.tsx'
import { Picture } from '../../ui/picture.tsx'
import { Section } from '../../ui/section.tsx'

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
      title="Colour like a film, not a filter"
      lede="Ask for a look, or make one yourself on five pages. A graph beside them measures the picture, so you and the agent see the same numbers."
    >
      <Tabs
        name="colour"
        label="Colour pages"
        tabs={PAGES.map(([label, name, caption]) => ({
          label,
          color: 'var(--peach-ink)',
          body: <Picture name={name} caption={caption} />,
        }))}
      />
    </Section>
  )
}
